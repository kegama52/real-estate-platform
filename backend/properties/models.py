from decimal import Decimal

from django.contrib.auth import get_user_model
from django.core.validators import MinValueValidator
from django.db import models

User = get_user_model()


class Location(models.Model):
    """Hierarchical location model for Kenya's 47 counties"""
    
    LOCATION_TYPES = [
        ('county', 'County'),
        ('sub_county', 'Sub-County'),
        ('area', 'Area'),
    ]
    
    name = models.CharField(max_length=255)
    location_type = models.CharField(max_length=20, choices=LOCATION_TYPES)
    parent = models.ForeignKey(
        'self',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='children'
    )
    code = models.CharField(max_length=10, unique=True)
    
    class Meta:
        unique_together = ('name', 'location_type', 'parent')
        ordering = ['name']
        verbose_name_plural = 'Locations'
    
    def __str__(self):
        if self.parent:
            return f"{self.name} ({self.parent.name})"
        return self.name
    
    def get_full_path(self):
        """Returns the full hierarchical path"""
        if self.parent:
            return f"{self.parent.get_full_path()} > {self.name}"
        return self.name


class PropertyCategory(models.Model):
    """Property categories: Residential, Commercial, Industrial, etc."""
    
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    slug = models.SlugField(unique=True)
    
    class Meta:
        verbose_name_plural = 'Property Categories'
    
    def __str__(self):
        return self.name


class Property(models.Model):
    """Main property model"""
    
    STATUS_CHOICES = [
        ('available', 'Available'),
        ('sold', 'Sold'),
        ('rented', 'Rented'),
        ('pending', 'Pending'),
    ]
    
    # Basic Information
    title = models.CharField(max_length=500)
    description = models.TextField()
    slug = models.SlugField(unique=True)
    
    # Financial
    price = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        validators=[MinValueValidator(Decimal('0.01'))],
        help_text="Price in Kenya Shillings (KES)"
    )
    currency = models.CharField(max_length=3, default='KES')
    
    # Location & Category
    county = models.ForeignKey(
        Location,
        on_delete=models.PROTECT,
        related_name='properties_county',
        limit_choices_to={'location_type': 'county'}
    )
    sub_county = models.ForeignKey(
        Location,
        on_delete=models.SET_NULL,
        null=True,
        related_name='properties_sub_county',
        limit_choices_to={'location_type': 'sub_county'}
    )
    area = models.ForeignKey(
        Location,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='properties_area',
        limit_choices_to={'location_type': 'area'}
    )
    category = models.ForeignKey(PropertyCategory, on_delete=models.PROTECT)
    
    # Property Details
    bedrooms = models.PositiveIntegerField(null=True, blank=True)
    bathrooms = models.PositiveIntegerField(null=True, blank=True)
    square_feet = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True,
        help_text="Size in square feet"
    )
    
    # Relationships
    agent = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        related_name='properties'
    )
    
    # Status & Metadata
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='available')
    is_featured = models.BooleanField(default=False)
    is_promoted = models.BooleanField(default=False)
    views_count = models.PositiveIntegerField(default=0)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['county', 'status']),
            models.Index(fields=['price', '-created_at']),
            models.Index(fields=['status', '-views_count']),
        ]
    
    def __str__(self):
        return self.title
    
    def get_formatted_price(self):
        """Returns formatted price in KES"""
        return f"KES {self.price:,.2f}"
    
    def increment_views(self):
        """Increment view counter"""
        self.views_count += 1
        self.save(update_fields=['views_count'])


class PropertyImage(models.Model):
    """Images for properties"""
    
    property = models.ForeignKey(
        Property,
        on_delete=models.CASCADE,
        related_name='images'
    )
    image = models.ImageField(upload_to='properties/%Y/%m/')
    alt_text = models.CharField(max_length=255, blank=True)
    is_primary = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-is_primary', '-created_at']
    
    def __str__(self):
        return f"Image for {self.property.title}"


class PropertyFeature(models.Model):
    """Features/Amenities for properties"""
    
    property = models.ForeignKey(
        Property,
        on_delete=models.CASCADE,
        related_name='features'
    )
    feature = models.CharField(max_length=255)  # e.g., "Swimming Pool", "Gym", "24/7 Security"
    
    class Meta:
        unique_together = ('property', 'feature')
    
    def __str__(self):
        return f"{self.property.title} - {self.feature}"


class PropertyInquiry(models.Model):
    """Inquiries from users about properties"""
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('contacted', 'Contacted'),
        ('scheduled', 'Scheduled Viewing'),
        ('completed', 'Completed'),
        ('declined', 'Declined'),
    ]
    
    property = models.ForeignKey(
        Property,
        on_delete=models.CASCADE,
        related_name='inquiries'
    )
    visitor = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='inquiries'
    )
    
    # Contact Information
    visitor_name = models.CharField(max_length=255)
    visitor_email = models.EmailField()
    visitor_phone = models.CharField(max_length=20)
    
    # Inquiry Details
    message = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['property', '-created_at']),
            models.Index(fields=['status', '-created_at']),
        ]
    
    def __str__(self):
        return f"Inquiry for {self.property.title} by {self.visitor_name}"

