"""
Payment Views for M-Pesa Integration
"""

import logging
from decimal import Decimal

from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
from rest_framework import status, viewsets
from rest_framework.decorators import action, api_view
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response

from .models import MpesaTransaction
from .mpesa_integration import get_mpesa_client
from .serializers import MpesaTransactionSerializer
from properties.models import Property

logger = logging.getLogger(__name__)


class MpesaPaymentViewSet(viewsets.ModelViewSet):
    """
    ViewSet for M-Pesa payment operations
    
    Endpoints:
    - POST /api/payments/mpesa/initiate/ - Initiate STK Push
    - GET /api/payments/mpesa/{id}/ - Get transaction details
    - GET /api/payments/mpesa/ - List user transactions
    """
    
    queryset = MpesaTransaction.objects.all()
    serializer_class = MpesaTransactionSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        """Filter transactions by current user"""
        return MpesaTransaction.objects.filter(user=self.request.user)
    
    @action(detail=False, methods=['post'])
    def initiate(self, request):
        """
        Initiate M-Pesa STK Push payment
        
        Request body:
        {
            "phone_number": "254712345678",
            "amount": "1000.00",
            "transaction_type": "subscription",
            "description": "Property listing subscription"
        }
        
        Response:
        {
            "success": true,
            "checkout_request_id": "...",
            "merchant_request_id": "...",
            "response_code": "0",
            "message": "Success. Request accepted..."
        }
        """
        try:
            # Get request data
            phone_number = request.data.get('phone_number')
            amount = request.data.get('amount')
            transaction_type = request.data.get('transaction_type', 'subscription')
            description = request.data.get('description', 'Payment')
            
            # Validate input
            if not phone_number or not amount:
                return Response(
                    {'error': 'phone_number and amount required'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Validate phone number format
            if not phone_number.startswith('254') or len(phone_number) != 12:
                return Response(
                    {'error': 'Invalid phone number format (use 254XXXXXXXXX)'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            amount = Decimal(amount)
            
            if amount <= 0:
                return Response(
                    {'error': 'Amount must be greater than 0'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Create transaction record
            transaction = MpesaTransaction.objects.create(
                user=request.user,
                phone_number=phone_number,
                amount=amount,
                transaction_type=transaction_type,
                description=description,
                status='pending'
            )
            
            # Get M-Pesa client
            mpesa_client = get_mpesa_client()
            
            # Build callback URL
            callback_url = request.build_absolute_uri('/api/payments/mpesa/callback/')
            
            # Initiate STK Push
            stk_response = mpesa_client.initiate_stk_push(
                phone_number=phone_number,
                amount=amount,
                account_reference=str(transaction.transaction_id),
                transaction_description=description,
                callback_url=callback_url
            )
            
            if stk_response['success']:
                # Store CheckoutRequestID from response
                response_data = stk_response['data']
                checkout_request_id = response_data.get('CheckoutRequestID')
                
                transaction.checkout_request_id = checkout_request_id
                transaction.response_code = response_data.get('ResponseCode')
                transaction.save()
                
                logger.info(f"STK Push initiated for transaction {transaction.transaction_id}")
                
                return Response({
                    'success': True,
                    'transaction_id': str(transaction.transaction_id),
                    'checkout_request_id': checkout_request_id,
                    'merchant_request_id': response_data.get('MerchantRequestID'),
                    'response_code': response_data.get('ResponseCode'),
                    'response_description': response_data.get('ResponseDescription'),
                    'message': 'STK prompt sent to customer phone'
                }, status=status.HTTP_201_CREATED)
            else:
                # Clean up failed transaction
                transaction.delete()
                
                return Response({
                    'success': False,
                    'error': stk_response.get('error', 'Failed to initiate payment')
                }, status=status.HTTP_400_BAD_REQUEST)
                
        except Exception as e:
            logger.error(f"Payment initiation error: {str(e)}")
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=False, methods=['post'])
    def purchase(self, request):
        """
        Initiate M-Pesa purchase for a property

        Request body:
        {
            "property_id": 123,
            "phone_number": "254712345678",
            "amount": "1000.00" (optional, defaults to property price)
        }
        """
        try:
            property_id = request.data.get('property_id')
            phone_number = request.data.get('phone_number')
            amount = request.data.get('amount')

            if not property_id or not phone_number:
                return Response(
                    {'error': 'property_id and phone_number required'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            property_obj = Property.objects.filter(id=property_id).first()
            if not property_obj:
                return Response(
                    {'error': 'Property not found'},
                    status=status.HTTP_404_NOT_FOUND
                )

            if property_obj.status != 'available':
                return Response(
                    {'error': 'Property is not available for purchase'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Validate phone number format
            if not phone_number.startswith('254') or len(phone_number) != 12:
                return Response(
                    {'error': 'Invalid phone number format (use 254XXXXXXXXX)'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            amount = Decimal(amount) if amount is not None else property_obj.price

            if amount <= 0:
                return Response(
                    {'error': 'Amount must be greater than 0'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            description = f"Property purchase - {property_obj.title}"[:255]

            transaction = MpesaTransaction.objects.create(
                user=request.user,
                property=property_obj,
                phone_number=phone_number,
                amount=amount,
                transaction_type='property_purchase',
                description=description,
                status='pending'
            )

            mpesa_client = get_mpesa_client()
            callback_url = request.build_absolute_uri('/api/payments/mpesa/callback/')

            stk_response = mpesa_client.initiate_stk_push(
                phone_number=phone_number,
                amount=amount,
                account_reference=str(transaction.transaction_id),
                transaction_description=description,
                callback_url=callback_url
            )

            if stk_response['success']:
                response_data = stk_response['data']
                checkout_request_id = response_data.get('CheckoutRequestID')

                transaction.checkout_request_id = checkout_request_id
                transaction.response_code = response_data.get('ResponseCode')
                transaction.save()

                logger.info(f"Property purchase STK Push initiated for transaction {transaction.transaction_id}")

                return Response({
                    'success': True,
                    'transaction_id': str(transaction.transaction_id),
                    'checkout_request_id': checkout_request_id,
                    'merchant_request_id': response_data.get('MerchantRequestID'),
                    'response_code': response_data.get('ResponseCode'),
                    'response_description': response_data.get('ResponseDescription'),
                    'message': 'STK prompt sent to customer phone',
                    'property_id': property_obj.id
                }, status=status.HTTP_201_CREATED)

            transaction.delete()
            return Response({
                'success': False,
                'error': stk_response.get('error', 'Failed to initiate payment')
            }, status=status.HTTP_400_BAD_REQUEST)

        except Exception as e:
            logger.error(f"Property purchase initiation error: {str(e)}")
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=False, methods=['post'])
    def verify(self, request):
        """
        Verify transaction status
        
        Request body:
        {
            "checkout_request_id": "..."
        }
        """
        try:
            checkout_request_id = request.data.get('checkout_request_id')
            
            if not checkout_request_id:
                return Response(
                    {'error': 'checkout_request_id required'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            transaction = MpesaTransaction.objects.filter(
                checkout_request_id=checkout_request_id,
                user=request.user
            ).first()
            
            if not transaction:
                return Response(
                    {'error': 'Transaction not found'},
                    status=status.HTTP_404_NOT_FOUND
                )
            
            # Get M-Pesa client and check status
            mpesa_client = get_mpesa_client()
            status_response = mpesa_client.check_transaction_status(checkout_request_id)
            
            return Response({
                'transaction_id': str(transaction.transaction_id),
                'status': transaction.status,
                'amount': str(transaction.amount),
                'query_response': status_response
            })
            
        except Exception as e:
            logger.error(f"Transaction verification error: {str(e)}")
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    @action(detail=False, methods=['get'])
    def history(self, request):
        """Get payment history for authenticated user"""
        transactions = self.get_queryset()
        serializer = self.get_serializer(transactions, many=True)
        return Response(serializer.data)


@csrf_exempt
@api_view(['POST'])
def php_webhook_handler(request):
    """
    Webhook endpoint to receive transaction updates from PHP callback handler.
    This allows the PHP callback to sync with Django's database.
    
    Request body (from PHP):
    {
        "checkout_request_id": "...",
        "status": "completed" | "failed",
        "data": {
            "mpesa_receipt": "...",
            "amount": 1000,
            "phone_number": "2547...",
            "result_code": "...",
            "result_desc": "..."
        }
    }
    """
    try:
        checkout_request_id = request.data.get('checkout_request_id')
        status = request.data.get('status')
        data = request.data.get('data', {})
        
        if not checkout_request_id or not status:
            return Response(
                {'error': 'checkout_request_id and status are required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        transaction = MpesaTransaction.objects.filter(
            checkout_request_id=checkout_request_id
        ).first()
        
        if not transaction:
            logger.warning(f"Transaction not found for CheckoutRequestID: {checkout_request_id}")
            return Response(
                {'error': 'Transaction not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        if status == 'completed':
            transaction.mark_as_completed(
                mpesa_receipt=data.get('mpesa_receipt', ''),
                result_code='0',
                result_description='Payment successful (via PHP webhook)'
            )
            logger.info(f"Transaction {transaction.transaction_id} marked as completed via PHP webhook")
            
        elif status == 'failed':
            transaction.mark_as_failed(
                result_code=data.get('result_code', 'UNKNOWN'),
                result_description=data.get('result_desc', 'Payment failed (via PHP webhook)')
            )
            logger.warning(f"Transaction {transaction.transaction_id} marked as failed via PHP webhook")
        
        return Response({
            'success': True,
            'transaction_id': str(transaction.transaction_id),
            'status': transaction.status
        })
        
    except Exception as e:
        logger.error(f"PHP webhook handler error: {str(e)}")
        return Response(
            {'error': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
