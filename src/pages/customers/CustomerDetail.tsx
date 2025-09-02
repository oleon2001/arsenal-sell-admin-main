import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { 
  ArrowLeft, 
  Edit, 
  Phone, 
  Mail, 
  MapPin,
  Calendar,
  ShoppingCart,
  DollarSign,
  Clock,
  MoreVertical,
  User,    
} from 'lucide-react'
import DataTable from '@/components/tables/DataTable'
import LiveMap from '@/components/map/LiveMap'
import Badge from '@/components/ui/Badge'
import { AdminService } from '@/services/adminService'
import { formatDate, formatCurrency, getStatusColor, formatDistance } from '@/lib/utils'
import type { ColumnDef } from '@tanstack/react-table'
import type { Customer, Visit, Order } from '@/types'
import { APP_CONSTANTS } from '@/config/constants'

const CustomerDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<'info' | 'visits' | 'orders' | 'map'>('info')

  // Fetch customer details
  const { data: customer, isLoading } = useQuery({
    queryKey: ['customer', id],
    queryFn: () => AdminService.getCustomerById(id!),
    enabled: !!id,
  })

  // Fetch customer visits
  const { data: visitsData } = useQuery({
    queryKey: ['visits', 'customer', id],
    queryFn: () => AdminService.getVisits({ customer_id: id }),
    enabled: !!id,
  })

  // Fetch customer orders
  const { data: ordersData } = useQuery({
    queryKey: ['orders', 'customer', id],
    queryFn: () => AdminService.getOrders({ customer_id: id }),
    enabled: !!id,
  })

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  if (!customer) {
    return (
      <div className="p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Cliente no encontrado</h1>
          <button
            onClick={() => navigate('/customers')}
            className="mt-4 text-primary-600 hover:text-primary-700"
          >
            Volver a la lista
          </button>
        </div>
      </div>
    )
  }

  // ---- Helpers seguros para coordenadas ----
  const coords = Array.isArray(customer.location?.coordinates)
    ? customer.location!.coordinates as [number?, number?]
    : undefined

  const hasCoords =
    !!coords &&
    coords.length === 2 &&
    typeof coords[0] === 'number' &&
    typeof coords[1] === 'number'

  const lat = hasCoords ? (coords![1] as number) : undefined
  const lng = hasCoords ? (coords![0] as number) : undefined

  const visitsColumns: ColumnDef<Visit>[] = [
    {
      accessorKey: 'purpose',
      header: 'Propósito',
      cell: ({ getValue }) => (
        <Badge variant={getStatusColor(getValue() as string) as any}>
          {getValue() as string}
        </Badge>
      ),
    },
    {
      accessorKey: 'started_at',
      header: 'Fecha',
      cell: ({ getValue }) => formatDate(getValue() as string, 'time'),
    },
    {
      accessorKey: 'user.full_name',
      header: 'Usuario',
      cell: ({ row }) => row.original.user?.full_name || 'N/A',
    },
    {
      accessorKey: 'finished_at',
      header: 'Estado',
      cell: ({ getValue }) => (
        <Badge variant={getValue() ? 'success' : 'warning'}>
          {getValue() ? 'Completada' : 'En proceso'}
        </Badge>
      ),
    },
  ]

  const ordersColumns: ColumnDef<Order>[] = [
    {
      accessorKey: 'id',
      header: 'Pedido',
      cell: ({ getValue }) => `#${(getValue() as string).slice(-6)}`,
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
      accessorKey: 'grand_total',
      header: 'Total',
      cell: ({ getValue }) => formatCurrency(getValue() as number),
    },
    {
      accessorKey: 'created_at',
      header: 'Fecha',
      cell: ({ getValue }) => formatDate(getValue() as string, 'short'),
    },
  ]

  const tabs = [
    { id: 'info', label: 'Información', icon: User },
    { id: 'visits', label: 'Visitas', icon: MapPin },
    { id: 'orders', label: 'Pedidos', icon: ShoppingCart },
    { id: 'map', label: 'Mapa', icon: MapPin },
  ] as const

  const totalVentas = (ordersData?.data ?? []).reduce(
    (sum, order) => sum + (order?.grand_total ?? 0),
    0
  )

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/customers')}
            className="p-2 text-gray-400 hover:text-gray-500 rounded-lg hover:bg-gray-100"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{customer.name}</h1>
            <p className="text-gray-600">
              {customer.code ? `Código: ${customer.code}` : 'Sin código'}
            </p>
          </div>
        </div>
        
        <button
          onClick={() => navigate(`/customers/${id}/edit`)}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
        >
          <Edit className="w-4 h-4 mr-2" />
          Editar
        </button>
      </div>

      {/* Customer summary card */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Contact info */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Contacto</h3>
            <div className="space-y-3">
              {customer.email && (
                <div className="flex items-center space-x-2">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">{customer.email}</span>
                </div>
              )}
              {customer.phone && (
                <div className="flex items-center space-x-2">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">{customer.phone}</span>
                </div>
              )}
              {customer.address && (
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">{customer.address}</span>
                </div>
              )}
            </div>
          </div>

          {/* Stats */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Estadísticas</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Total Visitas</span>
                <span className="text-sm font-medium">{visitsData?.count ?? 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Total Pedidos</span>
                <span className="text-sm font-medium">{ordersData?.count ?? 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Total Ventas</span>
                <span className="text-sm font-medium">
                  {formatCurrency(totalVentas)}
                </span>
              </div>
            </div>
          </div>

          {/* Location */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Ubicación</h3>
            <div className="space-y-3">
              {hasCoords ? (
                <>
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-green-600">GPS Configurado</span>
                  </div>
                  <div className="text-xs text-gray-500">
                    Lat: {lat!.toFixed(6)}<br />
                    Lng: {lng!.toFixed(6)}
                  </div>
                  {typeof customer.geo_accuracy_m === 'number' && (
                    <div className="text-xs text-gray-500">
                      Precisión: {formatDistance(customer.geo_accuracy_m)}
                    </div>
                  )}
                </>
              ) : (
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-yellow-500" />
                  <span className="text-sm text-yellow-600">Sin GPS</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`
                  flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm
                  ${activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'info' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Información Detallada
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Fecha de Registro
                      </label>
                      <p className="mt-1 text-sm text-gray-900">
                        {formatDate(customer.created_at || '', 'long')}
                      </p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Última Actualización
                      </label>
                      <p className="mt-1 text-sm text-gray-900">
                        {formatDate(customer.updated_at || customer.created_at || '', 'long')}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Creado por
                      </label>
                      <p className="mt-1 text-sm text-gray-900">
                        {customer.created_by || 'Sistema'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'visits' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Historial de Visitas
                </h3>
                <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                  Nueva Visita
                </button>
              </div>
              <DataTable
                data={visitsData?.data || []}
                columns={visitsColumns}
                searchPlaceholder="Buscar visitas..."
              />
            </div>
          )}

          {activeTab === 'orders' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Historial de Pedidos
                </h3>
                <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                  Nuevo Pedido
                </button>
              </div>
              <DataTable
                data={(ordersData?.data ?? [])}
                columns={ordersColumns}
                searchPlaceholder="Buscar pedidos..."
              />
            </div>
          )}

          {activeTab === 'map' && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Ubicación del Cliente
              </h3>
              {hasCoords ? (
                <LiveMap
                  height="400px"
                  customers={[customer]}
                  center={{ lat: lat!, lng: lng! }}
                  zoom={16}
                />
              ) : (
                <div className="flex items-center justify-center h-64 bg-gray-100 rounded-lg">
                  <div className="text-center">
                    <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">No hay ubicación GPS configurada</p>
                    <button className="mt-2 text-primary-600 hover:text-primary-700 text-sm font-medium">
                      Configurar Ubicación
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default CustomerDetail