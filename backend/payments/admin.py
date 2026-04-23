from django.contrib import admin

from .models import MpesaTransaction, PaymentGatewayConfig


@admin.register(MpesaTransaction)
class MpesaTransactionAdmin(admin.ModelAdmin):
    list_display = ('transaction_id', 'user', 'amount', 'status', 'phone_number', 'initiated_at')
    list_filter = ('status', 'transaction_type', 'initiated_at')
    search_fields = ('transaction_id', 'user__email', 'phone_number', 'mpesa_receipt_number')
    readonly_fields = (
        'transaction_id', 'checkout_request_id', 'mpesa_receipt_number',
        'result_code', 'result_description', 'initiated_at', 'completed_at'
    )
    
    fieldsets = (
        ('Transaction IDs', {
            'fields': ('transaction_id', 'checkout_request_id', 'response_code'),
            'classes': ('collapse',)
        }),
        ('User & Amount', {
            'fields': ('user', 'phone_number', 'amount', 'currency')
        }),
        ('Transaction Details', {
            'fields': ('transaction_type', 'description', 'status')
        }),
        ('M-Pesa Response', {
            'fields': ('mpesa_receipt_number', 'result_code', 'result_description'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('initiated_at', 'completed_at'),
            'classes': ('collapse',)
        }),
        ('Metadata', {
            'fields': ('metadata',),
            'classes': ('collapse',)
        }),
    )


@admin.register(PaymentGatewayConfig)
class PaymentGatewayConfigAdmin(admin.ModelAdmin):
    list_display = ('__str__', 'is_active', 'is_sandbox')
    fields = (
        'consumer_key', 'consumer_secret', 'business_short_code',
        'passkey', 'callback_url', 'is_sandbox', 'is_active',
        'created_at', 'updated_at'
    )
    readonly_fields = ('created_at', 'updated_at')

    def has_delete_permission(self, request, obj=None):
        return request.user.is_superuser

    def has_add_permission(self, request):
        # Only allow adding if there's no active config
        return not PaymentGatewayConfig.objects.filter(is_active=True).exists()
