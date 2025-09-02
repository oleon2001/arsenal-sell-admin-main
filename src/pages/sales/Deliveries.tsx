import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { 
  Truck, 
  Package, 
  Clock, 
  CheckCircle,
  XCircle,
  MapPin,
  User,
} from 'lucide-react'
import DataTable from '@/components/tables/DataTable'
import Badge from '@/components/ui/Badge'
import LiveMap from '@/components/map/LiveMap'
import { AdminService } from '@/services/adminService'
import { formatDate, formatCurrency, getStatusColor } from '@/lib/utils'
import type { ColumnDef } from '@tanstack/react-table'
import type { Delivery } from '@/types'

const Deliveries: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState<'pending' | 'completed'>('pending')

  // Fetch deliveries
  const { data: deliveriesData, isLoading } = useQuery({
    queryKey: ['deliveries', selectedTab],
    queryFn: () => AdminService.getDeliveries({
      status: selectedTab === 'pending' ? ['PENDING', 'PARTIAL'] : ['DELIVERED'],
    }),
  })

  const columns: ColumnDef<Delivery>[] = [
    {
      accessorKey: 'order.id',
      header: 'Pedido',
      cell: ({ row }) => (
        <div className="font-mono text-sm">
          #{(row.original.order?.id || '').slice(-8)}
        </div>
      ),
    },
    {
      accessorKey: 'order.customer.name',
      header: 'Cliente',
      cell: ({ row }) => (
        <div>
          <div className="font-medium text-gray-900">
            {row.original.order?.customer?.name || 'N/A'}
          </div>
          {row.original.order?.customer?.address && (
            <div className="text-sm text-gray-500 truncate max-w-xs">
              {row.original.order.customer.address}
            </div>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Estado',
      cell: ({ getValue }) => (
        <Badge variant={getStatusColor(getValue() as string) as any}>
          {getValue() as string}
        </Badge>
      ),
    },
    {
      accessorKey: 'order.grand_total',
      header: 'Total',
      cell: ({ row }) => (
        <div className="font-medium text-right">
          {formatCurrency(row.original.order?.grand_total || 0)}
        </div>
      ),
    },
    {
      accessorKey: 'delivered_at',
      header: 'Entregado',
      cell: ({ getValue }) => {
        const date = getValue() as string
        return date ? formatDate(date, 'time') : '-'
      },
    },
    {
      id: 'actions',
      header: 'Acciones',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
            Ver Detalles
          </button>
          {row.original.status === 'PENDING' && (
            <button className="text-green-600 hover:text-green-700 text-sm font-medium">
              Marcar Entregado
            </button>
          )}
        </div>
      ),
    },
  ]

  const pendingDeliveries = deliveriesData?.data.filter(d => 
    d.status === 'PENDING' || d.status === 'PARTIAL'
  ) || []
  
  const completedDeliveries = deliveriesData?.data.filter(d => 
    d.status === 'DELIVERED'
  ) || []

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Entregas</h1>
          <p className="text-gray-600">
            Gestión de entregas y seguimiento de pedidos
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Pendientes</p>
              <p className="text-2xl font-bold text-gray-900">
                {pendingDeliveries.length}
              </p>
            </div>
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">En Ruta</p>
              <p className="text-2xl font-bold text-gray-900">8</p>
            </div>
            <div className="p-2 bg-blue-100 rounded-lg">
              <Truck className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Entregadas Hoy</p>
              <p className="text-2xl font-bold text-gray-900">15</p>
            </div>
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Eficiencia</p>
              <p className="text-2xl font-bold text-gray-900">94%</p>
            </div>
            <div className="p-2 bg-purple-100 rounded-lg">
              <Package className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Map view */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Entregas en Tiempo Real
          </h2>
        </div>
        <div className="p-6">
          <LiveMap 
            height="300px"
            userIds={[]} // Filter for delivery users
            showTrails={true}
          />
        </div>
      </div>

      {/* Deliveries table */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Lista de Entregas
            </h2>
            
            {/* Tab switcher */}
            <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
              <button
                onClick={() => setSelectedTab('pending')}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                  selectedTab === 'pending'
                    ? 'bg-white text-gray-900 shadow'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Pendientes ({pendingDeliveries.length})
              </button>
              <button
                onClick={() => setSelectedTab('completed')}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                  selectedTab === 'completed'
                    ? 'bg-white text-gray-900 shadow'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Completadas ({completedDeliveries.length})
              </button>
            </div>
          </div>
        </div>
        
        <div className="p-6">
          <DataTable
            data={selectedTab === 'pending' ? pendingDeliveries : completedDeliveries}
            columns={columns}
            isLoading={isLoading}
            searchPlaceholder="Buscar entregas..."
          />
        </div>
      </div>
    </div>
  )
}

export default Deliveries