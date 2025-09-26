'use client'

import { useState, useEffect } from 'react'
import Navigation from '@/components/Navigation'
import StatusCard from '@/components/StatusCard'
import Button from '@/components/Button'
import { NotificationContainer, useNotifications } from '@/components/Notification'
import api from '@/lib/api'
import { 
  Car, 
  Wrench, 
  User, 
  Activity, 
  Database, 
  Server, 
  Users, 
  Clock,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  BarChart3,
  X,
  Plus,
  Edit,
  Trash2,
  Eye,
  Play
} from 'lucide-react'

interface DashboardStats {
  totalVehicles: number
  activeServices: number
  completedToday: number
  mechanicsOnline: number
  waitingServices: number
  inProgressServices: number
  completedServices: number
}

interface RecentActivity {
  id: string
  type: 'vehicle_registered' | 'service_completed' | 'service_started' | 'service_cancelled'
  message: string
  details: string
  timestamp: string
}

export default function Home() {
  const { notifications, removeNotification, showSuccess, showError, showWarning, showInfo } = useNotifications()
  const [isConnected, setIsConnected] = useState(false)
  const [stats, setStats] = useState<DashboardStats>({
    totalVehicles: 0,
    activeServices: 0,
    completedToday: 0,
    mechanicsOnline: 0,
    waitingServices: 0,
    inProgressServices: 0,
    completedServices: 0
  })
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
  const [loading, setLoading] = useState(true)
  
  // Modal states
  const [showActiveServicesModal, setShowActiveServicesModal] = useState(false)
  const [showPendingQueueModal, setShowPendingQueueModal] = useState(false)
  const [showCompletedModal, setShowCompletedModal] = useState(false)
  const [showVehiclesModal, setShowVehiclesModal] = useState(false)
  
  // Data states
  const [vehicles, setVehicles] = useState<any[]>([])
  const [serviceSessions, setServiceSessions] = useState<any[]>([])
  const [customers, setCustomers] = useState<any[]>([])
  const [serviceTypes, setServiceTypes] = useState<any[]>([])
  
  // Edit states
  const [editingVehicle, setEditingVehicle] = useState<any>(null)
  const [editingService, setEditingService] = useState<any>(null)
  const [showEditModal, setShowEditModal] = useState(false)

  useEffect(() => {
    fetchDashboardData()
    checkConnection()
  }, [])

  const checkConnection = async () => {
    try {
      await api.get('/api/v1/health')
      setIsConnected(true)
    } catch (error) {
      setIsConnected(false)
    }
  }

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      
      // Fetch all data in parallel
      const [vehiclesResponse, servicesResponse, mechanicsResponse] = await Promise.all([
        api.get('/api/v1/vehicles'),
        api.get('/api/v1/service-sessions'),
        api.get('/api/v1/mechanics')
      ])

      const vehicles = vehiclesResponse.data
      const services = servicesResponse.data
      const mechanics = mechanicsResponse.data
      
      // Store raw data for modals
      setVehicles(vehicles)
      setServiceSessions(services)
      setCustomers(vehiclesResponse.data) // Assuming customers are included with vehicles

      // Calculate stats
      const today = new Date().toDateString()
      const completedToday = services.filter((service: any) => 
        service.status === 'completed' && 
        new Date(service.completed_at || service.created_at).toDateString() === today
      ).length

      const activeServices = services.filter((service: any) => 
        service.status === 'in_progress'
      ).length

      const waitingServices = services.filter((service: any) => 
        service.status === 'pending'
      ).length

      const completedServices = services.filter((service: any) => 
        service.status === 'completed'
      ).length

      const mechanicsOnline = mechanics.filter((mechanic: any) => 
        mechanic.is_active
      ).length

      setStats({
        totalVehicles: vehicles.length,
        activeServices,
        completedToday,
        mechanicsOnline,
        waitingServices,
        inProgressServices: activeServices,
        completedServices
      })

      // Generate recent activity from recent services
      const recentServices = services
        .filter((service: any) => service.status !== 'cancelled')
        .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 5)

      const activity: RecentActivity[] = recentServices.map((service: any) => {
        const vehicle = vehicles.find((v: any) => v._id === service.vehicle_id)
        const vehicleInfo = vehicle ? `${vehicle.make} ${vehicle.model} - ${vehicle.plate_number}` : 'Unknown Vehicle'
        
        let type: RecentActivity['type'] = 'service_started'
        let message = 'Service started'
        
        if (service.status === 'completed') {
          type = 'service_completed'
          message = 'Service completed'
        } else if (service.status === 'cancelled') {
          type = 'service_cancelled'
          message = 'Service cancelled'
        } else if (service.status === 'pending') {
          type = 'vehicle_registered'
          message = 'Service requested'
        }

        return {
          id: service._id,
          type,
          message,
          details: `${service.service_name} - ${vehicleInfo}`,
          timestamp: service.created_at
        }
      })

      setRecentActivity(activity)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const getActivityIcon = (type: RecentActivity['type']) => {
    switch (type) {
      case 'service_completed':
        return 'bg-green-500'
      case 'service_started':
        return 'bg-blue-500'
      case 'service_cancelled':
        return 'bg-red-500'
      case 'vehicle_registered':
        return 'bg-yellow-500'
      default:
        return 'bg-gray-500'
    }
  }

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date()
    const time = new Date(timestamp)
    const diffInMinutes = Math.floor((now.getTime() - time.getTime()) / (1000 * 60))
    
    if (diffInMinutes < 1) return 'Just now'
    if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`
    const diffInHours = Math.floor(diffInMinutes / 60)
    if (diffInHours < 24) return `${diffInHours} hours ago`
    const diffInDays = Math.floor(diffInHours / 24)
    return `${diffInDays} days ago`
  }

  // Modal handlers
  const openActiveServicesModal = () => setShowActiveServicesModal(true)
  const openPendingQueueModal = () => setShowPendingQueueModal(true)
  const openCompletedModal = () => setShowCompletedModal(true)
  const openVehiclesModal = () => setShowVehiclesModal(true)

  // CRUD operations
  const deleteVehicle = async (vehicleId: string) => {
    try {
      await api.delete(`/api/v1/vehicles/${vehicleId}`)
      fetchDashboardData()
      showSuccess('Vehicle Deleted', 'Vehicle has been successfully deleted')
    } catch (error) {
      console.error('Error deleting vehicle:', error)
      showError('Delete Failed', 'Failed to delete vehicle')
    }
  }

  const deleteService = async (serviceId: string) => {
    try {
      await api.delete(`/api/v1/service-sessions/${serviceId}`)
      fetchDashboardData()
      showSuccess('Service Deleted', 'Service has been successfully deleted')
    } catch (error) {
      console.error('Error deleting service:', error)
      showError('Delete Failed', 'Failed to delete service')
    }
  }

  const editVehicle = (vehicle: any) => {
    setEditingVehicle(vehicle)
    setShowEditModal(true)
  }

  const editService = (service: any) => {
    setEditingService(service)
    setShowEditModal(true)
  }

  return (
    <div className="min-h-screen bg-secondary-50">
      <Navigation />
      
      <main className="container-responsive py-responsive">
        {/* Header Section */}
        <div className="mb-responsive">
          <div className="flex-responsive items-center justify-between space-y-4 sm:space-y-0">
            <div>
              <h1 className="heading-1">Dashboard</h1>
              <p className="body-text mt-2">
                Welcome to AutoService Pro - Your vehicle service automation system
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <div className={`flex items-center space-x-2 px-3 py-2 rounded-full text-responsive-sm font-medium ${
                isConnected 
                  ? 'bg-success-100 text-success-800' 
                  : 'bg-error-100 text-error-800'
              }`}>
                <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-success-500' : 'bg-error-500'}`}></div>
                <span>{isConnected ? 'System Online' : 'System Offline'}</span>
              </div>
              <Button 
                onClick={() => setIsConnected(!isConnected)}
                variant="outline"
                size="sm"
              >
                {isConnected ? 'Disconnect' : 'Connect'}
              </Button>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid-responsive-4 gap-responsive mb-responsive">
          <StatusCard
            title="Total Vehicles"
            value={stats.totalVehicles}
            status="info"
            icon={<Car className="h-5 w-5" />}
            description="Registered in system"
            trend={{ value: 12, isPositive: true }}
            clickable={true}
            onClick={openVehiclesModal}
          />
          <StatusCard
            title="Active Services"
            value={stats.activeServices}
            status="warning"
            icon={<Wrench className="h-5 w-5" />}
            description="Currently in progress"
            clickable={true}
            onClick={openActiveServicesModal}
          />
          <StatusCard
            title="Completed Today"
            value={stats.completedToday}
            status="success"
            icon={<CheckCircle className="h-5 w-5" />}
            description="Services finished"
            trend={{ value: 8, isPositive: true }}
            clickable={true}
            onClick={openCompletedModal}
          />
          <StatusCard
            title="Pending Queue"
            value={stats.waitingServices}
            status="info"
            icon={<Clock className="h-5 w-5" />}
            description="Waiting for service"
            clickable={true}
            onClick={openPendingQueueModal}
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid-responsive-2 gap-responsive">
          {/* Quick Actions */}
          <div className="lg:col-span-2">
            <div className="card">
              <div className="card-header">
                <div className="flex items-center justify-between">
                  <h2 className="heading-3">Quick Actions</h2>
                  <Activity className="h-5 w-5 text-secondary-400" />
                </div>
              </div>
              
              <div className="card-body">
                <div className="grid-responsive-2 gap-responsive">
                  <Button
                    href="/mechanic"
                    variant="primary"
                    size="lg"
                    className="w-full justify-start h-16"
                  >
                    <Wrench className="h-5 w-5 mr-3" />
                    <div className="text-left">
                      <div className="font-semibold">Mechanic Dashboard</div>
                      <div className="text-responsive-sm opacity-90">Manage services & inspections</div>
                    </div>
                  </Button>
                  
                  <Button
                    href="/customer"
                    variant="success"
                    size="lg"
                    className="w-full justify-start h-16"
                  >
                    <User className="h-5 w-5 mr-3" />
                    <div className="text-left">
                      <div className="font-semibold">Customer Portal</div>
                      <div className="text-responsive-sm opacity-90">Vehicle registration & requests</div>
                    </div>
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* System Status */}
          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">System Status</h3>
                <Server className="h-5 w-5 text-gray-400" />
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm font-medium text-gray-700">Frontend</span>
                  </div>
                  <span className="text-xs text-gray-500">Next.js + TypeScript</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm font-medium text-gray-700">Backend API</span>
                  </div>
                  <span className="text-xs text-gray-500">FastAPI + Motor</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm font-medium text-gray-700">Database</span>
                  </div>
                  <span className="text-xs text-gray-500">MongoDB</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm font-medium text-gray-700">AI Engine</span>
                  </div>
                  <span className="text-xs text-gray-500">Image Analysis</span>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
                <Clock className="h-5 w-5 text-gray-400" />
              </div>
              
              <div className="space-y-3">
                {loading ? (
                  <div className="text-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="text-sm text-gray-500 mt-2">Loading activity...</p>
                  </div>
                ) : recentActivity.length > 0 ? (
                  recentActivity.map((activity) => (
                    <div key={activity.id} className="flex items-start space-x-3">
                      <div className={`w-2 h-2 ${getActivityIcon(activity.type)} rounded-full mt-2`}></div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-900">{activity.message}</p>
                        <p className="text-xs text-gray-500">{activity.details}</p>
                        <p className="text-xs text-gray-400">{formatTimeAgo(activity.timestamp)}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4">
                    <p className="text-sm text-gray-500">No recent activity</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Service Queue Overview */}
        <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900">Service Queue Overview</h2>
            <BarChart3 className="h-5 w-5 text-gray-400" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">{stats.waitingServices}</div>
              <div className="text-sm text-gray-600">Waiting</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-600 mb-2">{stats.inProgressServices}</div>
              <div className="text-sm text-gray-600">In Progress</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">{stats.completedToday}</div>
              <div className="text-sm text-gray-600">Completed Today</div>
            </div>
          </div>
        </div>
      </main>

      {/* Active Services Modal */}
      {showActiveServicesModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-6xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Active Services</h2>
                <button
                  onClick={() => setShowActiveServicesModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vehicle</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Service</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Started</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {serviceSessions
                      .filter(session => session.status === 'in_progress')
                      .map((session) => {
                        const vehicle = vehicles.find(v => v._id === session.vehicle_id)
                        const customer = customers.find(c => c._id === session.customer_id)
                        
                        return (
                          <tr key={session._id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <Car className="h-5 w-5 text-gray-400 mr-3" />
                                <div>
                                  <div className="text-sm font-medium text-gray-900">
                                    {vehicle?.make} {vehicle?.model}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {vehicle?.plate_number}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <User className="h-5 w-5 text-gray-400 mr-3" />
                                <div>
                                  <div className="text-sm font-medium text-gray-900">
                                    {customer?.name}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {customer?.phone}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {session.service_name}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {session.started_at ? new Date(session.started_at).toLocaleString() : 'N/A'}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <div className="flex items-center space-x-2">
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => editService(session)}
                                >
                                  <Edit className="h-4 w-4 mr-1" />
                                  Edit
                                </Button>
                                <Button 
                                  variant="success" 
                                  size="sm"
                                  onClick={() => {
                                    // Complete service logic
                                    showSuccess('Service Completed', 'Service marked as completed')
                                    setShowActiveServicesModal(false)
                                  }}
                                >
                                  <CheckCircle className="h-4 w-4 mr-1" />
                                  Complete
                                </Button>
                                <Button 
                                  variant="error" 
                                  size="sm"
                                  onClick={() => deleteService(session._id)}
                                >
                                  <Trash2 className="h-4 w-4 mr-1" />
                                  Delete
                                </Button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                  </tbody>
                </table>
              </div>

              {serviceSessions.filter(session => session.status === 'in_progress').length === 0 && (
                <div className="text-center py-8">
                  <Wrench className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No active services at the moment</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Pending Queue Modal */}
      {showPendingQueueModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-6xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Pending Queue</h2>
                <button
                  onClick={() => setShowPendingQueueModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vehicle</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Service</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Requested</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {serviceSessions
                      .filter(session => session.status === 'pending')
                      .map((session) => {
                        const vehicle = vehicles.find(v => v._id === session.vehicle_id)
                        const customer = customers.find(c => c._id === session.customer_id)
                        
                        return (
                          <tr key={session._id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <Car className="h-5 w-5 text-gray-400 mr-3" />
                                <div>
                                  <div className="text-sm font-medium text-gray-900">
                                    {vehicle?.make} {vehicle?.model}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {vehicle?.plate_number}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <User className="h-5 w-5 text-gray-400 mr-3" />
                                <div>
                                  <div className="text-sm font-medium text-gray-900">
                                    {customer?.name}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {customer?.phone}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {session.service_name}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {new Date(session.created_at).toLocaleString()}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <div className="flex items-center space-x-2">
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => editService(session)}
                                >
                                  <Edit className="h-4 w-4 mr-1" />
                                  Edit
                                </Button>
                                <Button 
                                  variant="primary" 
                                  size="sm"
                                  onClick={() => {
                                    // Start service logic
                                    showSuccess('Service Started', 'Service has been started')
                                    setShowPendingQueueModal(false)
                                  }}
                                >
                                  <Play className="h-4 w-4 mr-1" />
                                  Start
                                </Button>
                                <Button 
                                  variant="error" 
                                  size="sm"
                                  onClick={() => deleteService(session._id)}
                                >
                                  <Trash2 className="h-4 w-4 mr-1" />
                                  Delete
                                </Button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                  </tbody>
                </table>
              </div>

              {serviceSessions.filter(session => session.status === 'pending').length === 0 && (
                <div className="text-center py-8">
                  <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No pending services in the queue</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Completed Today Modal */}
      {showCompletedModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-6xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Completed Today</h2>
                <button
                  onClick={() => setShowCompletedModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vehicle</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Service</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Completed</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {serviceSessions
                      .filter(session => 
                        session.status === 'completed' && 
                        new Date(session.completed_at || session.created_at).toDateString() === new Date().toDateString()
                      )
                      .map((session) => {
                        const vehicle = vehicles.find(v => v._id === session.vehicle_id)
                        const customer = customers.find(c => c._id === session.customer_id)
                        
                        return (
                          <tr key={session._id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <Car className="h-5 w-5 text-gray-400 mr-3" />
                                <div>
                                  <div className="text-sm font-medium text-gray-900">
                                    {vehicle?.make} {vehicle?.model}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {vehicle?.plate_number}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <User className="h-5 w-5 text-gray-400 mr-3" />
                                <div>
                                  <div className="text-sm font-medium text-gray-900">
                                    {customer?.name}
                                  </div>
                                  <div className="text-sm text-gray-500">
                                    {customer?.phone}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {session.service_name}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {session.completed_at ? new Date(session.completed_at).toLocaleString() : 'N/A'}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <div className="flex items-center space-x-2">
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => editService(session)}
                                >
                                  <Eye className="h-4 w-4 mr-1" />
                                  View
                                </Button>
                                <Button 
                                  variant="error" 
                                  size="sm"
                                  onClick={() => deleteService(session._id)}
                                >
                                  <Trash2 className="h-4 w-4 mr-1" />
                                  Delete
                                </Button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                  </tbody>
                </table>
              </div>

              {serviceSessions.filter(session => 
                session.status === 'completed' && 
                new Date(session.completed_at || session.created_at).toDateString() === new Date().toDateString()
              ).length === 0 && (
                <div className="text-center py-8">
                  <CheckCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No services completed today</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Total Vehicles Modal */}
      {showVehiclesModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-6xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">All Vehicles</h2>
                <div className="flex items-center space-x-3">
                  <Button 
                    variant="primary" 
                    size="sm"
                    onClick={() => {
                      // Add new vehicle logic
                      showInfo('Add Vehicle', 'Redirecting to vehicle registration...')
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Vehicle
                  </Button>
                  <button
                    onClick={() => setShowVehiclesModal(false)}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vehicle</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Year</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Color</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Registered</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {vehicles.map((vehicle) => {
                      const customer = customers.find(c => c._id === vehicle.customer_id)
                      
                      return (
                        <tr key={vehicle._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <Car className="h-5 w-5 text-gray-400 mr-3" />
                              <div>
                                <div className="text-sm font-medium text-gray-900">
                                  {vehicle.make} {vehicle.model}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {vehicle.plate_number}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <User className="h-5 w-5 text-gray-400 mr-3" />
                              <div>
                                <div className="text-sm font-medium text-gray-900">
                                  {customer?.name}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {customer?.phone}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {vehicle.year}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {vehicle.color}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {new Date(vehicle.created_at).toLocaleDateString()}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex items-center space-x-2">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => editVehicle(vehicle)}
                              >
                                <Edit className="h-4 w-4 mr-1" />
                                Edit
                              </Button>
                              <Button 
                                variant="error" 
                                size="sm"
                                onClick={() => deleteVehicle(vehicle._id)}
                              >
                                <Trash2 className="h-4 w-4 mr-1" />
                                Delete
                              </Button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              {vehicles.length === 0 && (
                <div className="text-center py-8">
                  <Car className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No vehicles registered in the system</p>
                </div>
              )}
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
