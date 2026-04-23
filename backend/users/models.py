from django.contrib.auth.models import AbstractUser
from django.core.validators import RegexValidator
from django.db import models


class CustomUser(AbstractUser):
    """Extended user model with role-based access"""
    
    USER_TYPES = [
        ('agent', 'Real Estate Agent'),
        ('buyer', 'Property Buyer'),
        ('admin', 'Administrator'),
    ]
    
    # Phone validation
    phone_regex = RegexValidator(
        regex=r'^\+?254\d{9}$',
        message='Phone number must be in format: +254XXXXXXXXX or 254XXXXXXXXX'
    )
    
    # User Type
    user_type = models.CharField(max_length=20, choices=USER_TYPES, default='buyer')
    
    # Contact Information
    phone_number = models.CharField(
        max_length=15,
        validators=[phone_regex],
        unique=True,
        null=True,
        blank=True
    )
    profile_image = models.ImageField(upload_to='profiles/', null=True, blank=True)
    bio = models.TextField(blank=True)
    
    # Location
    location = models.CharField(max_length=255, blank=True)
    
    # KYC Information (for agents)
    id_number = models.CharField(max_length=50, blank=True, null=True, unique=True)
    company_name = models.CharField(max_length=255, blank=True)
    company_registration = models.CharField(max_length=255, blank=True)
    
    # Verification
    is_verified = models.BooleanField(default=False)
    verified_at = models.DateTimeField(null=True, blank=True)
    
    # Account Status
    is_active_agent = models.BooleanField(default=False)  # For agents
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user_type', 'is_verified']),
        ]
    
    def __str__(self):
        return f"{self.get_full_name()} ({self.get_user_type_display()})"
    
    def is_agent(self):
        return self.user_type == 'agent'
    
    def is_buyer(self):
        return self.user_type == 'buyer'
    
    def is_admin_user(self):
        return self.user_type == 'admin' or self.is_superuser


class UserProfile(models.Model):
    """Additional user profile information"""
    
    user = models.OneToOneField(CustomUser, on_delete=models.CASCADE, related_name='profile')
    
    # Statistics
    properties_listed = models.PositiveIntegerField(default=0)
    properties_sold = models.PositiveIntegerField(default=0)
    total_views = models.PositiveIntegerField(default=0)
    rating = models.DecimalField(max_digits=3, decimal_places=2, default=0)
    
    # Preferences
    notifications_enabled = models.BooleanField(default=True)
    email_alerts = models.BooleanField(default=True)
    
    # Timestamps
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"Profile for {self.user.get_full_name()}"
