from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Warehouse, Product, Supplier, ActivityLog, ContactMessage

# User Serializer
class UserSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    is_staff = serializers.BooleanField(read_only=True)

    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'name', 'is_staff')

    def get_name(self, obj):
        full_name = obj.get_full_name()
        return full_name if full_name else obj.username

# Register Serializer
class RegisterSerializer(serializers.ModelSerializer):
    name = serializers.CharField(write_only=True)
    password = serializers.CharField(write_only=True, min_length=6)
    is_staff = serializers.BooleanField(write_only=True, default=False)

    class Meta:
        model = User
        fields = ('username', 'email', 'password', 'name', 'is_staff')

    def create(self, validated_data):
        name = validated_data.pop('name')
        password = validated_data.pop('password')
        is_staff = validated_data.pop('is_staff', False)
        
        # Split name into first and last
        name_parts = name.split(' ', 1)
        first_name = name_parts[0]
        last_name = name_parts[1] if len(name_parts) > 1 else ''

        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=password,
            first_name=first_name,
            last_name=last_name,
            is_staff=is_staff
        )
        return user

# Warehouse Serializer
class WarehouseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Warehouse
        fields = '__all__'

# Product Serializer (uses SlugRelatedField for warehouse name conversion)
class ProductSerializer(serializers.ModelSerializer):
    warehouse = serializers.SlugRelatedField(
        slug_field='name',
        queryset=Warehouse.objects.all()
    )

    class Meta:
        model = Product
        fields = '__all__'

# Supplier Serializer
class SupplierSerializer(serializers.ModelSerializer):
    class Meta:
        model = Supplier
        fields = '__all__'

# Activity Log Serializer
class ActivityLogSerializer(serializers.ModelSerializer):
    time_display = serializers.SerializerMethodField()

    class Meta:
        model = ActivityLog
        fields = ('id', 'time_display', 'type', 'message', 'user')

    def get_time_display(self, obj):
        # Return simplified time indicator
        from django.utils import timezone
        now = timezone.now()
        diff = now - obj.created_at

        if diff.days == 0:
            if diff.seconds < 60:
                return 'Just now'
            elif diff.seconds < 3600:
                minutes = diff.seconds // 60
                return f"{minutes} min ago" if minutes == 1 else f"{minutes} mins ago"
            else:
                hours = diff.seconds // 3600
                return f"{hours} hour ago" if hours == 1 else f"{hours} hours ago"
        elif diff.days == 1:
            return '1 day ago'
        else:
            return f"{diff.days} days ago"

# Contact Message Serializer
class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = '__all__'
