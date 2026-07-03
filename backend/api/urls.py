from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    RegisterView, LoginView, LogoutView, WarehouseViewSet, 
    ProductViewSet, SupplierViewSet, ActivityLogViewSet, 
    ContactMessageViewSet, DashboardMetricsView
)

router = DefaultRouter()
router.register('warehouses', WarehouseViewSet, basename='warehouse')
router.register('products', ProductViewSet, basename='product')
router.register('suppliers', SupplierViewSet, basename='supplier')
router.register('activities', ActivityLogViewSet, basename='activity')
router.register('contacts', ContactMessageViewSet, basename='contact')

urlpatterns = [
    # Authentication endpoints
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/login/', LoginView.as_view(), name='login'),
    path('auth/logout/', LogoutView.as_view(), name='logout'),
    
    # Custom dashboard stats endpoint
    path('dashboard/metrics/', DashboardMetricsView.as_view(), name='dashboard-metrics'),
    
    # Include all default CRUD routers
    path('', include(router.urls)),
]
