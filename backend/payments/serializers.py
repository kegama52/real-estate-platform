from rest_framework import serializers

from .models import MpesaTransaction


class MpesaTransactionSerializer(serializers.ModelSerializer):
    """Serializer for M-Pesa transactions"""
    
    formatted_amount = serializers.CharField(source='get_formatted_amount', read_only=True)
    user_name = serializers.CharField(source='user.get_full_name', read_only=True)
    property_title = serializers.CharField(source='property.title', read_only=True)
    
    class Meta:
        model = MpesaTransaction
        fields = [
            'id',
            'transaction_id',
            'checkout_request_id',
            'user',
            'user_name',
            'property',
            'property_title',
            'amount',
            'formatted_amount',
            'currency',
            'phone_number',
            'transaction_type',
            'status',
            'mpesa_receipt_number',
            'result_code',
            'result_description',
            'initiated_at',
            'completed_at',
            'description'
        ]
        read_only_fields = [
            'id',
            'transaction_id',
            'checkout_request_id',
            'user',
            'user_name',
            'property',
            'property_title',
            'formatted_amount',
            'mpesa_receipt_number',
            'result_code',
            'result_description',
            'initiated_at',
            'completed_at',
            'status'
        ]
