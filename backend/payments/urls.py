from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .callbacks import mpesa_callback_handler
from .views import MpesaPaymentViewSet, php_webhook_handler

router = DefaultRouter()
router.register(r'mpesa', MpesaPaymentViewSet, basename='mpesa-payments')

urlpatterns = [
    path('', include(router.urls)),
    path('mpesa/callback/', mpesa_callback_handler, name='mpesa_callback'),
    path('mpesa/webhook/', php_webhook_handler, name='php_webhook'),
]
