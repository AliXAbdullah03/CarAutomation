from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
from app.core.database import get_database
from app.models.automation import Mechanic, MechanicCreate, MechanicUpdate
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from datetime import datetime

router = APIRouter()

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

@router.get("/mechanics/{mechanic_id}", response_model=Mechanic)
async def get_mechanic(
    mechanic_id: str,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Get a specific mechanic"""
    if not ObjectId.is_valid(mechanic_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid mechanic ID format"
        )
    
    mechanic = await db.mechanics.find_one({"_id": ObjectId(mechanic_id)})
    if not mechanic:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Mechanic not found"
        )
    return mechanic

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

@router.put("/mechanics/{mechanic_id}", response_model=Mechanic)
async def update_mechanic(
    mechanic_id: str,
    mechanic_update: MechanicUpdate,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Update a mechanic"""
    if not ObjectId.is_valid(mechanic_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid mechanic ID format"
        )
    
    update_data = {k: v for k, v in mechanic_update.dict().items() if v is not None}
    update_data["updated_at"] = datetime.utcnow()
    
    result = await db.mechanics.update_one(
        {"_id": ObjectId(mechanic_id)},
        {"$set": update_data}
    )
    
    if result.matched_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Mechanic not found"
        )
    
    updated_mechanic = await db.mechanics.find_one({"_id": ObjectId(mechanic_id)})
    return updated_mechanic

@router.delete("/mechanics/{mechanic_id}")
async def delete_mechanic(
    mechanic_id: str,
    db: AsyncIOMotorDatabase = Depends(get_database)
):
    """Delete a mechanic"""
    if not ObjectId.is_valid(mechanic_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid mechanic ID format"
        )
    
    result = await db.mechanics.delete_one({"_id": ObjectId(mechanic_id)})
    
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Mechanic not found"
        )
    
    return {"message": "Mechanic deleted successfully"}
