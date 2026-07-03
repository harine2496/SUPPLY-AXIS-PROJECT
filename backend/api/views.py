from rest_framework import viewsets, status, generics
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny, BasePermission, SAFE_METHODS, IsAdminUser
from rest_framework.authtoken.models import Token
from rest_framework.authtoken.views import ObtainAuthToken
from django.contrib.auth.models import User
from django.db.models import Sum, F

class IsAdminOrReadOnly(BasePermission):
    """
    Allow safe methods for any authenticated user.
    Restrict editing/deleting/creation to staff (admin) users.
    """
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return request.user and request.user.is_authenticated
        return request.user and request.user.is_authenticated and request.user.is_staff

from .models import Warehouse, Product, Supplier, ActivityLog, ContactMessage
from .serializers import (
    UserSerializer, RegisterSerializer, WarehouseSerializer, 
    ProductSerializer, SupplierSerializer, ActivityLogSerializer, 
    ContactMessageSerializer
)

# HELPER: Log activity to database
def log_activity(activity_type, message, user_obj):
    username = 'System'
    if user_obj and not user_obj.is_anonymous:
        full_name = user_obj.get_full_name()
        username = full_name if full_name else user_obj.username
    ActivityLog.objects.create(type=activity_type, message=message, user=username)


# AUTH: Register Endpoint
class RegisterView(generics.GenericAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        token, created = Token.objects.get_or_create(user=user)
        
        # Log signup activity
        log_activity('signup', f"New account registered for {user.get_full_name() or user.username}", user)

        return Response({
            "user": UserSerializer(user, context=self.get_serializer_context()).data,
            "token": token.key
        }, status=status.HTTP_201_CREATED)


# AUTH: Login Endpoint
class LoginView(ObtainAuthToken):
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        token, created = Token.objects.get_or_create(user=user)
        
        # Log login activity
        log_activity('login', f"{user.get_full_name() or user.username} logged in successfully", user)

        return Response({
            "user": UserSerializer(user).data,
            "token": token.key
        })


# AUTH: Logout Endpoint
class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        try:
            request.user.auth_token.delete()
            log_activity('logout', f"{request.user.get_full_name() or request.user.username} logged out", request.user)
            return Response({"detail": "Successfully logged out."}, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)


class WarehouseViewSet(viewsets.ModelViewSet):
    queryset = Warehouse.objects.all()
    serializer_class = WarehouseSerializer
    permission_classes = [IsAdminOrReadOnly]

    def perform_create(self, serializer):
        wh = serializer.save()
        log_activity('warehouse_update', f"Initialized new warehouse hub: {wh.name}", self.request.user)

    def perform_update(self, serializer):
        wh = serializer.save()
        log_activity('warehouse_update', f"Updated warehouse settings for hub: {wh.name}", self.request.user)

    def perform_destroy(self, instance):
        # Prevention check: Can't delete warehouse with active products mapped
        if instance.products.exists():
            raise serializers.ValidationError("Cannot delete warehouse. Products are currently mapped to it.")
        
        name = instance.name
        instance.delete()
        log_activity('logout', f"Deleted warehouse hub: {name}", self.request.user)


# CRUD: Products ViewSet
class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    permission_classes = [IsAdminOrReadOnly]

    def perform_create(self, serializer):
        prod = serializer.save()
        log_activity('product_add', f"Created product SKU: {prod.sku} ({prod.name})", self.request.user)

    def perform_update(self, serializer):
        # Fetch original stock
        original_prod = Product.objects.get(pk=serializer.instance.pk)
        original_stock = original_prod.stock
        
        prod = serializer.save()
        
        if original_stock != prod.stock:
            log_activity('stock_update', f"Updated stock for SKU: {prod.sku} from {original_stock} to {prod.stock}", self.request.user)
        else:
            log_activity('stock_update', f"Updated configuration settings for SKU: {prod.sku}", self.request.user)

    def perform_destroy(self, instance):
        sku = instance.sku
        name = instance.name
        instance.delete()
        log_activity('logout', f"Deleted product SKU: {sku} ({name}) from database", self.request.user)


# CRUD: Suppliers ViewSet
class SupplierViewSet(viewsets.ModelViewSet):
    queryset = Supplier.objects.all()
    serializer_class = SupplierSerializer
    permission_classes = [IsAdminOrReadOnly]

    def perform_create(self, serializer):
        sup = serializer.save()
        log_activity('supplier_add', f"Registered new supplier partnership: {sup.name}", self.request.user)

    def perform_update(self, serializer):
        sup = serializer.save()
        log_activity('supplier_add', f"Modified parameters for partner: {sup.name}", self.request.user)

    def perform_destroy(self, instance):
        name = instance.name
        instance.delete()
        log_activity('logout', f"Terminated supplier partnership: {name}", self.request.user)


# CRUD: ActivityLog ViewSet
class ActivityLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = ActivityLog.objects.all().order_by('-created_at')
    serializer_class = ActivityLogSerializer
    permission_classes = [IsAuthenticated]


# CRUD: ContactMessage ViewSet
class ContactMessageViewSet(viewsets.ModelViewSet):
    queryset = ContactMessage.objects.all().order_by('-date')
    serializer_class = ContactMessageSerializer

    def get_permissions(self):
        if self.action == 'create':
            return [AllowAny()]
        return [IsAuthenticated(), IsAdminUser()]

    def perform_create(self, serializer):
        msg = serializer.save()
        # Contact query comes from public site (no logged-in user context in request)
        ActivityLog.objects.create(
            type='supplier_add', # generic icon helper
            message=f"Received contact query from {msg.name} ({msg.company or 'Individual'})",
            user=msg.name
        )


# API: Dashboard Metrics Endpoint
class DashboardMetricsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, *args, **kwargs):
        products = Product.objects.all()
        warehouses = Warehouse.objects.all()
        activities = ActivityLog.objects.all().order_by('-created_at')[:5]

        # SKU count
        sku_count = products.count()

        # Shortages
        shortage_count = 0
        low_stock_products = []
        for p in products:
            if p.stock <= p.reorder_point:
                shortage_count += 1
                low_stock_products.append(ProductSerializer(p).data)

        # Total valuation
        total_value = sum(p.stock * p.price for p in products)

        # Warehouse count
        warehouse_count = warehouses.count()

        # Category chart grouped valuation
        category_chart = {}
        for p in products:
            if p.category not in category_chart:
                category_chart[p.category] = 0.0
            category_chart[p.category] += p.stock * p.price

        return Response({
            "metrics": {
                "sku_count": sku_count,
                "shortage_count": shortage_count,
                "total_value": total_value,
                "warehouse_count": warehouse_count
            },
            "activities": ActivityLogSerializer(activities, many=True).data,
            "low_stock_products": low_stock_products,
            "category_chart": category_chart
        })
