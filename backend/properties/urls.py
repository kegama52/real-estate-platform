from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (LocationViewSet, PropertyCategoryViewSet,
                    PropertyInquiryViewSet, PropertyViewSet)

router = DefaultRouter()
router.register(r'locations', LocationViewSet, basename='locations')
router.register(r'categories', PropertyCategoryViewSet, basename='categories')
router.register(r'inquiries', PropertyInquiryViewSet, basename='inquiries')
router.register(r'', PropertyViewSet, basename='properties')

urlpatterns = [
    path('', include(router.urls)),
]

