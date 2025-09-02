import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Shield, Filter, Download, Eye } from 'lucide-react'
import DataTable from '@/components/tables/DataTable'
import Badge from '@/components/ui/Badge'
import { AdminService } from '@/services/adminService'
import { formatDate } from '@/lib/utils'
import { useFiltersStore } from '@/state/slices/filtersSlice'
import type { ColumnDef } from '@tanstack/react-table'
import type { AuditLog } from '@/types'

const AuditLog: React.FC = () => {
  const [page, setPage] = useState(0)
  const [selectedAction, setSelectedAction] = useState<string>('')
  const [selectedEntity, setSelectedEntity] = useState<string>('')
  const { dateRange, users } = useFiltersStore()

  // Fetch audit logs
  const { data: auditData, isLoading } = useQuery({
    queryKey: ['audit-logs', page, selectedAction, selectedEntity, dateRange, users],
    queryFn: () => AdminService.getAuditLogs({
      page,
      limit: 25,
      action: selectedAction || undefined,
      entity: selectedEntity || undefined,
      date_from: dateRange.start,
      date_to: dateRange.end,
      user_ids: users.length > 0 ? users : undefined,
    }),
  })

  // Fetch users for filter
  const { data: usersData } = useQuery({
    queryKey: ['users', 'for-audit'],
    queryFn: () => AdminService.getUsers({ page: 0, limit: 1000 }),
  })

  const getActionColor = (action: string): 'success' | 'warning' | 'error' | 'info' | 'default' => {
    if (action.includes('CREATE')) return 'success'
    if (action.includes('UPDATE')) return 'warning'
    if (action.includes('DELETE')) return 'error'
    if (action.includes('LOGIN') || action.includes('LOGOUT')) return 'info'
    return 'default'
  }

  const getActionLabel = (action: string): string => {
    const labels: Record<string, string> = {
      'USER_LOGIN': 'Inicio de sesión',
      'USER_LOGOUT': 'Cierre de sesión',
      'USER_CREATED': 'Usuario creado',
      'USER_UPDATED': 'Usuario actualizado',
      'USER_DELETED': 'Usuario eliminado',
      'CUSTOMER_CREATED': 'Cliente creado',
      'CUSTOMER_UPDATED': 'Cliente actualizado',
      'CUSTOMER_DELETED': 'Cliente eliminado',
      'ORDER_CREATED': 'Pedido creado',
      'ORDER_UPDATED': 'Pedido actualizado',
      'VISIT_STARTED': 'Visita iniciada',
      'VISIT_COMPLETED': 'Visita completada',
      'PRODUCT_CREATED': 'Producto creado',
      'PRODUCT_UPDATED': 'Producto actualizado',
    }
    return labels[action] || action
  }

  const columns: ColumnDef<AuditLog>[] = [
    {
      accessorKey: 'created_at',
      header: 'Fecha/Hora',
      cell: ({ getValue }) => formatDate(getValue() as string, 'time'),
    },
    {
      accessorKey: 'actor.full_name',
      header: 'Usuario',
      cell: ({ row }) => (
        <div>
          <div className="font-medium text-gray-900">
            {row.original.actor?.full_name || 'Sistema'}
          </div>
          {row.original.actor?.role && (
            <div className="text-sm text-gray-500">
              {row.original.actor.role}
            </div>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'action',
      header: 'Acción',
      cell: ({ getValue }) => (
        <Badge variant={getActionColor(getValue() as string)}>
          {getActionLabel(getValue() as string)}
        </Badge>
      ),
    },
    {
      accessorKey: 'entity',
      header: 'Entidad',
      cell: ({ getValue }) => getValue() || 'N/A',
    },
    {
      accessorKey: 'entity_id',
      header: 'ID Entidad',
      cell: ({ getValue }) => {
        const id = getValue() as string
        return id ? `#${id.slice(-8)}` : 'N/A'
      },
    },
    {
      id: 'details',
      header: 'Detalles',
      cell: ({ row }) => (
        <button
          onClick={() => {
            // Show details modal
            console.log(row.original.details)
          }}
          className="text-primary-600 hover:text-primary-700 text-sm font-medium"
        >
          <Eye className="w-4 h-4 inline mr-1" />
          Ver
        </button>
      ),
    },
  ]

  const handleExport = async () => {
    try {
      // Implement export functionality
      const csvContent = auditData?.data.map(log => ({
        'Fecha': formatDate(log.created_at, 'time'),
        'Usuario': log.actor?.full_name || 'Sistema',
        'Acción': getActionLabel(log.action),
        'Entidad': log.entity || '',
        'ID Entidad': log.entity_id || '',
        'Detalles': JSON.stringify(log.details || {}),
      }))

      // Create and download CSV
      const csv = [
        Object.keys(csvContent?.[0] || {}).join(','),
        ...(csvContent?.map(row => Object.values(row).join(',')) || [])
      ].join('\n')

      const blob = new Blob([csv], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `audit_log_${new Date().toISOString().split('T')[0]}.csv`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Export error:', error)
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Auditoría del Sistema</h1>
          <p className="text-gray-600">
            Registro de todas las actividades del sistema
          </p>
        </div>
        
        <button
          onClick={handleExport}
          className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
        >
          <Download className="w-4 h-4 mr-2" />
          Exportar
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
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
              Acción
            </label>
            <select
              value={selectedAction}
              onChange={(e) => setSelectedAction(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Todas las acciones</option>
              <option value="USER_LOGIN">Inicios de sesión</option>
              <option value="USER_CREATED">Usuarios creados</option>
              <option value="CUSTOMER_CREATED">Clientes creados</option>
              <option value="ORDER_CREATED">Pedidos creados</option>
              <option value="VISIT_COMPLETED">Visitas completadas</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Entidad
            </label>
            <select
              value={selectedEntity}
              onChange={(e) => setSelectedEntity(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Todas las entidades</option>
              <option value="users">Usuarios</option>
              <option value="customers">Clientes</option>
              <option value="orders">Pedidos</option>
              <option value="visits">Visitas</option>
              <option value="products">Productos</option>
            </select>
          </div>
          
          <div className="flex items-end">
            <button
              onClick={() => {
                setSelectedAction('')
                setSelectedEntity('')
                useFiltersStore.getState().resetFilters()
              }}
              className="w-full px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Limpiar
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Eventos</p>
              <p className="text-2xl font-bold text-gray-900">
                {auditData?.count || 0}
              </p>
            </div>
            <Shield className="w-8 h-8 text-primary-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Hoy</p>
              <p className="text-2xl font-bold text-gray-900">
                {auditData?.data.filter(log => 
                  new Date(log.created_at).toDateString() === new Date().toDateString()
                ).length || 0}
              </p>
            </div>
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Usuarios Únicos</p>
              <p className="text-2xl font-bold text-gray-900">
                {new Set(auditData?.data.map(log => log.actor_id).filter(Boolean)).size || 0}
              </p>
            </div>
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Acciones Críticas</p>
              <p className="text-2xl font-bold text-gray-900">
                {auditData?.data.filter(log => 
                  log.action.includes('DELETE') || log.action.includes('CRITICAL')
                ).length || 0}
              </p>
            </div>
            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Audit logs table */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Registro de Auditoría
          </h2>
        </div>
        
        <div className="p-6">
          <DataTable
            data={auditData?.data || []}
            columns={columns}
            isLoading={isLoading}
            searchPlaceholder="Buscar en logs..."
          />
        </div>
      </div>
    </div>
  )
}

export default AuditLog