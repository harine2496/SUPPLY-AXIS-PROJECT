import os
from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from api.models import Warehouse, Product, Supplier, ActivityLog, ContactMessage

class Command(BaseCommand):
    help = 'Seeds the database with default SupplyAxis inventory, warehouses, suppliers, activities, and users'

    def handle(self, *args, **options):
        self.stdout.write('Seeding data...')

        # 1. Seed User
        if not User.objects.filter(username='admin').exists():
            admin_user = User.objects.create_superuser(
                username='admin',
                password='1234',
                email='admin@supplyaxis.com',
                first_name='System',
                last_name='Administrator'
            )
            self.stdout.write(self.style.SUCCESS('Successfully seeded admin user (username: admin, password: 1234)'))
        else:
            admin_user = User.objects.get(username='admin')
            self.stdout.write('Admin user already exists')

        # 2. Seed Warehouses
        DEFAULT_WAREHOUSES = [
            { "name": "Coimbatore Hub", "location": "Coimbatore, Tamil Nadu", "manager": "Rajesh Kumar", "capacity": 5000, "occupancy": 35, "status": "Active" },
            { "name": "Chennai Hub", "location": "Chennai, Tamil Nadu", "manager": "Priya Sharma", "capacity": 10000, "occupancy": 70, "status": "Active" },
            { "name": "Bangalore Depot", "location": "Bangalore, Karnataka", "manager": "Amit Patel", "capacity": 4000, "occupancy": 85, "status": "Active" }
        ]

        wh_map = {}
        for wh in DEFAULT_WAREHOUSES:
            obj, created = Warehouse.objects.get_or_create(
                name=wh['name'],
                defaults={
                    'location': wh['location'],
                    'manager': wh['manager'],
                    'capacity': wh['capacity'],
                    'occupancy': wh['occupancy'],
                    'status': wh['status']
                }
            )
            wh_map[wh['name']] = obj
            if created:
                self.stdout.write(f"Seeded warehouse: {wh['name']}")

        # 3. Seed Products
        DEFAULT_PRODUCTS = [
            { "name": "Heavy Duty Steel Sheets", "sku": "ST-SHEET-01", "category": "Raw Materials", "warehouse": "Chennai Hub", "stock": 80, "price": 120.00, "reorderPoint": 25 },
            { "name": "Insulated Copper Wires", "sku": "COP-WIRE-08", "category": "Raw Materials", "warehouse": "Bangalore Depot", "stock": 8, "price": 45.50, "reorderPoint": 20 },
            { "name": "Double-Walled Cardboard Boxes", "sku": "BOX-DW-12", "category": "Packaging", "warehouse": "Coimbatore Hub", "stock": 1200, "price": 0.75, "reorderPoint": 200 },
            { "name": "Premium Shipping Labels", "sku": "LBL-SHIP-02", "category": "Packaging", "warehouse": "Coimbatore Hub", "stock": 50, "price": 0.12, "reorderPoint": 100 },
            { "name": "Industrial AC Motors", "sku": "MOT-AC-5HP", "category": "Electronics", "warehouse": "Bangalore Depot", "stock": 14, "price": 650.00, "reorderPoint": 5 },
            { "name": "Microcontroller Chips (v3)", "sku": "CHP-MCU-V3", "category": "Electronics", "warehouse": "Chennai Hub", "stock": 350, "price": 8.90, "reorderPoint": 50 }
        ]

        for p in DEFAULT_PRODUCTS:
            wh_obj = wh_map.get(p['warehouse'])
            if not wh_obj:
                continue
            
            obj, created = Product.objects.get_or_create(
                sku=p['sku'],
                defaults={
                    'name': p['name'],
                    'category': p['category'],
                    'warehouse': wh_obj,
                    'stock': p['stock'],
                    'price': p['price'],
                    'reorder_point': p['reorderPoint']
                }
            )
            if created:
                self.stdout.write(f"Seeded product: {p['name']} ({p['sku']})")

        # 4. Seed Suppliers
        DEFAULT_SUPPLIERS = [
            { "name": "Apex Materials Co.", "contact": "Rajesh Patel", "email": "patel@apexmaterials.com", "phone": "+91 98765 00112", "category": "Raw Materials", "rating": 4.8, "status": "Active" },
            { "name": "Global Logistics Inc.", "contact": "Sarah Connor", "email": "logistics@globallog.com", "phone": "+91 98765 00223", "category": "Logistics", "rating": 4.5, "status": "Active" },
            { "name": "VoltComponents Ltd.", "contact": "Ken Tanaka", "email": "sales@voltcomponents.jp", "phone": "+81 3 1234 5678", "category": "Electronics", "rating": 4.9, "status": "Active" },
            { "name": "EcoPack Supplies", "contact": "David Miller", "email": "miller@ecopack.co.uk", "phone": "+44 20 7946 0958", "category": "Packaging", "rating": 4.2, "status": "Inactive" }
        ]

        for s in DEFAULT_SUPPLIERS:
            obj, created = Supplier.objects.get_or_create(
                name=s['name'],
                defaults={
                    'contact': s['contact'],
                    'email': s['email'],
                    'phone': s['phone'],
                    'category': s['category'],
                    'rating': s['rating'],
                    'status': s['status']
                }
            )
            if created:
                self.stdout.write(f"Seeded supplier: {s['name']}")

        # 5. Seed Activities
        DEFAULT_ACTIVITIES = [
            { "type": "stock_update", "message": "Stock level updated for Premium Shipping Labels", "user": "System Administrator" },
            { "type": "supplier_add", "message": "Added new supplier Apex Materials Co.", "user": "System Administrator" },
            { "type": "warehouse_update", "message": "Coimbatore Hub capacity updated to 35%", "user": "System Administrator" },
            { "type": "product_add", "message": "Imported 6 new product SKUs to inventory", "user": "System Administrator" }
        ]

        # Populate if empty
        if ActivityLog.objects.count() == 0:
            for act in DEFAULT_ACTIVITIES:
                ActivityLog.objects.create(
                    type=act['type'],
                    message=act['message'],
                    user=act['user']
                )
            self.stdout.write('Seeded default activity logs')

        # 6. Seed Contact Message
        if ContactMessage.objects.count() == 0:
            ContactMessage.objects.create(
                name="Vikram Sen",
                email="vikram@industry.com",
                company="Sen Industries",
                service="Inventory Management",
                message="Interested in warehouse automation integrations."
            )
            self.stdout.write('Seeded default contact messages')

        self.stdout.write(self.style.SUCCESS('Successfully seeded database with SupplyAxis data'))
