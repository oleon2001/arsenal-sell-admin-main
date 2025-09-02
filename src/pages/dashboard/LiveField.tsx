import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { 
  Users, 
  MapPin, 
  Clock, 
  Activity,
  Filter,
  RefreshCw,
} from 'lucide-react'
import LiveMap from '@/components/map/LiveMap'
import DataTable from '@/components/tables/DataTable'
import { AdminService } from '@/services/adminService'
import { useRealtimeLocations } from '@/hooks/useRealtimeLocations'
import { formatDate, formatDistance, getRoleColor } from '@/lib/utils'
import type { ColumnDef } from '@tanstack/react-table'
import type { TrackingLocation, UserProfile } from '@/types'

const LiveField: React.FC = () => {
  const [selectedUsers, setSelectedUsers] = useState<string[]>([])
  const [showFilters, setShowFilters] = useState(false)

  // Fetch active users
  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ['users', 'active'],
    queryFn: () => AdminService.getUsers({ 
      page: 0, 
      limit: 100,
      // Add filter for active users only
    }),
  })

  // Get real-time locations
  const { locations, isLoading: locationsLoading, refresh } = useRealtimeLocations(
    selectedUsers.length > 0 ? selectedUsers : undefined
  )

  // Fetch customers for map
  const { data: customers } = useQuery({
    queryKey: ['customers'],
    queryFn: () => AdminService.getCustomers({ page: 0, limit: 1000 }),
  })

  const tableColumns: ColumnDef<TrackingLocation>[] = [
    {
      accessorKey: 'user.full_name',
      header: 'Usuario',
      cell: ({ row }) => (
        <div className="flex items-center space-x-3">
          <div 
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: getRoleColor(row.original.user?.role || 'VENDEDOR') }}
          />
          <div>
            <div className="font-medium text-gray-900">
              {row.original.user?.full_name || 'Usuario'}
            </div>
            <div className="text-sm text-gray-500">
              {row.original.user?.role}
            </div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'at',
      header: 'Última Ubicación',
      cell: ({ getValue }) => formatDate(getValue() as string, 'time'),
    },
    {
      accessorKey: 'point.coordinates',
      header: 'Coordenadas',
      cell: ({ getValue }) => {
        const coords = getValue() as [number, number]
        return (
          <div className="text-sm">
            <div>{coords[1].toFixed(6)}</div>
            <div className="text-gray-500">{coords[0].toFixed(6)}</div>
          </div>
        )
      },
    },
    {
      accessorKey: 'accuracy_m',
      header: 'Precisión',
      cell: ({ getValue }) => {
        const accuracy = getValue() as number
        return accuracy ? formatDistance(accuracy) : 'N/A'
      },
    },
    {
      accessorKey: 'speed_m_s',
      header: 'Velocidad',
      cell: ({ getValue }) => {
        const speed = getValue() as number
        return speed ? `${Math.round(speed * 3.6)} km/h` : '0 km/h'
      },
    },
  ]

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Campo en Vivo</h1>
          <p className="text-gray-600">
            Seguimiento en tiempo real del equipo de ventas
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <Filter className="w-4 h-4 mr-2" />
            Filtros
          </button>
          
          <button
            onClick={refresh}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Actualizar
          </button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Usuarios
              </label>
              <select 
                multiple
                value={selectedUsers}
                onChange={(e) => setSelectedUsers(Array.from(e.target.selectedOptions, option => option.value))}
                className="w-full border border-gray-300 rounded-lg p-2 text-sm"
              >
                {users?.data.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.full_name} ({user.role})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Stats summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">En Campo</p>
              <p className="text-xl font-bold text-gray-900">
                {locations.length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <Activity className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Activos</p>
              <p className="text-xl font-bold text-gray-900">
                {locations.filter(l => 
                  new Date(l.at).getTime() > Date.now() - 5 * 60 * 1000
                ).length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <MapPin className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Promedio Precisión</p>
              <p className="text-xl font-bold text-gray-900">
                {locations.length > 0 
                  ? Math.round(locations.reduce((acc, l) => acc + (l.accuracy_m || 0), 0) / locations.length)
                  : 0}m
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Clock className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Última Actualización</p>
              <p className="text-xl font-bold text-gray-900">
                {locations.length > 0 
                  ? Math.round((Date.now() - new Date(locations[0].at).getTime()) / 60000)
                  : 0} min
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Locations table */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Ubicaciones del Equipo
          </h2>
        </div>
        <div className="p-6">
          <DataTable
            data={locations}
            columns={tableColumns}
            searchPlaceholder="Buscar por usuario..."
            isLoading={locationsLoading}
          />
        </div>
      </div>
    </div>
  )
}

export default LiveField