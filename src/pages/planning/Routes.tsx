import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  Plus, 
  MapPin, 
  Calendar, 
  User, 
  Clock,
  Edit,
  Trash2,
  Route as RouteIcon,
  Navigation,
} from 'lucide-react'
import DataTable from '@/components/tables/DataTable'
import Modal from '@/components/ui/Modal'
import Badge from '@/components/ui/Badge'
import LiveMap from '@/components/map/LiveMap'
import { AdminService } from '@/services/adminService'
import { PlanningService } from '@/services/planningService'
import { formatDate } from '@/lib/utils'
import { useRoutePlanner } from '@/hooks/useRoutePlanner'
import type { ColumnDef } from '@tanstack/react-table'
import type { RoutePlan, Customer, UserProfile } from '@/types'
import toast from 'react-hot-toast'

const Routing: React.FC = () => {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(0)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [isRouteModalOpen, setIsRouteModalOpen] = useState(false)
  const [editingRoute, setEditingRoute] = useState<RoutePlan | null>(null)
  const [selectedRoute, setSelectedRoute] = useState<RoutePlan | null>(null)

  const { optimizeRoute, isOptimizing } = useRoutePlanner()

  // Fetch routes
  const { data: routesData, isLoading } = useQuery({
    queryKey: ['routes', page, selectedDate],
    queryFn: () => AdminService.getRoutes({
      page,
      limit: 25,
      date: selectedDate,
    }),
  })

  // Fetch users for route assignment
  const { data: usersData } = useQuery({
    queryKey: ['users', 'for-routes'],
    queryFn: () => AdminService.getUsers({ page: 0, limit: 1000 }),
  })

  // Fetch customers for route creation
  const { data: customersData } = useQuery({
    queryKey: ['customers', 'for-routes'],
    queryFn: () => AdminService.getCustomers({ page: 0, limit: 1000 }),
  })

  // Delete route mutation
  const deleteRouteMutation = useMutation({
    mutationFn: (routeId: string) => AdminService.deleteRoute(routeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['routes'] })
      toast.success('Ruta eliminada')
    },
    onError: () => {
      toast.error('Error al eliminar ruta')
    },
  })

  const handleEditRoute = (route: RoutePlan) => {
    setEditingRoute(route)
    setIsRouteModalOpen(true)
  }

  const handleDeleteRoute = async (routeId: string) => {
    if (window.confirm('¿Estás seguro de eliminar esta ruta?')) {
      deleteRouteMutation.mutate(routeId)
    }
  }

  const handleOptimizeRoute = async (route: RoutePlan) => {
    try {
      if (!route.stops?.length) {
        toast.error('La ruta no tiene paradas para optimizar')
        return
      }

      const customers = route.stops.map(stop => stop.customer!).filter(Boolean)
      const optimized = await optimizeRoute(customers)
      
      // Update route with optimized order
      await AdminService.updateRoute(route.id, {
        stops: optimized.map((customer, index) => ({
          customer_id: customer.id,
          sequence: index + 1,
          planned_time: new Date(
            new Date(`${route.date}T08:00:00`).getTime() + 
            (index * 30 * 60 * 1000) // 30 minutes per stop
          ).toISOString(),
        }))
      })

      queryClient.invalidateQueries({ queryKey: ['routes'] })
      toast.success('Ruta optimizada correctamente')
    } catch (error) {
      toast.error('Error al optimizar ruta')
    }
  }

  const columns: ColumnDef<RoutePlan>[] = [
    {
      accessorKey: 'name',
      header: 'Nombre',
      cell: ({ row }) => (
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
            <RouteIcon className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <div className="font-medium text-gray-900">{row.original.name}</div>
            <div className="text-sm text-gray-500">
              {row.original.stops?.length || 0} paradas
            </div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'date',
      header: 'Fecha',
      cell: ({ getValue }) => formatDate(getValue() as string, 'short'),
    },
    {
      accessorKey: 'owner.full_name',
      header: 'Asignado a',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <User className="w-4 h-4 text-gray-400" />
          <span>{row.original.owner?.full_name || 'Sin asignar'}</span>
        </div>
      ),
    },
    {
      id: 'progress',
      header: 'Progreso',
      cell: ({ row }) => {
        const completedStops = row.original.stops?.filter(stop => stop.completed).length || 0
        const totalStops = row.original.stops?.length || 0
        const progress = totalStops > 0 ? Math.round((completedStops / totalStops) * 100) : 0
        
        return (
          <div className="flex items-center space-x-2">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-primary-500 h-2 rounded-full transition-all" 
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-sm text-gray-500 min-w-max">{progress}%</span>
          </div>
        )
      },
    },
    {
      accessorKey: 'created_at',
      header: 'Creado',
      cell: ({ getValue }) => formatDate(getValue() as string, 'short'),
    },
    {
      id: 'actions',
      header: 'Acciones',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setSelectedRoute(row.original)}
            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
          >
            Ver
          </button>
          <button
            onClick={() => handleOptimizeRoute(row.original)}
            className="text-green-600 hover:text-green-700 text-sm font-medium"
          >
            Optimizar
          </button>
          <button
            onClick={() => handleEditRoute(row.original)}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            Editar
          </button>
          <button
            onClick={() => handleDeleteRoute(row.original.id)}
            className="text-red-600 hover:text-red-700 text-sm font-medium"
          >
            Eliminar
          </button>
        </div>
      ),
    },
  ]

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Planificación de Rutas</h1>
          <p className="text-gray-600">
            Gestiona y optimiza las rutas de tu equipo
          </p>
        </div>
        
        <button
          onClick={() => {
            setEditingRoute(null)
            setIsRouteModalOpen(true)
          }}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nueva Ruta
        </button>
      </div>

      {/* Date filter */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex items-center space-x-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Fecha
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Rutas del Día</p>
              <p className="text-2xl font-bold text-gray-900">
                {routesData?.count || 0}
              </p>
            </div>
            <RouteIcon className="w-8 h-8 text-primary-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Paradas Totales</p>
              <p className="text-2xl font-bold text-gray-900">
                {routesData?.data.reduce((acc, route) => acc + (route.stops?.length || 0), 0) || 0}
              </p>
            </div>
            <MapPin className="w-8 h-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">En Progreso</p>
              <p className="text-2xl font-bold text-gray-900">
                {routesData?.data.filter(route => {
                  const completedStops = route.stops?.filter(stop => stop.completed).length || 0
                  const totalStops = route.stops?.length || 0
                  return completedStops > 0 && completedStops < totalStops
                }).length || 0}
              </p>
            </div>
            <Clock className="w-8 h-8 text-yellow-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Completadas</p>
              <p className="text-2xl font-bold text-gray-900">
                {routesData?.data.filter(route => {
                  const completedStops = route.stops?.filter(stop => stop.completed).length || 0
                  const totalStops = route.stops?.length || 0
                  return totalStops > 0 && completedStops === totalStops
                }).length || 0}
              </p>
            </div>
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <RouteIcon className="w-5 h-5 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Map view */}
      {selectedRoute && (
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Ruta: {selectedRoute.name}
              </h2>
              <button
                onClick={() => setSelectedRoute(null)}
                className="text-gray-400 hover:text-gray-500"
              >
                ✕
              </button>
            </div>
          </div>
          <div className="p-6">
            <LiveMap 
              height="400px"
              customers={selectedRoute.stops?.map(stop => stop.customer!).filter(Boolean) || []}
              userIds={selectedRoute.owner_id ? [selectedRoute.owner_id] : []}
              showTrails={true}
            />
          </div>
        </div>
      )}

      {/* Routes table */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Lista de Rutas
          </h2>
        </div>
        
        <div className="p-6">
          <DataTable
            data={routesData?.data || []}
            columns={columns}
            isLoading={isLoading}
            searchPlaceholder="Buscar rutas..."
          />
        </div>
      </div>

      {/* Route modal */}
      <Modal
        isOpen={isRouteModalOpen}
        onClose={() => {
          setIsRouteModalOpen(false)
          setEditingRoute(null)
        }}
        title={editingRoute ? 'Editar Ruta' : 'Nueva Ruta'}
        size="lg"
      >
        <RouteForm
          route={editingRoute}
          users={usersData?.data || []}
          customers={customersData?.data || []}
          onClose={() => {
            setIsRouteModalOpen(false)
            setEditingRoute(null)
          }}
          onSave={() => {
            queryClient.invalidateQueries({ queryKey: ['routes'] })
            setIsRouteModalOpen(false)
            setEditingRoute(null)
          }}
        />
      </Modal>
    </div>
  )
}

