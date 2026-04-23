from rest_framework import serializers

from .models import (Location, Property, PropertyCategory, PropertyFeature,
                     PropertyImage, PropertyInquiry)


class LocationSerializer(serializers.ModelSerializer):
    parent_name = serializers.CharField(source='parent.name', read_only=True)
    
    class Meta:
        model = Location
        fields = ['id', 'name', 'location_type', 'parent', 'parent_name', 'code']


class PropertyCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = PropertyCategory
        fields = ['id', 'name', 'slug', 'description']


class PropertyImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = PropertyImage
        fields = ['id', 'image', 'alt_text', 'is_primary']


class PropertyFeatureSerializer(serializers.ModelSerializer):
    class Meta:
        model = PropertyFeature
        fields = ['id', 'feature']


class PropertyInquirySerializer(serializers.ModelSerializer):
    property_title = serializers.CharField(source='property.title', read_only=True)
    visitor_name_display = serializers.CharField(source='visitor_name', read_only=True)
    
    class Meta:
        model = PropertyInquiry
        fields = [
            'id', 'property', 'property_title', 'visitor', 'visitor_name',
            'visitor_email', 'visitor_phone', 'message', 'status',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'property_title']


class PropertySerializer(serializers.ModelSerializer):
    county_name = serializers.CharField(source='county.name', read_only=True)
    sub_county_name = serializers.CharField(source='sub_county.name', read_only=True)
    area_name = serializers.CharField(source='area.name', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    agent_name = serializers.CharField(source='agent.get_full_name', read_only=True)
    formatted_price = serializers.CharField(source='get_formatted_price', read_only=True)
    
    images = PropertyImageSerializer(many=True, read_only=True)
    features = PropertyFeatureSerializer(many=True, read_only=True)
    inquiries = PropertyInquirySerializer(many=True, read_only=True)
    
    class Meta:
        model = Property
        fields = [
            'id', 'slug', 'title', 'description', 'price', 'currency',
            'formatted_price', 'county', 'county_name', 'sub_county',
            'sub_county_name', 'area', 'area_name', 'category', 'category_name',
            'bedrooms', 'bathrooms', 'square_feet', 'agent', 'agent_name',
            'status', 'is_featured', 'is_promoted', 'views_count', 'images', 
            'features', 'inquiries', 'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'slug', 'views_count', 'created_at', 'updated_at',
            'formatted_price', 'county_name', 'sub_county_name', 'area_name',
            'category_name', 'agent_name', 'inquiries'
        ]

