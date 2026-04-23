from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import UserProfile

User = get_user_model()


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = ['properties_listed', 'properties_sold', 'rating']
        read_only_fields = fields


class CustomUserSerializer(serializers.ModelSerializer):
    profile = UserProfileSerializer(read_only=True)
    password = serializers.CharField(write_only=True)
    
    class Meta:
        model = User
        fields = [
            'id', 'email', 'first_name', 'last_name', 'phone_number',
            'user_type', 'profile_image', 'location', 'password', 'profile',
            'is_verified', 'created_at'
        ]
        read_only_fields = ['id', 'is_verified', 'created_at', 'profile']
        extra_kwargs = {
            'password': {'write_only': True, 'min_length': 8}
        }
    
    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User.objects.create_user(**validated_data)
        user.set_password(password)
        user.save()
        UserProfile.objects.create(user=user)
        return user


class MessageSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=120)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=30, allow_blank=True, required=False)
    subject = serializers.CharField(max_length=200)
    message = serializers.CharField()
    to_email = serializers.EmailField(required=False, allow_blank=True)

    def validate(self, data):
        # Ensure message body exists
        if not data.get('message'):
            raise serializers.ValidationError('Message body is required')
        return data
