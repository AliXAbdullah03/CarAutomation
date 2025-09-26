from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from typing import List, Optional
from app.core.database import get_database
from app.models.service import ServiceType, ServiceSession, VehicleInspection, ServiceQueue, Notification
from app.models.automation import Mechanic, MechanicCreate, MechanicUpdate
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from datetime import datetime
import json

router = APIRouter()

# Service Types Management
@router.get("/service-types", response_model=List[ServiceType])
async def get_service_types(
    skip: int = 0,
    limit: int = 100,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get all service types"""
    cursor = db.service_types.find({"is_active": True}).skip(skip).limit(limit)
    service_types = await cursor.to_list(length=limit)
    return service_types

@router.post("/service-types", response_model=ServiceType, status_code=status.HTTP_201_CREATED)
async def create_service_type(
    service_type: ServiceType,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Create a new service type"""
    service_dict = service_type.dict()
    service_dict["created_at"] = datetime.utcnow()
    
    result = await db.service_types.insert_one(service_dict)
    created_service = await db.service_types.find_one({"_id": result.inserted_id})
    return created_service

# Service Sessions Management
@router.post("/service-sessions", response_model=ServiceSession, status_code=status.HTTP_201_CREATED)
async def create_service_session(
    service_data: dict,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Create a new service session"""
    vehicle_id = service_data.get("vehicle_id")
    service_name = service_data.get("service_name")
    selected_by = service_data.get("selected_by")
    mechanic_id = service_data.get("mechanic_id")
    
    if not vehicle_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="vehicle_id is required"
        )
    
    if not service_name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="service_name is required"
        )
    
    if not selected_by:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="selected_by is required"
        )
    
    if not ObjectId.is_valid(vehicle_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid vehicle ID format"
        )
    
    # Get vehicle and customer info
    vehicle = await db.vehicles.find_one({"_id": ObjectId(vehicle_id)})
    if not vehicle:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vehicle not found"
        )
    
    # Create service session
    session_data = {
        "vehicle_id": ObjectId(vehicle_id),
        "customer_id": vehicle["customer_id"],
        "service_name": service_name,
        "selected_by": selected_by,
        "mechanic_id": ObjectId(mechanic_id) if mechanic_id and ObjectId.is_valid(mechanic_id) else None,
        "status": "pending",
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    result = await db.service_sessions.insert_one(session_data)
    created_session = await db.service_sessions.find_one({"_id": result.inserted_id})
    
    # Add to service queue
    queue_count = await db.service_queue.count_documents({})
    queue_data = {
        "service_session_id": result.inserted_id,
        "vehicle_id": ObjectId(vehicle_id),
        "customer_id": vehicle["customer_id"],
        "position": queue_count + 1,
        "status": "waiting",
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    await db.service_queue.insert_one(queue_data)
    
    return created_session

@router.get("/service-sessions", response_model=List[ServiceSession])
async def get_service_sessions(
    skip: int = 0,
    limit: int = 100,
    status_filter: Optional[str] = None,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get all service sessions"""
    query = {}
    if status_filter:
        query["status"] = status_filter
    
    cursor = db.service_sessions.find(query).skip(skip).limit(limit)
    sessions = await cursor.to_list(length=limit)
    return sessions

@router.put("/service-sessions/{session_id}/start", response_model=ServiceSession)
async def start_service(
    session_id: str,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Start a service session"""
    if not ObjectId.is_valid(session_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid session ID format"
        )
    
    update_data = {
        "status": "in_progress",
        "started_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    result = await db.service_sessions.update_one(
        {"_id": ObjectId(session_id)},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Service session not found"
        )
    
    # Update queue status
    await db.service_queue.update_one(
        {"service_session_id": ObjectId(session_id)},
        {"$set": {"status": "in_service", "updated_at": datetime.utcnow()}}
    )
    
    updated_session = await db.service_sessions.find_one({"_id": ObjectId(session_id)})
    return updated_session

@router.put("/service-sessions/{session_id}/complete", response_model=ServiceSession)
async def complete_service(
    session_id: str,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Complete a service session"""
    if not ObjectId.is_valid(session_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid session ID format"
        )
    
    update_data = {
        "status": "completed",
        "completed_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    result = await db.service_sessions.update_one(
        {"_id": ObjectId(session_id)},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Service session not found"
        )
    
    # Update queue status
    await db.service_queue.update_one(
        {"service_session_id": ObjectId(session_id)},
        {"$set": {"status": "completed", "updated_at": datetime.utcnow()}}
    )
    
    updated_session = await db.service_sessions.find_one({"_id": ObjectId(session_id)})
    return updated_session

@router.put("/service-sessions/{session_id}/cancel", response_model=ServiceSession)
async def cancel_service(
    session_id: str,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Cancel a service session"""
    if not ObjectId.is_valid(session_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid session ID format"
        )
    
    update_data = {
        "status": "cancelled",
        "updated_at": datetime.utcnow()
    }
    
    result = await db.service_sessions.update_one(
        {"_id": ObjectId(session_id)},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Service session not found"
        )
    
    # Update queue status
    await db.service_queue.update_one(
        {"service_session_id": ObjectId(session_id)},
        {"$set": {"status": "cancelled", "updated_at": datetime.utcnow()}}
    )
    
    updated_session = await db.service_sessions.find_one({"_id": ObjectId(session_id)})
    return updated_session

@router.delete("/service-sessions/{session_id}")
async def delete_service_session(
    session_id: str,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Delete a service session"""
    if not ObjectId.is_valid(session_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid session ID format"
        )
    
    # Check if service session exists
    session = await db.service_sessions.find_one({"_id": ObjectId(session_id)})
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Service session not found"
        )
    
    # Delete the service session
    result = await db.service_sessions.delete_one({"_id": ObjectId(session_id)})
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Service session not found"
        )
    
    # Also delete from service queue if it exists
    await db.service_queue.delete_one({"service_session_id": ObjectId(session_id)})
    
    return {"message": "Service session deleted successfully"}

# Vehicle Inspection Management
@router.post("/inspections", response_model=VehicleInspection, status_code=status.HTTP_201_CREATED)
async def create_inspection(
    service_session_id: str,
    vehicle_id: str,
    images: List[str],
    mechanic_notes: Optional[str] = None,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Create a vehicle inspection"""
    if not ObjectId.is_valid(service_session_id) or not ObjectId.is_valid(vehicle_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid ID format"
        )
    
    inspection_data = {
        "service_session_id": ObjectId(service_session_id),
        "vehicle_id": ObjectId(vehicle_id),
        "images": images,
        "mechanic_notes": mechanic_notes,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    result = await db.inspections.insert_one(inspection_data)
    created_inspection = await db.inspections.find_one({"_id": result.inserted_id})
    return created_inspection

@router.put("/inspections/{inspection_id}/ai-analysis", response_model=VehicleInspection)
async def update_ai_analysis(
    inspection_id: str,
    ai_analysis: dict,
    condition_report: str,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Update inspection with AI analysis results"""
    if not ObjectId.is_valid(inspection_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid inspection ID format"
        )
    
    update_data = {
        "ai_analysis": ai_analysis,
        "condition_report": condition_report,
        "updated_at": datetime.utcnow()
    }
    
    result = await db.inspections.update_one(
        {"_id": ObjectId(inspection_id)},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Inspection not found"
        )
    
    updated_inspection = await db.inspections.find_one({"_id": ObjectId(inspection_id)})
    return updated_inspection

# Service Queue Management
@router.get("/service-queue", response_model=List[ServiceQueue])
async def get_service_queue(
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get current service queue"""
    cursor = db.service_queue.find({"status": {"$in": ["waiting", "in_service"]}}).sort("position", 1)
    queue = await cursor.to_list(length=None)
    return queue

# Mechanic Management
@router.get("/mechanics", response_model=List[Mechanic])
async def get_mechanics(
    skip: int = 0,
    limit: int = 100,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get all mechanics"""
    cursor = db.mechanics.find({"is_active": True}).skip(skip).limit(limit)
    mechanics = await cursor.to_list(length=limit)
    return mechanics

@router.post("/mechanics", response_model=Mechanic, status_code=status.HTTP_201_CREATED)
async def create_mechanic(
    mechanic: MechanicCreate,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Create a new mechanic"""
    mechanic_dict = mechanic.dict()
    mechanic_dict["is_active"] = True
    mechanic_dict["created_at"] = datetime.utcnow()
    mechanic_dict["updated_at"] = datetime.utcnow()
    
    result = await db.mechanics.insert_one(mechanic_dict)
    created_mechanic = await db.mechanics.find_one({"_id": result.inserted_id})
    return created_mechanic
