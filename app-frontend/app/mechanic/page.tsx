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

export default function MechanicDashboard() {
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
  const [serviceName, setServiceName] = useState('')
  const [selectedService, setSelectedService] = useState('')
  const [selectedServiceDetails, setSelectedServiceDetails] = useState<ServiceSession | null>(null)
  const [showServiceModal, setShowServiceModal] = useState(false)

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
        selected_by: 'mechanic'
      })
      
      fetchServiceSessions()
      setSelectedService('')
      showSuccess('Service Requested', 'Service request submitted successfully!')
    } catch (error) {
      console.error('Error requesting service:', error)
      showError('Request Failed', 'Failed to submit service request.')
    }
  }

  const completeService = async (sessionId: string) => {
    try {
      await api.put(`/api/v1/service-sessions/${sessionId}/complete`)
      fetchServiceSessions()
      showSuccess('Service Completed', 'Service completed successfully!')
    } catch (error) {
      console.error('Error completing service:', error)
      showError('Completion Failed', 'Failed to complete service.')
    }
  }

  const startServiceSession = async (sessionId: string) => {
    try {
      await api.put(`/api/v1/service-sessions/${sessionId}/start`)
      fetchServiceSessions()
      showSuccess('Service Started', 'Service started successfully!')
    } catch (error) {
      console.error('Error starting service session:', error)
      showError('Start Failed', 'Failed to start service.')
    }
  }

  const viewServiceDetails = (session: ServiceSession) => {
    setSelectedServiceDetails(session)
    setShowServiceModal(true)
  }

  const closeServiceModal = () => {
    setShowServiceModal(false)
    setSelectedServiceDetails(null)
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />
      case 'in_progress':
        return <Clock className="w-5 h-5 text-blue-500" />
      case 'pending':
        return <AlertCircle className="w-5 h-5 text-yellow-500" />
      default:
        return <AlertCircle className="w-5 h-5 text-gray-500" />
    }
  }

  return (
    <div className="min-h-screen bg-secondary-50">
      <Navigation />
      
      <main className="container-responsive py-responsive">
        {/* Header Section */}
        <div className="mb-responsive">
          <div className="flex-responsive items-center justify-between space-y-4 sm:space-y-0">
            <div>
              <h1 className="heading-1">Mechanic Dashboard</h1>
              <p className="body-text mt-2">Manage vehicle services and inspections</p>
            </div>
            <div className="flex items-center space-x-3">
              <Button variant="outline" size="sm" className="touch-target">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
              <Button variant="primary" size="sm" className="touch-target">
                <Plus className="h-4 w-4 mr-2" />
                New Service
              </Button>
            </div>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid-responsive-4 gap-responsive mb-responsive">
          <StatusCard
            title="Active Services"
            value={serviceSessions.filter(s => s.status === 'in_progress').length}
            status="warning"
            icon={<Wrench className="h-5 w-5" />}
            description="Currently in progress"
          />
          <StatusCard
            title="Pending Queue"
            value={serviceSessions.filter(s => s.status === 'pending').length}
            status="info"
            icon={<Clock className="h-5 w-5" />}
            description="Waiting for service"
          />
          <StatusCard
            title="Completed Today"
            value={serviceSessions.filter(s => s.status === 'completed').length}
            status="success"
            icon={<CheckCircle className="h-5 w-5" />}
            description="Services finished"
          />
          <StatusCard
            title="Total Vehicles"
            value={vehicles.length}
            status="info"
            icon={<Car className="h-5 w-5" />}
            description="In system"
          />
        </div>

        <div className="grid-responsive-2 gap-responsive">
          {/* Vehicle Search & Profile Creation */}
          <div className="card">
            <div className="card-header">
              <div className="flex items-center justify-between">
                <h2 className="heading-3 flex items-center">
                  <Car className="w-5 h-5 mr-2 text-primary-600" />
                  Vehicle Search
                </h2>
                <Button variant="outline" size="sm" className="touch-target">
                  <Filter className="h-4 w-4 mr-2" />
                  Filter
                </Button>
              </div>
            </div>
            
            <div className="card-body space-y-4">
              <div>
                <label className="block text-responsive-sm font-medium text-secondary-700 mb-2">
                  Plate Number
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-secondary-400" />
                  <input
                    type="text"
                    placeholder="Enter plate number (e.g., ABC-1234)..."
                    className="input w-full pl-10 pr-4 py-3"
                    onChange={(e) => searchVehicle(e.target.value)}
                  />
                </div>
              </div>

              {selectedVehicle && selectedCustomer ? (
                <div className="bg-success-50 border border-success-200 rounded-lg p-4">
                  <div className="flex items-center mb-2">
                    <CheckCircle className="h-5 w-5 text-success-500 mr-2" />
                    <span className="font-medium text-success-800">Vehicle Found</span>
                  </div>
                  <div className="text-responsive-sm text-success-700">
                    <p><strong>Vehicle:</strong> {selectedVehicle.make} {selectedVehicle.model} ({selectedVehicle.year})</p>
                    <p><strong>Plate:</strong> {selectedVehicle.plate_number}</p>
                    <p><strong>Customer:</strong> {selectedCustomer.name} - {selectedCustomer.phone}</p>
                  </div>
                </div>
              ) : selectedVehicle === null && !isCreatingProfile ? (
                <div className="text-center py-8">
                  <Car className="h-12 w-12 text-secondary-400 mx-auto mb-4" />
                  <p className="text-secondary-600 mb-4">Vehicle not found</p>
                  <Button 
                    onClick={() => setIsCreatingProfile(true)}
                    variant="primary"
                    className="touch-target"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create New Profile
                  </Button>
                </div>
              ) : null}

              {isCreatingProfile && (
                <div className="space-y-4">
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
                  
                  <div className="space-y-4">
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
                      className="w-full touch-target"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Create Profile
                    </Button>
                  </div>
                </div>
              )}

              {selectedVehicle && selectedCustomer && (
                <div className="space-y-4">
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
                    className="w-full touch-target"
                    disabled={!selectedService}
                  >
                    <Wrench className="h-4 w-4 mr-2" />
                    Request Service
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Service Queue */}
          <div className="card">
            <div className="card-header">
              <div className="flex items-center justify-between">
                <h2 className="heading-3 flex items-center">
                  <Clock className="w-5 h-5 mr-2 text-primary-600" />
                  Service Queue
                </h2>
                <div className="flex items-center space-x-2">
                  <Button variant="outline" size="sm" className="touch-target">
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                  <Button variant="outline" size="sm" className="touch-target">
                    <Upload className="h-4 w-4 mr-2" />
                    Import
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
                      <th>Customer</th>
                      <th>Service</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {serviceSessions
                      .filter(session => session.status !== 'cancelled')
                      .map((session) => {
                        const vehicle = vehicles.find(v => v._id === session.vehicle_id)
                        const customer = customers.find(c => c._id === session.customer_id)
                        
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
                              <div className="flex items-center">
                                <User className="h-4 w-4 text-secondary-400 mr-2" />
                                <div>
                                  <div className="text-responsive-sm font-medium">
                                    {customer?.name}
                                  </div>
                                  <div className="text-responsive-sm text-secondary-500">
                                    {customer?.phone}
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
                                <span className="ml-2 text-responsive-sm capitalize">
                                  {session.status.replace('_', ' ')}
                                </span>
                              </div>
                            </td>
                            <td>
                              <div className="flex items-center space-x-2">
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => viewServiceDetails(session)}
                                  className="touch-target"
                                >
                                  <Eye className="h-4 w-4 mr-1" />
                                  View
                                </Button>
                                
                                {session.status === 'pending' && (
                                  <Button 
                                    variant="primary" 
                                    size="sm"
                                    onClick={() => startServiceSession(session._id)}
                                    className="touch-target"
                                  >
                                    <Play className="h-4 w-4 mr-1" />
                                    Start
                                  </Button>
                                )}
                                
                                {session.status === 'in_progress' && (
                                  <Button 
                                    variant="success" 
                                    size="sm"
                                    onClick={() => completeService(session._id)}
                                    className="touch-target"
                                  >
                                    <CheckCircle className="h-4 w-4 mr-1" />
                                    Complete
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                  </tbody>
                </table>
              </div>
              
              {serviceSessions.filter(session => session.status !== 'cancelled').length === 0 && (
                <div className="text-center py-8">
                  <Clock className="h-12 w-12 text-secondary-400 mx-auto mb-4" />
                  <p className="text-secondary-600">No services in queue</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Service Details Modal */}
      {showServiceModal && selectedServiceDetails && (
        <div className="modal">
          <div className="modal-content max-w-2xl w-full mx-4">
            <div className="card-header">
              <div className="flex items-center justify-between">
                <h2 className="heading-3">Service Details</h2>
                <button
                  onClick={closeServiceModal}
                  className="text-secondary-400 hover:text-secondary-600 transition-colors touch-target"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>
            
            <div className="card-body">
              <div className="space-y-4">
                <div className="grid-responsive-2 gap-responsive">
                  <div>
                    <h3 className="font-semibold text-secondary-900 mb-2">Vehicle Information</h3>
                    <div className="space-y-1 text-responsive-sm text-secondary-700">
                      <p><strong>Make:</strong> {vehicles.find(v => v._id === selectedServiceDetails.vehicle_id)?.make}</p>
                      <p><strong>Model:</strong> {vehicles.find(v => v._id === selectedServiceDetails.vehicle_id)?.model}</p>
                      <p><strong>Year:</strong> {vehicles.find(v => v._id === selectedServiceDetails.vehicle_id)?.year}</p>
                      <p><strong>Plate:</strong> {vehicles.find(v => v._id === selectedServiceDetails.vehicle_id)?.plate_number}</p>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-semibold text-secondary-900 mb-2">Customer Information</h3>
                    <div className="space-y-1 text-responsive-sm text-secondary-700">
                      <p><strong>Name:</strong> {customers.find(c => c._id === selectedServiceDetails.customer_id)?.name}</p>
                      <p><strong>Phone:</strong> {customers.find(c => c._id === selectedServiceDetails.customer_id)?.phone}</p>
                      <p><strong>Email:</strong> {customers.find(c => c._id === selectedServiceDetails.customer_id)?.email || 'N/A'}</p>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-semibold text-secondary-900 mb-2">Service Information</h3>
                  <div className="space-y-1 text-responsive-sm text-secondary-700">
                    <p><strong>Service:</strong> {selectedServiceDetails.service_name}</p>
                    <p><strong>Status:</strong> <span className="capitalize">{selectedServiceDetails.status.replace('_', ' ')}</span></p>
                    <p><strong>Requested By:</strong> <span className="capitalize">{selectedServiceDetails.selected_by}</span></p>
                    <p><strong>Created:</strong> {new Date(selectedServiceDetails.created_at).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="card-footer">
              <div className="flex items-center justify-end space-x-3">
                <Button 
                  onClick={closeServiceModal}
                  variant="outline"
                  className="touch-target"
                >
                  Close
                </Button>
                
                {selectedServiceDetails.status === 'pending' && (
                  <Button 
                    onClick={() => {
                      startServiceSession(selectedServiceDetails._id)
                      closeServiceModal()
                    }}
                    variant="primary"
                    className="touch-target"
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Start Service
                  </Button>
                )}
                
                {selectedServiceDetails.status === 'in_progress' && (
                  <Button 
                    onClick={() => {
                      completeService(selectedServiceDetails._id)
                      closeServiceModal()
                    }}
                    variant="success"
                    className="touch-target"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Complete Service
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Notification Container */}
      <NotificationContainer 
        notifications={notifications} 
        onRemove={removeNotification} 
      />
    </div>
  )
}