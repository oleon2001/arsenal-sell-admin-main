import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  Plus, 
  MapPin, 
  Users, 
  Target,
  Edit,
  Trash2,
  Layers,
} from 'lucide-react'
import DataTable from '@/components/tables/DataTable'
import Modal from '@/components/ui/Modal'
import Badge from '@/components/ui/Badge'
import LiveMap from '@/components/map/LiveMap'
import { AdminService } from '@/services/adminService'
import { formatDate } from '@/lib/utils'
import type { ColumnDef } from '@tanstack/react-table'
import type { Zone, Customer, UserProfile } from '@/types'
import toast from 'react-hot-toast'

interface Zone {
  id: string
  name: string
  description?: string
  color: string
  customers_count: number
  users_count: number
  created_at: string
  customers?: Customer[]
  users?: UserProfile[]
}

const Zones: React.FC = () => {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [isZoneModalOpen, setIsZoneModalOpen] = useState(false)
  const [editingZone, setEditingZone] = useState<Zone | null>(null)
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null)

  // Mock data - replace with real API calls
  const zones: Zone[] = [
    {
      id: '1',
      name: 'Zona Norte',
      description: 'Área metropolitana norte',
      color: '#3B82F6',
      customers_count: 25,
      users_count: 3,
      created_at: new Date().toISOString(),
    },
    {
      id: '2',
      name: 'Zona Sur',
      description: 'Área metropolitana sur',
      color: '#10B981',
      customers_count: 18,
      users_count: 2,
      created_at: new Date().toISOString(),
    },
    {
      id: '3',
      name: 'Centro',
      description: 'Zona centro histórico',
      color: '#F59E0B',
      customers_count: 12,
      users_count: 1,
      created_at: new Date().toISOString(),
    },
  ]

  // Fetch customers
  const { data: customersData } = useQuery({
    queryKey: ['customers', 'for-zones'],
    queryFn: () => AdminService.getCustomers({ page: 0, limit: 1000 }),
  })

  // Fetch users
  const { data: usersData } = useQuery({
    queryKey: ['users', 'for-zones'],
    queryFn: () => AdminService.getUsers({ page: 0, limit: 1000 }),
  })

  const handleEditZone = (zone: Zone) => {
    setEditingZone(zone)
    setIsZoneModalOpen(true)
  }

  const handleDeleteZone = async (zoneId: string) => {
    if (window.confirm('¿Estás seguro de eliminar esta zona?')) {
      // Implement delete zone logic
      toast.success('Zona eliminada')
    }
  }

  const handleAssignCustomers = async (zoneId: string, customerIds: string[]) => {
    try {
      // Implement customer assignment logic
      toast.success('Clientes asignados a la zona')
      queryClient.invalidateQueries({ queryKey: ['zones'] })
    } catch (error) {
      toast.error('Error al asignar clientes')
    }
  }

  const columns: ColumnDef<Zone>[] = [
    {
      accessorKey: 'name',
      header: 'Zona',
      cell: ({ row }) => (
        <div className="flex items-center space-x-3">
          <div 
            className="w-4 h-4 rounded-full"
            style={{ backgroundColor: row.original.color }}
          />
          <div>
            <div className="font-medium text-gray-900">{row.original.name}</div>
            {row.original.description && (
              <div className="text-sm text-gray-500">{row.original.description}</div>
            )}
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'customers_count',
      header: 'Clientes',
      cell: ({ getValue }) => (
        <div className="flex items-center space-x-2">
          <MapPin className="w-4 h-4 text-gray-400" />
          <span>{getValue() as number}</span>
        </div>
      ),
    },
    {
      accessorKey: 'users_count',
      header: 'Usuarios',
      cell: ({ getValue }) => (
        <div className="flex items-center space-x-2">
          <Users className="w-4 h-4 text-gray-400" />
          <span>{getValue() as number}</span>
        </div>
      ),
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
            onClick={() => setSelectedZone(row.original)}
            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
          >
            Ver
          </button>
          <button
            onClick={() => handleEditZone(row.original)}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            Editar
          </button>
          <button
            onClick={() => handleDeleteZone(row.original.id)}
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
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Zonas</h1>
          <p className="text-gray-600">
            Organiza tu territorio en zonas para optimizar la cobertura
          </p>
        </div>
        
        <button
          onClick={() => {
            setEditingZone(null)
            setIsZoneModalOpen(true)
          }}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nueva Zona
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Zonas</p>
              <p className="text-2xl font-bold text-gray-900">{zones.length}</p>
            </div>
            <Layers className="w-8 h-8 text-primary-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Clientes Asignados</p>
              <p className="text-2xl font-bold text-gray-900">
                {zones.reduce((acc, zone) => acc + zone.customers_count, 0)}
              </p>
            </div>
            <MapPin className="w-8 h-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Usuarios Asignados</p>
              <p className="text-2xl font-bold text-gray-900">
                {zones.reduce((acc, zone) => acc + zone.users_count, 0)}
              </p>
            </div>
            <Users className="w-8 h-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Sin Asignar</p>
              <p className="text-2xl font-bold text-gray-900">
                {(customersData?.count || 0) - zones.reduce((acc, zone) => acc + zone.customers_count, 0)}
              </p>
            </div>
            <Target className="w-8 h-8 text-yellow-600" />
          </div>
        </div>
      </div>

      {/* Map view */}
      {selectedZone && (
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Zona: {selectedZone.name}
              </h2>
              <button
                onClick={() => setSelectedZone(null)}
                className="text-gray-400 hover:text-gray-500"
              >
                ✕
              </button>
            </div>
          </div>
          <div className="p-6">
            <LiveMap 
              height="400px"
              customers={selectedZone.customers || []}
              userIds={selectedZone.users?.map(u => u.id) || []}
            />
          </div>
        </div>
      )}

      {/* Zones table */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Lista de Zonas
            </h2>
            <input
              type="text"
              placeholder="Buscar zonas..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>
        
        <div className="p-6">
          <DataTable
            data={zones.filter(zone => 
              zone.name.toLowerCase().includes(search.toLowerCase()) ||
              zone.description?.toLowerCase().includes(search.toLowerCase())
            )}
            columns={columns}
            isLoading={false}
          />
        </div>
      </div>

      {/* Zone modal */}
      <Modal
        isOpen={isZoneModalOpen}
        onClose={() => {
          setIsZoneModalOpen(false)
          setEditingZone(null)
        }}
        title={editingZone ? 'Editar Zona' : 'Nueva Zona'}
        size="lg"
      >
        <ZoneForm
          zone={editingZone}
          customers={customersData?.data || []}
          users={usersData?.data || []}
          onClose={() => {
            setIsZoneModalOpen(false)
            setEditingZone(null)
          }}
          onSave={() => {
            setIsZoneModalOpen(false)
            setEditingZone(null)
          }}
        />
      </Modal>
    </div>
  )
}

const ZoneForm: React.FC<{
  zone?: Zone | null
  customers: Customer[]
  users: UserProfile[]
  onClose: () => void
  onSave: () => void
}> = ({ zone, customers, users, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: zone?.name || '',
    description: zone?.description || '',
    color: zone?.color || '#3B82F6',
    customer_ids: zone?.customers?.map(c => c.id) || [],
    user_ids: zone?.users?.map(u => u.id) || [],
  })

  const [isLoading, setIsLoading] = useState(false)

  const colorOptions = [
    { name: 'Azul', value: '#3B82F6' },
    { name: 'Verde', value: '#10B981' },
    { name: 'Amarillo', value: '#F59E0B' },
    { name: 'Rojo', value: '#EF4444' },
    { name: 'Púrpura', value: '#8B5CF6' },
    { name: 'Rosa', value: '#EC4899' },
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Implement zone creation/update logic
      toast.success(zone ? 'Zona actualizada' : 'Zona creada')
      onSave()
    } catch (error) {
      toast.error('Error al guardar zona')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nombre de la Zona *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="Zona Norte"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Color
          </label>
          <div className="flex space-x-2">
            {colorOptions.map((color) => (
              <button
                key={color.value}
                type="button"
                onClick={() => setFormData({ ...formData, color: color.value })}
                className={`w-8 h-8 rounded-full border-2 ${
                  formData.color === color.value ? 'border-gray-900' : 'border-gray-300'
                }`}
                style={{ backgroundColor: color.value }}
                title={color.name}
              />
            ))}
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Descripción
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          placeholder="Descripción de la zona..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Clientes Asignados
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

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Usuarios Asignados
        </label>
        <div className="max-h-32 overflow-y-auto border border-gray-300 rounded-lg p-3">
          {users.filter(u => ['VENDEDOR', 'REPARTIDOR', 'SUPERVISOR'].includes(u.role)).map((user) => (
            <label key={user.id} className="flex items-center space-x-2 py-1">
              <input
                type="checkbox"
                checked={formData.user_ids.includes(user.id)}
                onChange={(e) => {
                  if (e.target.checked) {
                    setFormData({
                      ...formData,
                      user_ids: [...formData.user_ids, user.id]
                    })
                  } else {
                    setFormData({
                      ...formData,
                      user_ids: formData.user_ids.filter(id => id !== user.id)
                    })
                  }
                }}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <span className="text-sm text-gray-700">
                {user.full_name} ({user.role})
              </span>
            </label>
          ))}
        </div>
        <p className="mt-1 text-xs text-gray-500">
          Seleccionados: {formData.user_ids.length} usuarios
        </p>
      </div>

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
          {isLoading ? 'Guardando...' : 'Guardar'}
        </button>
      </div>
    </form>
  )
}

export default Zones