#!/usr/bin/env python3

import asyncio
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings
from datetime import datetime

async def test_mongodb_connection():
    """Test MongoDB connection and create a test vehicle"""
    try:
        print("Testing MongoDB connection...")
        print(f"MongoDB URL: {settings.MONGODB_URL}")
        print(f"Database Name: {settings.DATABASE_NAME}")
        
        # Create client
        client = AsyncIOMotorClient(settings.MONGODB_URL)
        database = client[settings.DATABASE_NAME]
        
        # Test connection
        await client.admin.command('ping')
        print("✅ MongoDB connection successful!")
        
        # Test creating a customer
        customer_data = {
            "name": "Test Customer",
            "phone": "123-456-7890",
            "email": "test@example.com",
            "address": "123 Test St",
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        
        customer_result = await database.customers.insert_one(customer_data)
        customer_id = customer_result.inserted_id
        print(f"✅ Customer created with ID: {customer_id}")
        
        # Test creating a vehicle
        vehicle_data = {
            "plate_number": "TEST-001",
            "make": "Toyota",
            "model": "Camry",
            "year": 2020,
            "color": "Blue",
            "vin": "12345678901234567",
            "customer_id": customer_id,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        
        vehicle_result = await database.vehicles.insert_one(vehicle_data)
        print(f"✅ Vehicle created with ID: {vehicle_result.inserted_id}")
        
        # Test retrieving the vehicle
        vehicle = await database.vehicles.find_one({"_id": vehicle_result.inserted_id})
        print(f"✅ Vehicle retrieved: {vehicle['plate_number']} - {vehicle['make']} {vehicle['model']}")
        
        # Clean up test data
        await database.vehicles.delete_one({"_id": vehicle_result.inserted_id})
        await database.customers.delete_one({"_id": customer_id})
        print("✅ Test data cleaned up")
        
        client.close()
        print("✅ All tests passed!")
        
    except Exception as e:
        print(f"❌ Error: {e}")
        print(f"Error type: {type(e).__name__}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test_mongodb_connection())
