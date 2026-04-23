"""
M-Pesa Daraja API Integration Module
Handles STK Push, payment initiation, and callback processing
"""

import base64
import json
import logging
from datetime import datetime
from decimal import Decimal
from typing import Dict, Optional, Tuple

import requests
from django.conf import settings
from django.utils import timezone

logger = logging.getLogger(__name__)


class MpesaDarajaAPI:
    """M-Pesa Daraja API handler for STK Push and payment operations"""
    
    def __init__(self, consumer_key: str, consumer_secret: str, business_short_code: str, 
                 passkey: str, is_sandbox: bool = True):
        """
        Initialize Daraja API client
        
        Args:
            consumer_key: Daraja API consumer key
            consumer_secret: Daraja API consumer secret
            business_short_code: 6-digit M-Pesa till/paybill number
            passkey: M-Pesa passkey for password generation
            is_sandbox: Use sandbox (True) or production (False)
        """
        self.consumer_key = consumer_key
        self.consumer_secret = consumer_secret
        self.business_short_code = business_short_code
        self.passkey = passkey
        self.is_sandbox = is_sandbox
        
        # Base URLs
        if is_sandbox:
            self.base_url = "https://sandbox.safaricom.co.ke"
        else:
            self.base_url = "https://api.safaricom.co.ke"
        
        self.auth_url = f"{self.base_url}/oauth/v1/generate?grant_type=client_credentials"
        self.stk_push_url = f"{self.base_url}/mpesa/stkpush/v1/processrequest"
        self.transaction_status_url = f"{self.base_url}/mpesa/transactionstatus/v1/query"
        
        self.access_token = None
        self.token_expiry = None
    
    def _get_access_token(self) -> str:
        """
        Authenticate with Daraja API and retrieve access token
        
        Returns:
            str: OAuth2 access token
            
        Raises:
            Exception: If authentication fails
        """
        try:
            auth_string = base64.b64encode(
                f"{self.consumer_key}:{self.consumer_secret}".encode()
            ).decode()
            
            headers = {
                "Authorization": f"Basic {auth_string}",
                "Content-Type": "application/json"
            }
            
            response = requests.get(self.auth_url, headers=headers, timeout=10)
            response.raise_for_status()
            
            data = response.json()
            self.access_token = data.get('access_token')
            
            if not self.access_token:
                raise Exception("Failed to retrieve access token from Daraja API")
            
            logger.info("Successfully authenticated with M-Pesa Daraja API")
            return self.access_token
            
        except requests.exceptions.RequestException as e:
            logger.error(f"Daraja API authentication failed: {str(e)}")
            raise Exception(f"Authentication failed: {str(e)}")
    
    def _generate_password(self) -> Tuple[str, str]:
        """
        Generate M-Pesa password and timestamp
        
        Format: base64(BusinessShortCode + Passkey + Timestamp)
        
        Returns:
            Tuple of (password, timestamp)
        """
        timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
        
        password_string = f"{self.business_short_code}{self.passkey}{timestamp}"
        password = base64.b64encode(password_string.encode()).decode()
        
        return password, timestamp
    
    def initiate_stk_push(self, phone_number: str, amount: Decimal, 
                         account_reference: str, transaction_description: str,
                         callback_url: str) -> Dict:
        """
        Initiate M-Pesa STK Push (showing PIN prompt on customer phone)
        
        Args:
            phone_number: Customer phone number (254XXXXXXXXX format)
            amount: Transaction amount in KES
            account_reference: Reference identifier (e.g., order ID)
            transaction_description: Description of transaction
            callback_url: Your server endpoint for payment callback
            
        Returns:
            Dict: Response from M-Pesa Daraja API
            
        Example:
            >>> mpesa = MpesaDarajaAPI(key, secret, code, passkey)
            >>> result = mpesa.initiate_stk_push(
            ...     phone_number="254712345678",
            ...     amount=Decimal("1000.00"),
            ...     account_reference="INV-001",
            ...     transaction_description="Property listing fee",
            ...     callback_url="https://yourdomain.com/api/mpesa/callback/"
            ... )
        """
        try:
            # Get fresh access token
            access_token = self._get_access_token()
            
            # Generate password and timestamp
            password, timestamp = self._generate_password()
            
            # Prepare request payload
            payload = {
                "BusinessShortCode": self.business_short_code,
                "Password": password,
                "Timestamp": timestamp,
                "TransactionType": "CustomerPayBillOnline",
                "Amount": int(amount),  # M-Pesa expects integer (no decimals)
                "PartyA": phone_number,
                "PartyB": self.business_short_code,
                "PhoneNumber": phone_number,
                "CallBackURL": callback_url,
                "AccountReference": str(account_reference),
                "TransactionDesc": transaction_description[:20],  # Max 20 chars
            }
            
            headers = {
                "Authorization": f"Bearer {access_token}",
                "Content-Type": "application/json"
            }
            
            logger.info(f"Initiating STK Push for {phone_number}, Amount: {amount}")
            
            response = requests.post(
                self.stk_push_url,
                json=payload,
                headers=headers,
                timeout=30
            )
            
            response_data = response.json()
            
            if response.status_code in [200, 201]:
                logger.info(f"STK Push initiated successfully: {response_data}")
                return {
                    'success': True,
                    'data': response_data,
                    'status_code': response.status_code
                }
            else:
                logger.error(f"STK Push failed: {response_data}")
                return {
                    'success': False,
                    'error': response_data.get('errorMessage', 'Unknown error'),
                    'status_code': response.status_code
                }
                
        except Exception as e:
            logger.error(f"STK Push error: {str(e)}")
            return {
                'success': False,
                'error': str(e),
                'status_code': 500
            }
    
    def check_transaction_status(self, checkout_request_id: str) -> Dict:
        """
        Query transaction status using CheckoutRequestID
        
        Args:
            checkout_request_id: The CheckoutRequestID from STK Push response
            
        Returns:
            Dict: Transaction status response
        """
        try:
            access_token = self._get_access_token()
            
            password, timestamp = self._generate_password()
            
            payload = {
                "BusinessShortCode": self.business_short_code,
                "Password": password,
                "Timestamp": timestamp,
                "CheckoutRequestID": checkout_request_id
            }
            
            headers = {
                "Authorization": f"Bearer {access_token}",
                "Content-Type": "application/json"
            }
            
            response = requests.post(
                self.transaction_status_url,
                json=payload,
                headers=headers,
                timeout=30
            )
            
            response_data = response.json()
            
            logger.info(f"Transaction status check: {response_data}")
            
            return response_data
            
        except Exception as e:
            logger.error(f"Transaction status check error: {str(e)}")
            return {'success': False, 'error': str(e)}


def get_mpesa_client() -> MpesaDarajaAPI:
    """
    Factory function to get configured M-Pesa Daraja API client
    
    Returns:
        MpesaDarajaAPI: Configured API client
    """
    from .models import PaymentGatewayConfig
    
    config = PaymentGatewayConfig.objects.filter(is_active=True).first()
    
    if not config:
        raise Exception("M-Pesa payment gateway not configured")
    
    return MpesaDarajaAPI(
        consumer_key=config.consumer_key,
        consumer_secret=config.consumer_secret,
        business_short_code=config.business_short_code,
        passkey=config.passkey,
        is_sandbox=config.is_sandbox
    )
