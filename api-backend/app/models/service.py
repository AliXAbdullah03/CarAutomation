from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from bson import ObjectId
from .base import PyObjectId

class ServiceType(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    name: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = None
    price: float = Field(..., ge=0)
    duration_minutes: int = Field(..., ge=1)  # in minutes
    is_active: bool = Field(default=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}
        extra = "allow"

class ServiceSession(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    vehicle_id: PyObjectId
    customer_id: PyObjectId
    service_type_id: Optional[PyObjectId] = None
    service_name: str = Field(..., min_length=1, max_length=100)
    status: str = Field(default="pending", pattern="^(pending|in_progress|completed|cancelled)$")
    selected_by: Optional[str] = Field(None, pattern="^(customer|mechanic)$")
    mechanic_id: Optional[PyObjectId] = None
    queue_position: Optional[int] = None
    started_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}
        # Allow extra fields that might exist in the database
        extra = "allow"

class VehicleInspection(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    service_session_id: PyObjectId
    vehicle_id: PyObjectId
    images: List[str] = Field(default_factory=list)  # Image URLs/paths
    ai_analysis: Optional[Dict[str, Any]] = None
    mechanic_notes: Optional[str] = None
    condition_report: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}

class Notification(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    customer_id: PyObjectId
    service_session_id: PyObjectId
    type: str = Field(..., pattern="^(report|status_update|reminder)$")
    title: str = Field(..., min_length=1, max_length=200)
    message: str = Field(..., min_length=1, max_length=1000)
    sent_via: List[str] = Field(default_factory=list)  # ["email", "app"]
    is_sent: bool = Field(default=False)
    sent_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}

class ServiceQueue(BaseModel):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    service_session_id: PyObjectId
    vehicle_id: PyObjectId
    customer_id: PyObjectId
    position: int
    estimated_wait_time: Optional[int] = None  # in minutes
    status: str = Field(default="waiting", pattern="^(waiting|in_service|completed)$")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}
