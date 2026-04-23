from django.conf import settings
from django.contrib.auth import authenticate, get_user_model
from django.core.mail import EmailMessage, send_mail
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView

from .serializers import CustomUserSerializer, MessageSerializer

User = get_user_model()


class CustomTokenObtainPairView(TokenObtainPairView):
    """Custom token obtain view that returns user data with tokens"""
    
    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        if response.status_code == 200:
            # Get user data
            user = User.objects.get(email=request.data.get('email'))
            response.data['user'] = CustomUserSerializer(user).data
        return response


class UserViewSet(viewsets.ModelViewSet):
    """User management viewset with authentication endpoints"""
    
    queryset = User.objects.all()
    serializer_class = CustomUserSerializer
    
    def get_permissions(self):
        """Allow any user to register, authenticated for others"""
        if self.action in ['create', 'register', 'login']:
            return [AllowAny()]
        return [IsAuthenticated()]
    
    def perform_create(self, serializer):
        """Save user and create profile"""
        user = serializer.save()
        return user
    
    @action(detail=False, methods=['post'], permission_classes=[AllowAny()])
    def register(self, request):
        """Register new user and return tokens"""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        
        # Generate tokens
        refresh = RefreshToken.for_user(user)
        
        return Response({
            'user': CustomUserSerializer(user).data,
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'message': 'Registration successful'
        }, status=status.HTTP_201_CREATED)
    
    @action(detail=False, methods=['post'], permission_classes=[AllowAny()])
    def login(self, request):
        """Login user and return tokens"""
        email = request.data.get('email')
        password = request.data.get('password')
        
        if not email or not password:
            return Response(
                {'error': 'Email and password required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        user = authenticate(username=email, password=password)
        if user is None:
            return Response(
                {'error': 'Invalid credentials'},
                status=status.HTTP_401_UNAUTHORIZED
            )
        
        # Generate tokens
        refresh = RefreshToken.for_user(user)
        
        return Response({
            'user': CustomUserSerializer(user).data,
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'message': 'Login successful'
        }, status=status.HTTP_200_OK)
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated()])
    def profile(self, request):
        """Get current user profile"""
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)
    
    @action(detail=False, methods=['patch'], permission_classes=[IsAuthenticated()])
    def update_profile(self, request):
        """Update current user profile"""
        serializer = self.get_serializer(
            request.user,
            data=request.data,
            partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({
            'user': serializer.data,
            'message': 'Profile updated successfully'
        })
    
    @action(detail=False, methods=['post'], permission_classes=[IsAuthenticated()])
    def logout(self, request):
        """Logout user (client should delete tokens)"""
        return Response({
            'message': 'Logout successful. Please delete tokens on client side.'
        }, status=status.HTTP_200_OK)
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated()])
    def agent_stats(self, request):
        """Get agent statistics"""
        if not request.user.is_agent():
            return Response(
                {'error': 'Only agents can access this endpoint'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        properties_count = request.user.properties.count()
        total_views = sum(p.views_count for p in request.user.properties.all())
        inquiries_count = request.user.properties.count()  # Placeholder
        
        return Response({
            'properties_count': properties_count,
            'total_views': total_views,
            'inquiries_count': inquiries_count,
            'profile': request.user.profile.rating if hasattr(request.user, 'profile') else 0,
        })

    @action(detail=False, methods=['post'], permission_classes=[AllowAny()])
    def send_message(self, request):
        """Send a message/email from the website contact form or other clients."""
        serializer = MessageSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data
        to_email = data.get('to_email') or settings.DEFAULT_FROM_EMAIL
        subject = data.get('subject')
        body = (
            f"From: {data.get('name')} <{data.get('email')}>\n"
            f"Phone: {data.get('phone', '')}\n\n"
            f"{data.get('message')}"
        )

        try:
            send_mail(
                subject,
                body,
                settings.DEFAULT_FROM_EMAIL,
                [to_email],
                fail_silently=False,
                reply_to=[data.get('email')]
            )
        except Exception as exc:
            return Response({'error': 'Failed to send email', 'details': str(exc)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        return Response({'message': 'Message sent successfully'}, status=status.HTTP_200_OK)

