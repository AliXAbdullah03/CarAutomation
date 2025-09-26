'use client'

import { useState, useEffect } from 'react'
import Navigation from '@/components/Navigation'
import StatusCard from '@/components/StatusCard'
import Button from '@/components/Button'
import { NotificationContainer, useNotifications } from '@/components/Notification'
import api from '@/lib/api'
import { 
  Car, 
  User, 
  Wrench, 
  Camera, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  Search,
  Plus,
  Eye,
  Play,
  Pause,
  Settings,
  Filter,
  Download,
  Upload,
  Shield,
  Star,
  Bell,
  X
} from 'lucide-react'

interface Vehicle {
  _id: string
  plate_number: string
  make: string
  model: string
  year: number
  color: string
  customer_id: string
}

interface Customer {
  _id: string
  name: string
  phone: string
  email?: string
  address?: string
}

interface ServiceSession {
  _id: string
  vehicle_id: string
  customer_id: string
  service_name: string
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  selected_by: 'customer' | 'mechanic'
  created_at: string
}

interface ServiceType {
  _id: string
  name: string
  description?: string
  price: number
  duration_minutes: number
  is_active: boolean
}

export default function CustomerPortal() {
  const { notifications, removeNotification, showSuccess, showError, showWarning, showInfo } = useNotifications()
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [serviceSessions, setServiceSessions] = useState<ServiceSession[]>([])
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([])
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null)
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [isCreatingProfile, setIsCreatingProfile] = useState(false)
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', email: '', address: '' })
  const [newVehicle, setNewVehicle] = useState({
    plate_number: '',
    make: '',
    model: '',
    year: new Date().getFullYear(),
    color: ''
  })
  const [selectedService, setSelectedService] = useState('')

  useEffect(() => {
    fetchVehicles()
    fetchCustomers()
    fetchServiceSessions()
    fetchServiceTypes()
  }, [])

  const fetchVehicles = async () => {
    try {
      const response = await api.get('/api/v1/vehicles')
      setVehicles(response.data)
    } catch (error) {
      console.error('Error fetching vehicles:', error)
    }
  }

  const fetchCustomers = async () => {
    try {
      const response = await api.get('/api/v1/customers')
      setCustomers(response.data)
    } catch (error) {
      console.error('Error fetching customers:', error)
    }
  }

  const fetchServiceSessions = async () => {
    try {
      const response = await api.get('/api/v1/service-sessions')
      setServiceSessions(response.data)
    } catch (error) {
      console.error('Error fetching service sessions:', error)
    }
  }

  const fetchServiceTypes = async () => {
    try {
      const response = await api.get('/api/v1/service-types')
      setServiceTypes(response.data)
    } catch (error) {
      console.error('Error fetching service types:', error)
    }
  }

  const searchVehicle = async (plateNumber: string) => {
    if (!plateNumber.trim()) return

    try {
      const response = await api.get(`/api/v1/vehicles/plate/${plateNumber.toUpperCase()}`)
      setSelectedVehicle(response.data)

      const customer = customers.find(c => c._id === response.data.customer_id)
      setSelectedCustomer(customer || null)
    } catch (error) {
      console.error('Error searching vehicle:', error)
      setSelectedVehicle(null)
      setSelectedCustomer(null)
    }
  }

  const createNewProfile = async () => {
    try {
      if (!newCustomer.name.trim() || !newCustomer.phone.trim()) {
        showWarning('Validation Error', 'Please fill in customer name and phone number')
        return
      }
      
      if (!newVehicle.plate_number.trim() || !newVehicle.make.trim() || !newVehicle.model.trim() || !newVehicle.color.trim()) {
        showWarning('Validation Error', 'Please fill in all vehicle information')
        return
      }

      const response = await api.post('/api/v1/vehicles', {
        ...newVehicle,
        customer_name: newCustomer.name,
        customer_phone: newCustomer.phone,
        customer_email: newCustomer.email || null,
        customer_address: newCustomer.address || null
      })

      setSelectedVehicle(response.data)
      setSelectedCustomer({
        _id: response.data.customer_id,
        name: newCustomer.name,
        phone: newCustomer.phone,
        email: newCustomer.email,
        address: newCustomer.address
      })
      setIsCreatingProfile(false)
      setNewCustomer({ name: '', phone: '', email: '', address: '' })
      setNewVehicle({ plate_number: '', make: '', model: '', year: new Date().getFullYear(), color: '' })
      fetchVehicles()
      fetchCustomers()
      showSuccess('Profile Created', 'Vehicle and customer profile created successfully!')
    } catch (error) {
      console.error('Error creating profile:', error)
      showError('Creation Failed', 'Failed to create profile. Please check all fields are filled correctly.')
    }
  }

  const requestService = async () => {
    if (!selectedVehicle || !selectedService) return
    
    try {
      await api.post('/api/v1/service-sessions', {
        vehicle_id: selectedVehicle._id,
        service_name: selectedService,
        selected_by: 'customer'
      })
      
      fetchServiceSessions()
      setSelectedService('')
      showSuccess('Service Requested', 'Service request submitted successfully!')
    } catch (error) {
      console.error('Error requesting service:', error)
      showError('Request Failed', 'Failed to submit service request.')
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'in_progress':
        return <Clock className="w-5 h-5 text-blue-500" />
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-500" />
      default:
        return <Clock className="w-5 h-5 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'in_progress':
        return 'bg-blue-100 text-blue-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="min-h-screen bg-secondary-50">
      <Navigation />
      
      <main className="container-responsive py-responsive">
        {/* Header Section */}
        <div className="mb-responsive">
          <div className="text-center">
            <h1 className="heading-1">Vehicle Service Portal</h1>
            <p className="text-responsive-lg text-secondary-600 mb-responsive">Professional vehicle service at your fingertips</p>
            
            {/* Trust Indicators */}
            <div className="flex-responsive justify-center items-center space-x-8 text-responsive-sm text-secondary-500">
              <div className="flex items-center">
                <Shield className="h-4 w-4 mr-1" />
                Secure & Safe
              </div>
              <div className="flex items-center">
                <Star className="h-4 w-4 mr-1" />
                Expert Technicians
              </div>
              <div className="flex items-center">
                <Clock className="h-4 w-4 mr-1" />
                Quick Service
              </div>
              <div className="flex items-center">
                <CheckCircle className="h-4 w-4 mr-1" />
                Quality Guaranteed
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid-responsive-4 gap-responsive mb-responsive">
          <StatusCard
            title="Services Completed"
            value="2,847"
            status="success"
            icon={<CheckCircle className="h-5 w-5" />}
            description="This month"
          />
          <StatusCard
            title="Active Services"
            value={serviceSessions.filter(s => s.status === 'in_progress').length}
            status="warning"
            icon={<Wrench className="h-5 w-5" />}
            description="In progress"
          />
          <StatusCard
            title="Pending Requests"
            value={serviceSessions.filter(s => s.status === 'pending').length}
            status="info"
            icon={<Clock className="h-5 w-5" />}
            description="Waiting"
          />
          <StatusCard
            title="Customer Rating"
            value="4.9"
            status="success"
            icon={<Star className="h-5 w-5" />}
            description="Out of 5.0"
          />
        </div>

        <div className="max-w-6xl mx-auto">
          {/* Vehicle Search Section */}
          <div className="card p-responsive mb-responsive">
            <div className="text-center mb-responsive">
              <h2 className="heading-2 mb-2">Vehicle Information</h2>
              <p className="text-secondary-600">Enter your vehicle details to get started</p>
            </div>
            
            <div className="mb-responsive">
              <label className="block text-responsive-sm font-medium text-secondary-700 mb-3">
                Enter Your Vehicle Plate Number
              </label>
              <div className="relative max-w-md mx-auto">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-secondary-400" />
                <input
                  type="text"
                  placeholder="e.g., ABC-1234"
                  className="input w-full pl-12 pr-4 py-4 text-responsive-lg text-center"
                  onChange={(e) => searchVehicle(e.target.value)}
                />
              </div>
            </div>

            {selectedVehicle && selectedCustomer ? (
              <div className="bg-success-50 border border-success-200 rounded-xl p-responsive mb-responsive">
                <div className="flex items-center mb-4">
                  <CheckCircle className="h-6 w-6 text-success-500 mr-3" />
                  <span className="text-responsive-xl font-semibold text-success-800">Vehicle Found!</span>
                </div>
                <div className="grid-responsive-2 gap-responsive">
                  <div>
                    <h3 className="font-semibold text-success-800 mb-2">Vehicle Details</h3>
                    <div className="space-y-1 text-success-700">
                      <p><strong>Make:</strong> {selectedVehicle.make}</p>
                      <p><strong>Model:</strong> {selectedVehicle.model}</p>
                      <p><strong>Year:</strong> {selectedVehicle.year}</p>
                      <p><strong>Color:</strong> {selectedVehicle.color}</p>
                      <p><strong>Plate:</strong> {selectedVehicle.plate_number}</p>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-success-800 mb-2">Customer Information</h3>
                    <div className="space-y-1 text-success-700">
                      <p><strong>Name:</strong> {selectedCustomer.name}</p>
                      <p><strong>Phone:</strong> {selectedCustomer.phone}</p>
                      {selectedCustomer.email && <p><strong>Email:</strong> {selectedCustomer.email}</p>}
                    </div>
                  </div>
                </div>
              </div>
            ) : selectedVehicle === null && !isCreatingProfile ? (
              <div className="text-center py-responsive">
                <Car className="h-16 w-16 text-secondary-400 mx-auto mb-4" />
                <h3 className="text-responsive-lg font-semibold text-secondary-900 mb-2">Vehicle Not Found</h3>
                <p className="text-secondary-600 mb-responsive">Don't worry! You can create a new profile for your vehicle.</p>
                <Button 
                  onClick={() => setIsCreatingProfile(true)}
                  variant="primary"
                  size="lg"
                  className="touch-target"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Create New Profile
                </Button>
              </div>
            ) : null}

            {isCreatingProfile && (
              <div className="space-y-responsive">
                <div className="flex items-center justify-between">
                  <h3 className="heading-3">Create New Profile</h3>
                  <Button 
                    onClick={() => setIsCreatingProfile(false)}
                    variant="outline"
                    size="sm"
                    className="touch-target"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                
                <div className="space-y-responsive">
                  <div className="grid-responsive-2 gap-responsive">
                    <div>
                      <label className="block text-responsive-sm font-medium text-secondary-700 mb-2">
                        Customer Name *
                      </label>
                      <input
                        type="text"
                        value={newCustomer.name}
                        onChange={(e) => setNewCustomer({...newCustomer, name: e.target.value})}
                        className="input w-full"
                        placeholder="Enter customer name"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-responsive-sm font-medium text-secondary-700 mb-2">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        value={newCustomer.phone}
                        onChange={(e) => setNewCustomer({...newCustomer, phone: e.target.value})}
                        className="input w-full"
                        placeholder="Enter phone number"
                      />
                    </div>
                  </div>
                  
                  <div className="grid-responsive-2 gap-responsive">
                    <div>
                      <label className="block text-responsive-sm font-medium text-secondary-700 mb-2">
                        Email (Optional)
                      </label>
                      <input
                        type="email"
                        value={newCustomer.email}
                        onChange={(e) => setNewCustomer({...newCustomer, email: e.target.value})}
                        className="input w-full"
                        placeholder="Enter email address"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-responsive-sm font-medium text-secondary-700 mb-2">
                        Address (Optional)
                      </label>
                      <input
                        type="text"
                        value={newCustomer.address}
                        onChange={(e) => setNewCustomer({...newCustomer, address: e.target.value})}
                        className="input w-full"
                        placeholder="Enter address"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-responsive-sm font-medium text-secondary-700 mb-2">
                      Plate Number *
                    </label>
                    <input
                      type="text"
                      value={newVehicle.plate_number}
                      onChange={(e) => setNewVehicle({...newVehicle, plate_number: e.target.value})}
                      className="input w-full"
                      placeholder="Enter plate number"
                    />
                  </div>
                  
                  <div className="grid-responsive-2 gap-responsive">
                    <div>
                      <label className="block text-responsive-sm font-medium text-secondary-700 mb-2">
                        Make *
                      </label>
                      <input
                        type="text"
                        value={newVehicle.make}
                        onChange={(e) => setNewVehicle({...newVehicle, make: e.target.value})}
                        className="input w-full"
                        placeholder="e.g., Toyota"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-responsive-sm font-medium text-secondary-700 mb-2">
                        Model *
                      </label>
                      <input
                        type="text"
                        value={newVehicle.model}
                        onChange={(e) => setNewVehicle({...newVehicle, model: e.target.value})}
                        className="input w-full"
                        placeholder="e.g., Camry"
                      />
                    </div>
                  </div>
                  
                  <div className="grid-responsive-2 gap-responsive">
                    <div>
                      <label className="block text-responsive-sm font-medium text-secondary-700 mb-2">
                        Year *
                      </label>
                      <input
                        type="number"
                        value={newVehicle.year}
                        onChange={(e) => setNewVehicle({...newVehicle, year: parseInt(e.target.value)})}
                        className="input w-full"
                        min="1900"
                        max={new Date().getFullYear() + 1}
                      />
                    </div>
                    
                    <div>
                      <label className="block text-responsive-sm font-medium text-secondary-700 mb-2">
                        Color *
                      </label>
                      <input
                        type="text"
                        value={newVehicle.color}
                        onChange={(e) => setNewVehicle({...newVehicle, color: e.target.value})}
                        className="input w-full"
                        placeholder="e.g., Blue"
                      />
                    </div>
                  </div>
                  
                  <Button 
                    onClick={createNewProfile}
                    variant="primary"
                    size="lg"
                    className="w-full touch-target"
                  >
                    <Plus className="h-5 w-5 mr-2" />
                    Create Profile
                  </Button>
                </div>
              </div>
            )}

            {selectedVehicle && selectedCustomer && (
              <div className="space-y-responsive">
                <div>
                  <label className="block text-responsive-sm font-medium text-secondary-700 mb-2">
                    Select Service
                  </label>
                  <select
                    value={selectedService}
                    onChange={(e) => setSelectedService(e.target.value)}
                    className="input w-full"
                  >
                    <option value="">Choose a service...</option>
                    {serviceTypes.map((service) => (
                      <option key={service._id} value={service.name}>
                        {service.name} - ${service.price} ({service.duration_minutes} min)
                      </option>
                    ))}
                  </select>
                </div>
                
                <Button 
                  onClick={requestService}
                  variant="primary"
                  size="lg"
                  className="w-full touch-target"
                  disabled={!selectedService}
                >
                  <Wrench className="h-5 w-5 mr-2" />
                  Request Service
                </Button>
              </div>
            )}
          </div>

          {/* Service History */}
          <div className="card">
            <div className="card-header">
              <div className="flex items-center justify-between">
                <h2 className="heading-3 flex items-center">
                  <Clock className="w-5 h-5 mr-2 text-primary-600" />
                  Service History
                </h2>
                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="sm" className="touch-target">
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                  <Button variant="outline" size="sm" className="touch-target">
                    <Filter className="h-4 w-4 mr-2" />
                    Filter
                  </Button>
                </div>
              </div>
            </div>
            
            <div className="card-body">
              <div className="overflow-x-auto">
                <table className="table w-full">
                  <thead>
                    <tr>
                      <th>Vehicle</th>
                      <th>Service</th>
                      <th>Status</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {serviceSessions
                      .filter(session => session.status !== 'cancelled')
                      .map((session) => {
                        const vehicle = vehicles.find(v => v._id === session.vehicle_id)
                        
                        return (
                          <tr key={session._id}>
                            <td>
                              <div className="flex items-center">
                                <Car className="h-4 w-4 text-secondary-400 mr-2" />
                                <div>
                                  <div className="text-responsive-sm font-medium">
                                    {vehicle?.make} {vehicle?.model}
                                  </div>
                                  <div className="text-responsive-sm text-secondary-500">
                                    {vehicle?.plate_number}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td>
                              <div className="text-responsive-sm">
                                {session.service_name}
                              </div>
                            </td>
                            <td>
                              <div className="flex items-center">
                                {getStatusIcon(session.status)}
                                <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(session.status)}`}>
                                  {session.status.replace('_', ' ')}
                                </span>
                              </div>
                            </td>
                            <td>
                              <div className="text-responsive-sm text-secondary-600">
                                {new Date(session.created_at).toLocaleDateString()}
                              </div>
                            </td>
                            <td>
                              <Button 
                                variant="outline" 
                                size="sm"
                                className="touch-target"
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                View
                              </Button>
                            </td>
                          </tr>
                        )
                      })}
                  </tbody>
                </table>
              </div>
              
              {serviceSessions.filter(session => session.status !== 'cancelled').length === 0 && (
                <div className="text-center py-responsive">
                  <Clock className="h-16 w-16 text-secondary-400 mx-auto mb-4" />
                  <h3 className="text-responsive-lg font-semibold text-secondary-900 mb-2">No Service History</h3>
                  <p className="text-secondary-600">Your service requests will appear here once submitted.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      
      {/* Notification Container */}
      <NotificationContainer 
        notifications={notifications} 
        onRemove={removeNotification} 
      />
    </div>
  )
}