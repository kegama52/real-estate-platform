import { useState } from 'react';
import { initiateSTKPush, verifyMpesaTransaction } from '../services/paymentService';

const MpesaPaymentModal = ({ isOpen, onClose, amount, onSuccess, transactionType }) => {
  const [step, setStep] = useState(1); // 1: phone input, 2: confirm, 3: waiting
  const [phoneNumber, setPhoneNumber] = useState('254');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [checkoutRequestId, setCheckoutRequestId] = useState('');
  const [verifying, setVerifying] = useState(false);

  if (!isOpen) return null;

  const handlePhoneChange = (e) => {
    let value = e.target.value;
    // Ensure it starts with 254
    if (!value.startsWith('254')) {
      value = '254' + value.replace(/^254/, '');
    }
    setPhoneNumber(value);
  };

  const handleInitiatePayment = async () => {
    setError('');

    // Validate phone
    if (phoneNumber.length !== 12 || !phoneNumber.startsWith('254')) {
      setError('Invalid phone number. Use format: 254XXXXXXXXX');
      return;
    }

    try {
      setLoading(true);

      const response = await initiateSTKPush({
        phone_number: phoneNumber,
        amount: amount.toString(),
        transaction_type: transactionType || 'property_inquiry',
        description: `Property transaction - ${transactionType || 'inquiry'}`,
      });

      if (response.success) {
        setCheckoutRequestId(response.checkout_request_id);
        setStep(3); // Move to waiting step
        
        // Start polling for payment confirmation
        pollPaymentStatus(response.checkout_request_id);
      } else {
        setError(response.error || 'Failed to initiate payment');
      }
    } catch (err) {
      setError(err?.detail || err?.message || 'Payment initiation failed');
    } finally {
      setLoading(false);
    }
  };

  const pollPaymentStatus = async (requestId) => {
    let attempts = 0;
    const maxAttempts = 60; // 1 minute (polling every second)

    const interval = setInterval(async () => {
      attempts++;

      try {
        setVerifying(true);
        const response = await verifyMpesaTransaction(requestId);

        // Check if payment was successful
        if (response.query_response?.ResultCode === '0' || response.status === 'completed') {
          clearInterval(interval);
          setVerifying(false);
          onSuccess(response);
          setTimeout(() => {
            onClose();
            setStep(1);
            setPhoneNumber('254');
            setCheckoutRequestId('');
          }, 2000);
        }
      } catch (err) {
        console.error('Verification error:', err);
      }

      // Stop polling after max attempts
      if (attempts >= maxAttempts) {
        clearInterval(interval);
        setVerifying(false);
        setError('Payment verification timeout. Please check your transaction status.');
      }
    }, 1000);

    // Store interval ID for cleanup
    setTimeout(() => {
      clearInterval(interval);
    }, maxAttempts * 1000);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-md w-full p-8">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">M-Pesa Payment</h2>
          {step !== 3 && (
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          )}
        </div>

        {/* Amount Display */}
        <div className="bg-blue-50 rounded-lg p-4 mb-6 text-center">
          <p className="text-gray-600 text-sm mb-1">Amount to Pay</p>
          <p className="text-3xl font-bold text-blue-600">{formatPrice(amount)}</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-6 text-sm">
            {error}
          </div>
        )}

        {/* Step 1: Phone Input */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Phone Number
              </label>
              <input
                type="tel"
                value={phoneNumber}
                onChange={handlePhoneChange}
                placeholder="254712345678"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                maxLength="12"
              />
              <p className="text-xs text-gray-500 mt-2">
                Your phone number in format: 254XXXXXXXXX
              </p>
            </div>

            <button
              onClick={() => setStep(2)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-colors"
            >
              Continue
            </button>
          </div>
        )}

        {/* Step 2: Confirmation */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="bg-gray-50 rounded-lg p-4 space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Phone:</span>
                <span className="font-semibold text-gray-900">{phoneNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Amount:</span>
                <span className="font-semibold text-gray-900">{formatPrice(amount)}</span>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-blue-800 text-sm">
              An M-Pesa prompt will appear on your phone. Enter your PIN to confirm the payment.
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 rounded-lg transition-colors"
              >
                Back
              </button>
              <button
                onClick={handleInitiatePayment}
                disabled={loading}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-lg transition-colors disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Pay Now'}
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Waiting for Confirmation */}
        {step === 3 && (
          <div className="space-y-6 text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto"></div>

            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {verifying ? 'Verifying Payment...' : 'Waiting for M-Pesa Prompt'}
              </h3>
              <p className="text-gray-600 text-sm">
                {verifying 
                  ? 'Checking your transaction status...' 
                  : 'Look for the M-Pesa prompt on your phone. It will appear in a few seconds.'}
              </p>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-yellow-800 text-sm">
              Do not close this window or refresh the page. 
              <br />
              You will be notified once the payment is complete.
            </div>

            <button
              onClick={() => {
                onClose();
                setStep(1);
                setPhoneNumber('254');
                setCheckoutRequestId('');
              }}
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        )}

        {/* Footer Info */}
        <div className="mt-6 pt-6 border-t border-gray-200 text-center text-xs text-gray-500">
          <p>Powered by Safaricom M-Pesa</p>
          <p className="mt-2">Your payment is secured and encrypted</p>
        </div>
      </div>
    </div>
  );
};

export default MpesaPaymentModal;
