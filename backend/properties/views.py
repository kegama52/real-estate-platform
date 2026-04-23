from django.conf import settings
from django.core.mail import send_mail
from urllib.parse import urlencode

from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.filters import OrderingFilter, SearchFilter
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from .models import Location, Property, PropertyCategory, PropertyInquiry
from .serializers import (LocationSerializer, PropertyCategorySerializer,
                          PropertyInquirySerializer, PropertySerializer)


class LocationViewSet(viewsets.ReadOnlyModelViewSet):
    """Location (County/Sub-County/Area) viewset"""
    
    queryset = Location.objects.all()
    serializer_class = LocationSerializer
    filter_backends = [DjangoFilterBackend, SearchFilter]
    filterset_fields = ['location_type', 'parent']
    search_fields = ['name', 'code']


class PropertyCategoryViewSet(viewsets.ReadOnlyModelViewSet):
    """Property category viewset"""
    
    queryset = PropertyCategory.objects.all()
    serializer_class = PropertyCategorySerializer
    search_fields = ['name']


class PropertyViewSet(viewsets.ModelViewSet):
    """Property viewset with advanced filtering, search, and management"""
    
    queryset = Property.objects.select_related(
        'county', 'sub_county', 'area', 'category', 'agent'
    ).prefetch_related('images', 'features', 'inquiries')
    serializer_class = PropertySerializer
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['county', 'category', 'status', 'is_featured', 'is_promoted']
    search_fields = ['title', 'description', 'area__name']
    ordering_fields = ['price', 'created_at', 'views_count']
    ordering = ['-created_at']

    def get_queryset(self):
        """Apply extra query filters that are not covered by filterset_fields."""
        queryset = super().get_queryset()
        params = self.request.query_params

        min_price = params.get('min_price')
        max_price = params.get('max_price')
        bedrooms = params.get('bedrooms')

        if min_price:
            queryset = queryset.filter(price__gte=min_price)
        if max_price:
            queryset = queryset.filter(price__lte=max_price)
        if bedrooms:
            queryset = queryset.filter(bedrooms__gte=bedrooms)

        return queryset
    
    def get_permissions(self):
        """Allow unauthenticated list/retrieve, authenticated create/update/delete"""
        if self.action in ['list', 'retrieve', 'featured', 'search']:
            return [AllowAny()]
        return [IsAuthenticated()]
    
    def perform_create(self, serializer):
        """Set agent to current user"""
        serializer.save(agent=self.request.user)
    
    def perform_update(self, serializer):
        """Update property - only agent can update"""
        obj = self.get_object()
        if obj.agent != self.request.user and not self.request.user.is_superuser:
            raise PermissionError("You can only update your own properties")
        serializer.save()
    
    def perform_destroy(self, instance):
        """Delete property - only agent can delete"""
        if instance.agent != self.request.user and not self.request.user.is_superuser:
            raise PermissionError("You can only delete your own properties")
        instance.delete()

    def _has_search_filters(self, request):
        keys = ['county', 'county_name', 'category', 'min_price', 'max_price', 'bedrooms', 'search']
        return any(request.query_params.get(key) for key in keys)

    def _build_external_search_url(self, request):
        county_name = request.query_params.get('county_name')
        county_id = request.query_params.get('county')
        category = request.query_params.get('category')
        min_price = request.query_params.get('min_price')
        max_price = request.query_params.get('max_price')
        bedrooms = request.query_params.get('bedrooms')

        if not county_name and county_id:
            county = Location.objects.filter(id=county_id, location_type='county').first()
            county_name = county.name if county else None

        category_text = category
        if category and category.isdigit():
            category_obj = PropertyCategory.objects.filter(id=category).first()
            category_text = category_obj.name if category_obj else category

        query_parts = [
            f"{category_text or 'property'} for sale or rent",
            county_name or 'Kenya',
            f"{bedrooms}+ bedrooms" if bedrooms else '',
            f"min KES {min_price}" if min_price else '',
            f"max KES {max_price}" if max_price else '',
        ]
        query = " ".join(part for part in query_parts if part)
        return f"https://www.google.com/search?{urlencode({'q': query})}"

    def list(self, request, *args, **kwargs):
        """List properties and include external fallback URL when no match is found."""
        queryset = self.filter_queryset(self.get_queryset())
        include_fallback = self._has_search_filters(request)

        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            response = self.get_paginated_response(serializer.data)
            if include_fallback and len(serializer.data) == 0:
                response.data['external_search_url'] = self._build_external_search_url(request)
            return response

        serializer = self.get_serializer(queryset, many=True)
        payload = {'results': serializer.data}
        if include_fallback and len(serializer.data) == 0:
            payload['external_search_url'] = self._build_external_search_url(request)
        return Response(payload)
    
    @action(detail=False, methods=['get'], permission_classes=[AllowAny()])
    def featured(self, request):
        """Get featured properties"""
        properties = self.get_queryset().filter(is_featured=True)[:6]
        serializer = self.get_serializer(properties, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[AllowAny()])
    def promoted(self, request):
        """Get promoted properties"""
        properties = self.get_queryset().filter(is_promoted=True).order_by('-created_at')[:8]
        serializer = self.get_serializer(properties, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'], permission_classes=[AllowAny()])
    def increment_views(self, request, pk=None):
        """Increment property view count"""
        property = self.get_object()
        property.increment_views()
        return Response({'views_count': property.views_count})
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated()])
    def toggle_promote(self, request, pk=None):
        """Toggle property promotion status"""
        property = self.get_object()
        if property.agent != request.user and not request.user.is_superuser:
            return Response(
                {'error': 'You can only manage your own properties'},
                status=status.HTTP_403_FORBIDDEN
            )
        property.is_promoted = not property.is_promoted
        property.save()
        return Response({
            'is_promoted': property.is_promoted,
            'message': 'Property promotion status updated'
        })
    
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated()])
    def toggle_featured(self, request, pk=None):
        """Toggle property featured status (admin only)"""
        if not request.user.is_superuser:
            return Response(
                {'error': 'Only admins can feature properties'},
                status=status.HTTP_403_FORBIDDEN
            )
        property = self.get_object()
        property.is_featured = not property.is_featured
        property.save()
        return Response({
            'is_featured': property.is_featured,
            'message': 'Property featured status updated'
        })
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated()])
    def my_properties(self, request):
        """Get current user's properties"""
        properties = self.get_queryset().filter(agent=request.user)
        serializer = self.get_serializer(properties, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'], permission_classes=[AllowAny()])
    def create_inquiry(self, request, pk=None):
        """Create inquiry for property"""
        property = self.get_object()
        serializer = PropertyInquirySerializer(data=request.data)
        if serializer.is_valid():
            if request.user.is_authenticated:
                inquiry = serializer.save(property=property, visitor=request.user)
            else:
                inquiry = serializer.save(property=property)

            # Send notification email to property agent (if email configured)
            try:
                agent_email = property.agent.email if property.agent and property.agent.email else None
                if agent_email:
                    subject = f"New inquiry for: {property.title}"
                    body = (
                        f"You have a new inquiry for your property '{property.title}'.\n\n"
                        f"From: {inquiry.visitor_name or 'Visitor'} <{inquiry.visitor_email}>\n"
                        f"Phone: {inquiry.visitor_phone or ''}\n\n"
                        f"Message:\n{inquiry.message}\n\n"
                        f"View inquiry in admin or the platform."
                    )
                    send_mail(subject, body, settings.DEFAULT_FROM_EMAIL, [agent_email], fail_silently=True, reply_to=[inquiry.visitor_email or settings.DEFAULT_FROM_EMAIL])
            except Exception:
                # Do not block inquiry creation on email failures
                pass

            return Response(PropertyInquirySerializer(inquiry).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class PropertyInquiryViewSet(viewsets.ModelViewSet):
    """Property inquiry viewset for managing property inquiries"""
    
    queryset = PropertyInquiry.objects.all()
    serializer_class = PropertyInquirySerializer
    filter_backends = [DjangoFilterBackend, OrderingFilter]
    filterset_fields = ['property', 'status']
    ordering_fields = ['created_at', 'status']
    ordering = ['-created_at']
    
    def get_permissions(self):
        """Only authenticated users can manage inquiries"""
        return [IsAuthenticated()]
    
    def get_queryset(self):
        """Users see only inquiries for their properties or their own inquiries"""
        user = self.request.user
        if user.is_superuser:
            return self.queryset
        # Show inquiries for user's properties and user's own inquiries
        return self.queryset.filter(
            property__agent=user
        ) | self.queryset.filter(visitor=user)
    
    @action(detail=True, methods=['patch'], permission_classes=[IsAuthenticated()])
    def update_status(self, request, pk=None):
        """Update inquiry status"""
        inquiry = self.get_object()
        # Only property agent or admin can update status
        if inquiry.property.agent != request.user and not request.user.is_superuser:
            return Response(
                {'error': 'You can only manage inquiries for your properties'},
                status=status.HTTP_403_FORBIDDEN
            )
        
        new_status = request.data.get('status')
        if new_status not in dict(PropertyInquiry.STATUS_CHOICES):
            return Response(
                {'error': 'Invalid status'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        inquiry.status = new_status
        inquiry.save()
        return Response(PropertyInquirySerializer(inquiry).data)
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated()])
    def my_inquiries(self, request):
        """Get current user's inquiries"""
        inquiries = self.get_queryset().filter(visitor=request.user)
        serializer = self.get_serializer(inquiries, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated()])
    def property_inquiries(self, request):
        """Get inquiries for current user's properties"""
        inquiries = self.get_queryset().filter(property__agent=request.user)
        serializer = self.get_serializer(inquiries, many=True)
        return Response(serializer.data)
