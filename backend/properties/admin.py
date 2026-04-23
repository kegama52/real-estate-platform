from django.contrib import admin

from .models import (Location, Property, PropertyCategory, PropertyFeature,
                     PropertyImage, PropertyInquiry)


@admin.register(Location)
class LocationAdmin(admin.ModelAdmin):
    list_display = ('name', 'location_type', 'parent', 'code')
    list_filter = ('location_type',)
    search_fields = ('name', 'code')
    raw_id_fields = ('parent',)


@admin.register(PropertyCategory)
class PropertyCategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug')
    search_fields = ('name', 'slug')
    prepopulated_fields = {'slug': ('name',)}


class PropertyImageInline(admin.TabularInline):
    model = PropertyImage
    extra = 1


class PropertyFeatureInline(admin.TabularInline):
    model = PropertyFeature
    extra = 1


class PropertyInquiryInline(admin.TabularInline):
    model = PropertyInquiry
    extra = 0
    readonly_fields = ('created_at', 'updated_at')
    fields = ('visitor_name', 'visitor_email', 'status', 'created_at')


@admin.register(Property)
class PropertyAdmin(admin.ModelAdmin):
    list_display = ('title', 'price', 'status', 'county', 'agent', 'is_featured', 'is_promoted', 'views_count', 'created_at')
    list_filter = ('status', 'category', 'county', 'is_featured', 'is_promoted', 'created_at')
    search_fields = ('title', 'description', 'agent__email')
    readonly_fields = ('slug', 'views_count', 'created_at', 'updated_at')
    inlines = [PropertyImageInline, PropertyFeatureInline, PropertyInquiryInline]
    
    fieldsets = (
        ('Listing Information', {
            'fields': ('title', 'slug', 'description', 'category', 'agent')
        }),
        ('Location', {
            'fields': ('county', 'sub_county', 'area')
        }),
        ('Details', {
            'fields': ('bedrooms', 'bathrooms', 'square_feet')
        }),
        ('Pricing', {
            'fields': ('price', 'currency')
        }),
        ('Status', {
            'fields': ('status', 'is_featured', 'is_promoted', 'views_count')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    prepopulated_fields = {'slug': ('title',)}


@admin.register(PropertyImage)
class PropertyImageAdmin(admin.ModelAdmin):
    list_display = ('property', 'is_primary', 'created_at')
    list_filter = ('is_primary', 'created_at')
    search_fields = ('property__title',)
    raw_id_fields = ('property',)


@admin.register(PropertyFeature)
class PropertyFeatureAdmin(admin.ModelAdmin):
    list_display = ('property', 'feature')
    search_fields = ('property__title', 'feature')
    raw_id_fields = ('property',)


@admin.register(PropertyInquiry)
class PropertyInquiryAdmin(admin.ModelAdmin):
    list_display = ('visitor_name', 'property', 'status', 'created_at')
    list_filter = ('status', 'created_at')
    search_fields = ('visitor_name', 'visitor_email', 'property__title')
    readonly_fields = ('created_at', 'updated_at')
    raw_id_fields = ('property', 'visitor')
    
    fieldsets = (
        ('Inquiry Information', {
            'fields': ('property', 'visitor', 'status')
        }),
        ('Visitor Contact', {
            'fields': ('visitor_name', 'visitor_email', 'visitor_phone')
        }),
        ('Message', {
            'fields': ('message',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

