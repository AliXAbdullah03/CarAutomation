from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import connect_to_mongo, close_mongo_connection
from app.routers import health, automation, vehicles, services

app = FastAPI(
    title="Automation API",
    description="Backend API for automation project",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_hosts_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(health.router, prefix="/api/v1", tags=["health"])
app.include_router(automation.router, prefix="/api/v1", tags=["automation"])
app.include_router(vehicles.router, prefix="/api/v1", tags=["vehicles"])
app.include_router(services.router, prefix="/api/v1", tags=["services"])

@app.on_event("startup")
async def startup_event():
    await connect_to_mongo()

@app.on_event("shutdown")
async def shutdown_event():
    await close_mongo_connection()

@app.get("/")
async def root():
    return {"message": "Automation API is running!"}
