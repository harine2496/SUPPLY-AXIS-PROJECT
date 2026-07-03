from django.contrib import admin
from .models import Warehouse, Product, Supplier, ActivityLog, ContactMessage

@admin.register(Warehouse)
class WarehouseAdmin(admin.ModelAdmin):
    list_display = ('name', 'location', 'manager', 'capacity', 'occupancy', 'status')
    search_fields = ('name', 'location', 'manager')
    list_filter = ('status',)

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('sku', 'name', 'category', 'warehouse', 'stock', 'price', 'reorder_point')
    search_fields = ('sku', 'name', 'category')
    list_filter = ('category', 'warehouse')

@admin.register(Supplier)
class SupplierAdmin(admin.ModelAdmin):
    list_display = ('name', 'contact', 'email', 'phone', 'category', 'rating', 'status')
    search_fields = ('name', 'contact', 'email')
    list_filter = ('status', 'category')

@admin.register(ActivityLog)
class ActivityLogAdmin(admin.ModelAdmin):
    list_display = ('created_at', 'type', 'message', 'user')
    search_fields = ('type', 'message', 'user')
    list_filter = ('type', 'user')

@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'company', 'service', 'date')
    search_fields = ('name', 'email', 'company', 'service', 'message')
    list_filter = ('service', 'date')
