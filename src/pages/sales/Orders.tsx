import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { 
  Filter, 
  Download, 
  ShoppingCart,
  Calendar,
  User,
  DollarSign,
} from 'lucide-react'
import DataTable from '@/components/tables/DataTable'
import Badge from '@/components/ui/Badge'
import { AdminService } from '@/services/adminService'
import { ReportingService } from '@/services/reportingService'
import { formatDate, formatCurrency, getStatusColor } from '@/lib/utils'
import { useFiltersStore } from '@/state/slices/filtersSlice'
import type { ColumnDef } from '@tanstack/react-table'
import type { Order } from '@/types'
import toast from 'react-hot-toast'

const Orders: React.FC = () => {
  const navigate = useNavigate()
  const [page, setPage] = useState(0)
  const { dateRange, users, statuses } = useFiltersStore()

  // Fetch orders
  const { data: ordersData, isLoading } = useQuery({
    queryKey: ['orders', page, dateRange, users, statuses],
    queryFn: () => AdminService.getOrders({
      page,
      limit: 25,
      date_from: dateRange.start,
      date_to: dateRange.end,
      user_ids: users.length > 0 ? users : undefined,
      statuses: statuses.length > 0 ? statuses : undefined,
    }),
  })

  const handleExportExcel = async () => {
    try {
      if (!ordersData?.data.length) {
        toast.error('No hay datos para exportar')
        return
      }

      await ReportingService.exportOrdersToExcel(
        ordersData.data,
        `pedidos_${new Date().toISOString().split('T')[0]}.xlsx`
      )
      toast.success('Archivo exportado exitosamente')
    } catch (error) {
      toast.error('Error al exportar archivo')
    }
  }

  const columns: ColumnDef<Order>[] = [
    {
      accessorKey: 'id',
      header: 'Pedido',
      cell: ({ getValue }) => (
        <div className="font-mono text-sm">
          #{(getValue() as string).slice(-8)}
        </div>
      ),
    },
    {
      accessorKey: 'customer.name',
      header: 'Cliente',
      cell: ({ row }) => (
        <div>
          <div className="font-medium text-gray-900">
            {row.original.customer?.name || 'N/A'}
          </div>
          {row.original.customer?.code && (
            <div className="text-sm text-gray-500">
              {row.original.customer.code}
            </div>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'user.full_name',
      header: 'Vendedor',
      cell: ({ row }) => row.original.user?.full_name || 'N/A',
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
      cell: ({ getValue }) => (
        <div className="font-medium text-right">
          {formatCurrency(getValue() as number)}
        </div>
      ),
    },
    {
      accessorKey: 'created_at',
      header: 'Fecha',
      cell: ({ getValue }) => formatDate(getValue() as string, 'short'),
    },
    {
      id: 'actions',
      header: 'Acciones',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => navigate(`/sales/orders/${row.original.id}`)}
            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
          >
            Ver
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
          <h1 className="text-2xl font-bold text-gray-900">Pedidos</h1>
          <p className="text-gray-600">
            Gestión de pedidos de ventas
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={handleExportExcel}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {[
          { label: 'Total Pedidos', value: ordersData?.count || 0, icon: ShoppingCart, color: 'bg-blue-100 text-blue-600' },
          { label: 'Borradores', value: ordersData?.data.filter(o => o.status === 'DRAFT').length || 0, icon: Calendar, color: 'bg-gray-100 text-gray-600' },
          { label: 'Enviados', value: ordersData?.data.filter(o => o.status === 'SENT').length || 0, icon: Calendar, color: 'bg-yellow-100 text-yellow-600' },
          { label: 'Aprobados', value: ordersData?.data.filter(o => o.status === 'APPROVED').length || 0, icon: Calendar, color: 'bg-green-100 text-green-600' },
          { label: 'Total Ventas', value: formatCurrency(ordersData?.data.reduce((sum, order) => sum + order.grand_total, 0) || 0), icon: DollarSign, color: 'bg-purple-100 text-purple-600' },
        ].map((stat, index) => (
          <div key={index} className="bg-white p-4 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{stat.label}</p>
                <p className="text-xl font-bold text-gray-900">{stat.value}</p>
              </div>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Fecha Desde
            </label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => useFiltersStore.getState().setDateRange(e.target.value, dateRange.end)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Fecha Hasta
            </label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => useFiltersStore.getState().setDateRange(dateRange.start, e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Estado
            </label>
            <select
              multiple
              value={statuses}
              onChange={(e) => useFiltersStore.getState().setStatuses(
                Array.from(e.target.selectedOptions, option => option.value as any)
              )}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="DRAFT">Borrador</option>
              <option value="SENT">Enviado</option>
              <option value="APPROVED">Aprobado</option>
              <option value="REJECTED">Rechazado</option>
              <option value="DELIVERED">Entregado</option>
              <option value="CANCELLED">Cancelado</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              type="button"
              onClick={() => useFiltersStore.getState().resetFilters()}
              className="w-full px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Limpiar Filtros
            </button>
          </div>
        </div>
      </div>

      {/* Orders table */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Lista de Pedidos
          </h2>
        </div>
        
        <div className="p-6">
          <DataTable
            data={ordersData?.data || []}
            columns={columns}
            isLoading={isLoading}
            searchPlaceholder="Buscar pedidos..."
          />
        </div>
      </div>
    </div>
  )
}

export default Orders
