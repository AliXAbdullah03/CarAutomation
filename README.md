# Vehicle Service Automation System

A full-stack vehicle service automation system with Next.js frontend, FastAPI backend, and MongoDB database. This system automates the vehicle service workflow from customer/mechanic input to service completion with AI-powered inspection reports.

## Project Structure

```
├── app-frontend/          # Next.js TypeScript Tailwind frontend
│   ├── app/               # App router pages
│   ├── components/        # Reusable components
│   ├── lib/              # Utility functions
│   └── package.json      # Frontend dependencies
├── api-backend/          # FastAPI Python backend
│   ├── app/              # FastAPI application
│   │   ├── core/         # Core configuration and database
│   │   ├── models/       # Pydantic models
│   │   └── routers/      # API routes
│   └── requirements.txt  # Backend dependencies
└── infra/               # Infrastructure and deployment
    ├── docker-compose.yml # Docker services
    ├── scripts/          # Setup and start scripts
    └── env.example       # Environment variables template
```

## Quick Start

### Option 1: Using Setup Scripts

**Windows:**
```bash
cd infra/scripts
setup.bat
start-dev.bat
```

**Linux/Mac:**
```bash
cd infra/scripts
chmod +x setup.sh start-dev.sh
./setup.sh
./start-dev.sh
```

### Option 2: Manual Setup

1. **Install Dependencies:**
   ```bash
   # Backend
   cd api-backend
   pip install -r requirements.txt
   
   # Frontend
   cd app-frontend
   npm install
   ```

2. **Setup Environment:**
   ```bash
   # Copy environment files
   cp infra/env.example api-backend/.env
   cp infra/env.example app-frontend/.env.local
   ```

3. **Start Services:**
   ```bash
   # Start MongoDB (if not using Docker)
   mongod --dbpath ./data/db
   
   # Start Backend (in separate terminal)
   cd api-backend
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   
   # Start Frontend (in separate terminal)
   cd app-frontend
   npm run dev
   ```

### Option 3: Docker

```bash
cd infra
docker-compose up -d
```

## Services

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8000
- **API Documentation:** http://localhost:8000/docs
- **MongoDB:** mongodb://localhost:27017

## System Features

### 🔍 **Vehicle & Customer Management**
- Vehicle search by plate number
- Customer profile creation and management
- Vehicle registration with customer details

### 🛠️ **Service Management**
- Service type selection (Oil Change, Brake Service, etc.)
- Service session creation and tracking
- Service queue management
- Mechanic assignment and tracking

### 📱 **Dual Interface System**
- **Mechanic Dashboard**: Complete service management interface
- **Customer Portal**: Self-service vehicle registration and service requests

### 🤖 **AI-Powered Features**
- Vehicle inspection image analysis
- Automated condition reports
- Notification system for customers

## API Endpoints

### Health Check
- `GET /api/v1/health` - API health status
- `GET /api/v1/health/database` - Database health status

### Vehicles & Customers
- `GET /api/v1/vehicles` - List all vehicles
- `GET /api/v1/vehicles/{id}` - Get specific vehicle
- `GET /api/v1/vehicles/plate/{plate_number}` - Get vehicle by plate
- `POST /api/v1/vehicles` - Create vehicle and customer profile
- `PUT /api/v1/vehicles/{id}` - Update vehicle
- `GET /api/v1/customers` - List all customers
- `GET /api/v1/customers/{id}` - Get specific customer

### Service Management
- `GET /api/v1/service-types` - List service types
- `POST /api/v1/service-types` - Create service type
- `POST /api/v1/service-sessions` - Create service session
- `GET /api/v1/service-sessions` - List service sessions
- `PUT /api/v1/service-sessions/{id}/start` - Start service
- `PUT /api/v1/service-sessions/{id}/complete` - Complete service
- `GET /api/v1/service-queue` - Get service queue

### Vehicle Inspection
- `POST /api/v1/inspections` - Create inspection
- `PUT /api/v1/inspections/{id}/ai-analysis` - Update with AI analysis

### Mechanics
- `GET /api/v1/mechanics` - List mechanics
- `POST /api/v1/mechanics` - Create mechanic profile

## Development

### Frontend Development
- Built with Next.js 14 and TypeScript
- Styled with Tailwind CSS
- Uses App Router for routing

### Backend Development
- Built with FastAPI
- Uses Motor for async MongoDB operations
- Pydantic for data validation
- Automatic API documentation at `/docs`

### Database
- MongoDB with sample data initialization
- Indexes for performance optimization
- Sample automation tasks included

## Environment Variables

Copy `infra/env.example` to your service directories and modify as needed:

- `MONGODB_URL` - MongoDB connection string
- `DATABASE_NAME` - Database name
- `SECRET_KEY` - JWT secret key
- `ALLOWED_HOSTS` - CORS allowed origins
- `NEXT_PUBLIC_API_URL` - Frontend API URL

## Workflow

1. **Vehicle Input**: Customer or mechanic enters vehicle plate number
2. **Profile Check**: System searches for existing vehicle/customer profile
3. **Profile Creation**: If no match found, create new customer and vehicle profile
4. **Service Selection**: Customer selects service or mechanic assigns service
5. **Service Queue**: Vehicle added to service queue
6. **Service Start**: Mechanic starts the service session
7. **Vehicle Inspection**: Mechanic takes photos from all sides
8. **AI Analysis**: System analyzes images and generates condition report
9. **Customer Notification**: Report sent to customer via app/email
10. **Service Completion**: Mechanic updates dashboard when work is finished

## Next Steps

1. ✅ **Core System**: Vehicle service automation workflow implemented
2. 🔄 **AI Integration**: Add image analysis API integration
3. 📧 **Notifications**: Implement email/SMS notification system
4. 🔐 **Authentication**: Add user authentication and authorization
5. 📊 **Analytics**: Add reporting and analytics dashboard
6. 🚀 **Deployment**: Deploy to production environment

Your vehicle service automation MVP is ready! 🚗✨
