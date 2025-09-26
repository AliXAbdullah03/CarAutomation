from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
from app.core.database import get_database
from app.models.vehicle import Vehicle, VehicleCreate, VehicleUpdate, Customer
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from datetime import datetime

router = APIRouter()

@router.get("/vehicles", response_model=List[Vehicle])
async def get_vehicles(
    skip: int = 0,
    limit: int = 100,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get all vehicles"""
    cursor = db.vehicles.find().skip(skip).limit(limit)
    vehicles = await cursor.to_list(length=limit)
    return vehicles

@router.get("/vehicles/{vehicle_id}", response_model=Vehicle)
async def get_vehicle(
    vehicle_id: str,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get a specific vehicle"""
    if not ObjectId.is_valid(vehicle_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid vehicle ID format"
        )
    
    vehicle = await db.vehicles.find_one({"_id": ObjectId(vehicle_id)})
    if not vehicle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vehicle not found"
        )
    return vehicle

@router.get("/vehicles/plate/{plate_number}", response_model=Vehicle)
async def get_vehicle_by_plate(
    plate_number: str,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get vehicle by plate number"""
    vehicle = await db.vehicles.find_one({"plate_number": plate_number.upper()})
    if not vehicle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vehicle not found"
        )
    return vehicle

@router.post("/vehicles", response_model=Vehicle, status_code=status.HTTP_201_CREATED)
async def create_vehicle(
    vehicle_data: VehicleCreate,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Create a new vehicle and customer profile"""
    
    # Check if vehicle already exists
    existing_vehicle = await db.vehicles.find_one({
        "plate_number": vehicle_data.plate_number.upper()
    })
    if existing_vehicle:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Vehicle with this plate number already exists"
        )
    
    # Create customer
    customer_data = {
        "name": vehicle_data.customer_name,
        "phone": vehicle_data.customer_phone,
        "email": vehicle_data.customer_email,
        "address": vehicle_data.customer_address,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    customer_result = await db.customers.insert_one(customer_data)
    customer_id = customer_result.inserted_id
    
    # Create vehicle
    vehicle_dict = {
        "plate_number": vehicle_data.plate_number.upper(),
        "make": vehicle_data.make,
        "model": vehicle_data.model,
        "year": vehicle_data.year,
        "color": vehicle_data.color,
        "vin": vehicle_data.vin,
        "customer_id": customer_id,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    vehicle_result = await db.vehicles.insert_one(vehicle_dict)
    created_vehicle = await db.vehicles.find_one({"_id": vehicle_result.inserted_id})
    return created_vehicle

@router.put("/vehicles/{vehicle_id}", response_model=Vehicle)
async def update_vehicle(
    vehicle_id: str,
    vehicle_update: VehicleUpdate,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Update a vehicle"""
    if not ObjectId.is_valid(vehicle_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid vehicle ID format"
        )
    
    update_data = {k: v for k, v in vehicle_update.dict().items() if v is not None}
    if update_data:
        update_data["updated_at"] = datetime.utcnow()
        
        result = await db.vehicles.update_one(
            {"_id": ObjectId(vehicle_id)},
            {"$set": update_data}
        )
        
        if result.matched_count == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Vehicle not found"
            )
    
    updated_vehicle = await db.vehicles.find_one({"_id": ObjectId(vehicle_id)})
    return updated_vehicle

@router.delete("/vehicles/{vehicle_id}")
async def delete_vehicle(
    vehicle_id: str,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Delete a vehicle and its associated customer"""
    if not ObjectId.is_valid(vehicle_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid vehicle ID format"
        )
    
    # First, get the vehicle to find the customer_id
    vehicle = await db.vehicles.find_one({"_id": ObjectId(vehicle_id)})
    if not vehicle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vehicle not found"
        )
    
    # Delete the vehicle
    vehicle_result = await db.vehicles.delete_one({"_id": ObjectId(vehicle_id)})
    if vehicle_result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vehicle not found"
        )
    
    # Check if customer has other vehicles
    other_vehicles = await db.vehicles.count_documents({"customer_id": vehicle["customer_id"]})
    
    # If no other vehicles, delete the customer as well
    if other_vehicles == 0:
        await db.customers.delete_one({"_id": vehicle["customer_id"]})
    
    return {"message": "Vehicle deleted successfully"}

@router.get("/customers", response_model=List[Customer])
async def get_customers(
    skip: int = 0,
    limit: int = 100,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get all customers"""
    cursor = db.customers.find().skip(skip).limit(limit)
    customers = await cursor.to_list(length=limit)
    return customers

@router.get("/customers/{customer_id}", response_model=Customer)
async def get_customer(
    customer_id: str,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get a specific customer"""
    if not ObjectId.is_valid(customer_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid customer ID format"
        )
    
    customer = await db.customers.find_one({"_id": ObjectId(customer_id)})
    if not customer:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Customer not found"
        )
    return customer