const RouteForm: React.FC<{
  route?: RoutePlan | null
  users: UserProfile[]
  customers: Customer[]
  onClose: () => void
  onSave: () => void
}> = ({ route, users, customers, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: route?.name || '',
    date: route?.date || new Date().toISOString().split('T')[0],
    owner_id: route?.owner_id || '',
    customer_ids: route?.stops?.map(stop => stop.customer_id) || [],
  })

  const [isLoading, setIsLoading] = useState(false)
  const { createRoute } = useRoutePlanner()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (route) {
        await AdminService.updateRoute(route.id, {
          name: formData.name,
          date: formData.date,
          owner_id: formData.owner_id || undefined,
        })
        toast.success('Ruta actualizada')
      } else {
        const selectedCustomers = customers.filter(c => 
          formData.customer_ids.includes(c.id)
        )
        
        await createRoute(
          formData.name,
          formData.date,
          formData.owner_id,
          selectedCustomers
        )
        toast.success('Ruta creada y optimizada')
      }
      onSave()
    } catch (error) {
      toast.error('Error al guardar ruta')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nombre de la Ruta *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="Ruta Zona Norte"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Fecha *
          </label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Asignar a Usuario
        </label>
        <select
          value={formData.owner_id}
          onChange={(e) => setFormData({ ...formData, owner_id: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        >
          <option value="">Seleccionar usuario</option>
          {users.filter(u => ['VENDEDOR', 'REPARTIDOR'].includes(u.role)).map((user) => (
            <option key={user.id} value={user.id}>
              {user.full_name} ({user.role})
            </option>
          ))}
        </select>
      </div>

      {!route && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Clientes a Visitar
          </label>
          <div className="max-h-48 overflow-y-auto border border-gray-300 rounded-lg p-3">
            {customers.map((customer) => (
              <label key={customer.id} className="flex items-center space-x-2 py-1">
                <input
                  type="checkbox"
                  checked={formData.customer_ids.includes(customer.id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setFormData({
                        ...formData,
                        customer_ids: [...formData.customer_ids, customer.id]
                      })
                    } else {
                      setFormData({
                        ...formData,
                        customer_ids: formData.customer_ids.filter(id => id !== customer.id)
                      })
                    }
                  }}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <span className="text-sm text-gray-700">{customer.name}</span>
              </label>
            ))}
          </div>
          <p className="mt-1 text-xs text-gray-500">
            Seleccionados: {formData.customer_ids.length} clientes
          </p>
        </div>
      )}

      <div className="flex justify-end space-x-3 pt-4">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50"
        >
          {isLoading ? 'Guardando...' : route ? 'Actualizar' : 'Crear y Optimizar'}
        </button>
      </div>
    </form>
  )
}

export default Routing