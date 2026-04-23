"""
M-Pesa Callback Handler
Processes payment callbacks from Daraja API
"""

import json
import logging
from datetime import datetime

from django.http import JsonResponse
from django.utils import timezone
from django.views import View
from django.views.decorators.csrf import csrf_exempt, ensure_csrf_cookie

logger = logging.getLogger(__name__)


@csrf_exempt
def mpesa_callback_handler(request):
    """
    Handle M-Pesa payment callback
    
    Expected callback structure from M-Pesa:
    {
        "Result": {
            "ResultCode": 0,
            "ResultDesc": "The service request has been processed successfully.",
            "OriginatorConversationID": "...",
            "ConversationID": "...",
            "TransactionID": "...",
            "ResultParameters": {
                "ResultParameter": [
                    {"Key": "Amount", "Value": 1000},
                    {"Key": "MpesaReceiptNumber", "Value": "LHD61H8J60W"},
                    {"Key": "Balance", "Value": "..."},
                    {"Key": "TransactionDate", "Value": "20231115123456"},
                    {"Key": "PhoneNumber", "Value": "254712345678"}
                ]
            }
        }
    }
    """
    
    if request.method != 'POST':
        return JsonResponse({'status': 'error', 'message': 'Method not allowed'}, status=405)
    
    try:
        # Parse callback data
        callback_data = json.loads(request.body)
        result = callback_data.get('Result', {})
        result_code = result.get('ResultCode')
        result_desc = result.get('ResultDesc', '')
        
        logger.info(f"M-Pesa Callback received - ResultCode: {result_code}")
        logger.debug(f"Callback data: {json.dumps(callback_data, indent=2)}")
        
        if result_code == 0:
            # Success - update transaction
            handle_successful_payment(callback_data)
        else:
            # Failed - log failure
            handle_failed_payment(callback_data)
        
        # M-Pesa expects a 200 response
        return JsonResponse({
            'ResultCode': 0,
            'ResultDesc': 'Accepted'
        })
        
    except json.JSONDecodeError:
        logger.error("Invalid JSON in callback")
        return JsonResponse({'ResultCode': 1, 'ResultDesc': 'Invalid JSON'}, status=400)
    except Exception as e:
        logger.error(f"Callback processing error: {str(e)}")
        return JsonResponse({'ResultCode': 1, 'ResultDesc': 'Processing error'}, status=500)


def handle_successful_payment(callback_data: dict):
    """
    Process successful M-Pesa payment
    
    Args:
        callback_data: Complete callback data from M-Pesa
    """
    from .models import MpesaTransaction
    
    try:
        result = callback_data.get('Result', {})
        result_parameters = result.get('ResultParameters', {})
        parameters = {p['Key']: p['Value'] for p in result_parameters.get('ResultParameter', [])}

        mpesa_receipt = parameters.get('MpesaReceiptNumber')

        # Prefer CheckoutRequestID if available, fall back to ConversationID
        checkout_request_id = (
            result.get('CheckoutRequestID')
            or callback_data.get('Body', {}).get('stkCallback', {}).get('CheckoutRequestID')
            or result.get('ConversationID')
        )
        
        transaction = MpesaTransaction.objects.filter(
            checkout_request_id=checkout_request_id
        ).first()
        
        if not transaction:
            logger.warning(f"Transaction not found for CheckoutRequestID: {checkout_request_id}")
            return
        
        # Update transaction
        transaction.mark_as_completed(
            mpesa_receipt=mpesa_receipt,
            result_code='0',
            result_description='Payment successful'
        )
        
        # Additional business logic
        # - Send confirmation email
        # - Create invoice
        # - Update property listing as paid if applicable
        # - Trigger webhooks
        if transaction.transaction_type == 'property_purchase' and transaction.property:
            transaction.property.status = 'sold'
            transaction.property.save(update_fields=['status'])
        
        logger.info(f"Payment processed successfully for transaction: {transaction.transaction_id}")
        
    except Exception as e:
        logger.error(f"Error handling successful payment: {str(e)}")


def handle_failed_payment(callback_data: dict):
    """
    Process failed M-Pesa payment
    
    Args:
        callback_data: Complete callback data from M-Pesa
    """
    from .models import MpesaTransaction
    
    try:
        result = callback_data.get('Result', {})
        result_code = str(result.get('ResultCode', 'UNKNOWN'))
        result_desc = result.get('ResultDesc', 'Unknown error')
        checkout_request_id = (
            result.get('CheckoutRequestID')
            or callback_data.get('Body', {}).get('stkCallback', {}).get('CheckoutRequestID')
            or result.get('ConversationID')
        )
        
        transaction = MpesaTransaction.objects.filter(
            checkout_request_id=checkout_request_id
        ).first()
        
        if not transaction:
            logger.warning(f"Transaction not found for CheckoutRequestID: {checkout_request_id}")
            return
        
        # Update transaction
        transaction.mark_as_failed(
            result_code=result_code,
            result_description=result_desc
        )
        
        logger.warning(f"Payment failed for transaction {transaction.transaction_id}: {result_desc}")
        
    except Exception as e:
        logger.error(f"Error handling failed payment: {str(e)}")
