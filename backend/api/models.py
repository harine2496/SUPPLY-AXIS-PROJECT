from django.db import models
from django.contrib.auth.models import User

# Warehouses Model
class Warehouse(models.Model):
    STATUS_CHOICES = (
        ('Active', 'Active'),
        ('Inactive', 'Inactive'),
    )
    name = models.CharField(max_length=100, unique=True)
    location = models.CharField(max_length=200)
    manager = models.CharField(max_length=100)
    capacity = models.IntegerField(default=5000)
    occupancy = models.IntegerField(default=30)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Active')

    def __str__(self):
        return self.name

# Products Model
class Product(models.Model):
    name = models.CharField(max_length=200)
    sku = models.CharField(max_length=100, unique=True)
    category = models.CharField(max_length=100)
    warehouse = models.ForeignKey(Warehouse, on_delete=models.CASCADE, related_name='products')
    stock = models.IntegerField(default=0)
    price = models.FloatField(default=0.0)
    reorder_point = models.IntegerField(default=10)

    def __str__(self):
        return f"{self.sku} - {self.name}"

# Suppliers Model
class Supplier(models.Model):
    STATUS_CHOICES = (
        ('Active', 'Active'),
        ('Inactive', 'Inactive'),
    )
    name = models.CharField(max_length=150, unique=True)
    contact = models.CharField(max_length=100)
    email = models.EmailField()
    phone = models.CharField(max_length=50)
    category = models.CharField(max_length=100)
    rating = models.FloatField(default=5.0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Active')

    def __str__(self):
        return self.name

# Activity Logs Model
class ActivityLog(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    type = models.CharField(max_length=50)
    message = models.TextField()
    user = models.CharField(max_length=100, default='System')

    def __str__(self):
        return f"{self.type} - {self.message[:30]}"

# Contact Queries Model
class ContactMessage(models.Model):
    name = models.CharField(max_length=100)
    email = models.EmailField()
    company = models.CharField(max_length=150, blank=True, default='N/A')
    service = models.CharField(max_length=100)
    message = models.TextField()
    date = models.DateField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.service}"
