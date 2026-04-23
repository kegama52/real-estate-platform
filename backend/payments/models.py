import uuid

from django.contrib.auth import get_user_model
from django.db import models

User = get_user_model()


class MpesaTransaction(models.Model):
    """M-Pesa transaction model for payment tracking"""
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
        ('cancelled', 'Cancelled'),
    ]
    
    TRANSACTION_TYPES = [
        ('property_inquiry', 'Property Inquiry Fee'),
        ('property_purchase', 'Property Purchase'),
        ('booking', 'Booking Deposit'),
        ('subscription', 'Subscription Payment'),
    ]
    
    # Unique Identifiers
    transaction_id = models.UUIDField(default=uuid.uuid4, unique=True, editable=False)
    checkout_request_id = models.CharField(
        max_length=255,
        unique=True,
        null=True,
        blank=True,
        help_text="M-Pesa Daraja CheckoutRequestID"
    )
    response_code = models.CharField(
        max_length=50,
        null=True,
        blank=True,
        help_text="M-Pesa response code"
    )
    
    # Transaction Details
    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='mpesa_transactions'
    )
    property = models.ForeignKey(
        'properties.Property',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='mpesa_transactions'
    )
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default='KES')
    phone_number = models.CharField(
        max_length=15,
        help_text="Customer phone number in format 254XXXXXXXXX"
    )
    transaction_type = models.CharField(
        max_length=20,
        choices=TRANSACTION_TYPES,
        default='subscription'
    )
    
    # M-Pesa Response Data
    mpesa_receipt_number = models.CharField(
        max_length=255,
        null=True,
        blank=True,
        help_text="Receipt number from M-Pesa callback"
    )
    result_code = models.CharField(
        max_length=10,
        null=True,
        blank=True,
        help_text="Result code from callback (0=success)"
    )
    result_description = models.TextField(blank=True)
    
    # Status
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )
    
    # Timestamps
    initiated_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    
    # Additional Info
    description = models.TextField(blank=True)
    metadata = models.JSONField(default=dict, blank=True)
    
    class Meta:
        ordering = ['-initiated_at']
        indexes = [
            models.Index(fields=['user', 'status']),
            models.Index(fields=['status', '-initiated_at']),
            models.Index(fields=['checkout_request_id']),
        ]
    
    def __str__(self):
        return f"{self.transaction_id} - {self.amount} KES"
    
    def get_formatted_amount(self):
        """Returns formatted amount in KES"""
        return f"KES {self.amount:,.2f}"
    
    def mark_as_completed(self, mpesa_receipt, result_code, result_description):
        """Mark transaction as completed"""
        from django.utils import timezone
        
        self.status = 'completed'
        self.mpesa_receipt_number = mpesa_receipt
        self.result_code = result_code
        self.result_description = result_description
        self.completed_at = timezone.now()
        self.save()
    
    def mark_as_failed(self, result_code, result_description):
        """Mark transaction as failed"""
        self.status = 'failed'
        self.result_code = result_code
        self.result_description = result_description
        self.save()


class PaymentGatewayConfig(models.Model):
    """Configuration for M-Pesa Daraja API"""
    
    # Consumer Keys
    consumer_key = models.CharField(max_length=500)
    consumer_secret = models.CharField(max_length=500)
    
    # Business Information
    business_short_code = models.CharField(max_length=10)
    passkey = models.CharField(max_length=500)
    callback_url = models.URLField()
    
    # Environment
    is_sandbox = models.BooleanField(default=True)
    
    # Metadata
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        verbose_name_plural = 'Payment Gateway Configurations'
    
    def __str__(self):
        env = "Sandbox" if self.is_sandbox else "Production"
        return f"M-Pesa Config ({env})"
    
    def save(self, *args, **kwargs):
        # Ensure only one active configuration
        if self.is_active:
            PaymentGatewayConfig.objects.exclude(pk=self.pk).update(is_active=False)
        super().save(*args, **kwargs)
