// MongoDB initialization script
db = db.getSiblingDB('automation_db');

// Create collections
db.createCollection('automation_tasks');
db.createCollection('users');
db.createCollection('logs');

// Create indexes for better performance
db.automation_tasks.createIndex({ "status": 1 });
db.automation_tasks.createIndex({ "created_at": -1 });
db.automation_tasks.createIndex({ "name": 1 });

db.users.createIndex({ "email": 1 }, { unique: true });
db.users.createIndex({ "username": 1 }, { unique: true });

db.logs.createIndex({ "timestamp": -1 });
db.logs.createIndex({ "level": 1 });

// Insert sample data
db.customers.insertMany([
  {
    name: "John Smith",
    phone: "+1234567890",
    email: "john.smith@email.com",
    address: "123 Main St, City, State",
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    name: "Sarah Johnson",
    phone: "+1987654321",
    email: "sarah.johnson@email.com",
    address: "456 Oak Ave, City, State",
    created_at: new Date(),
    updated_at: new Date()
  }
]);

db.vehicles.insertMany([
  {
    plate_number: "ABC-1234",
    make: "Toyota",
    model: "Camry",
    year: 2020,
    color: "White",
    vin: "1HGBH41JXMN109186",
    customer_id: ObjectId(),
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    plate_number: "XYZ-5678",
    make: "Honda",
    model: "Civic",
    year: 2019,
    color: "Blue",
    vin: "2HGFC2F59HH123456",
    customer_id: ObjectId(),
    created_at: new Date(),
    updated_at: new Date()
  }
]);

db.service_types.insertMany([
  {
    name: "Oil Change",
    description: "Regular engine oil change service",
    base_price: 50.00,
    estimated_duration: 30,
    is_active: true,
    created_at: new Date()
  },
  {
    name: "Brake Service",
    description: "Brake pad replacement and brake fluid check",
    base_price: 150.00,
    estimated_duration: 60,
    is_active: true,
    created_at: new Date()
  },
  {
    name: "Engine Diagnostic",
    description: "Complete engine diagnostic check",
    base_price: 100.00,
    estimated_duration: 45,
    is_active: true,
    created_at: new Date()
  },
  {
    name: "Tire Rotation",
    description: "Tire rotation and balance",
    base_price: 40.00,
    estimated_duration: 20,
    is_active: true,
    created_at: new Date()
  },
  {
    name: "Transmission Service",
    description: "Transmission fluid change and service",
    base_price: 200.00,
    estimated_duration: 90,
    is_active: true,
    created_at: new Date()
  },
  {
    name: "AC Service",
    description: "Air conditioning system service",
    base_price: 120.00,
    estimated_duration: 60,
    is_active: true,
    created_at: new Date()
  },
  {
    name: "General Inspection",
    description: "Comprehensive vehicle inspection",
    base_price: 80.00,
    estimated_duration: 45,
    is_active: true,
    created_at: new Date()
  }
]);

db.mechanics.insertMany([
  {
    name: "Mike Rodriguez",
    employee_id: "MECH001",
    phone: "+1555123456",
    email: "mike.rodriguez@garage.com",
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  },
  {
    name: "Lisa Chen",
    employee_id: "MECH002",
    phone: "+1555987654",
    email: "lisa.chen@garage.com",
    is_active: true,
    created_at: new Date(),
    updated_at: new Date()
  }
]);

print('Database initialized successfully!');
