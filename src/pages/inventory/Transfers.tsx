import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  ArrowUpDown, 
  Filter, 
  Download, 
  RefreshCw,
  Search,
  Plus,
  Package,
  Warehouse,
  User,
  Calendar,
  Truck,
  CheckCircle,
  XCircle,
  Clock,
} from 'lucide-react'
import DataTable from '@/components/tables/DataTable'
import Badge from '@/components/ui/Badge'
import StatCard from '@/components/ui/StatCard'
import Modal from '@/components/ui/Modal'
import { InventoryService } from '@/services/inventoryService'
import { AdminService } from '@/services/adminService'
import { formatCurrency, formatDate, formatNumber } from '@/lib/utils'
import { useFiltersStore } from '@/state/slices/filtersSlice'
import type { ColumnDef } from '@tanstack/react-table'
import type { InventoryTransfer, TransferStatus, TransferItem } from '@/types'
import toast from 'react-hot-toast'

const Transfers: React.FC = () => {
  const queryClient = useQueryClient()
  const [selectedFromWarehouse, setSelectedFromWarehouse] = useState<string>('')
  const [selectedToWarehouse, setSelectedToWarehouse] = useState<string>('')
  const [selectedStatus, setSelectedStatus] = useState<string>('')
  const [showFilters, setShowFilters] = useState(false)
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false)
  const [selectedTransfer, setSelectedTransfer] = useState<InventoryTransfer | null>(null)
  const { dateRange } = useFiltersStore()

  // Fetch transfers data
  const { data: transfersData, isLoading, refetch } = useQuery({
    queryKey: ['inventory-transfers', selectedFromWarehouse, selectedToWarehouse, selectedStatus, dateRange],
    queryFn: () => InventoryService.getInventoryTransfers({
      from_warehouse_id: selectedFromWarehouse || undefined,
      to_warehouse_id: selectedToWarehouse || undefined,
      status: selectedStatus as TransferStatus || undefined,
      date_from: dateRange.start,
      date_to: dateRange.end,
      page: 0,
      limit: 100,
    }),
  })

  // Fetch warehouses for filter
  const { data: warehousesData } = useQuery({
    queryKey: ['warehouses', 'for-transfers'],
    queryFn: () => AdminService.getWarehouses({ page: 0, limit: 1000 }),
  })

  // Calculate statistics
  const totalTransfers = transfersData?.data.length || 0
  const pendingTransfers = transfersData?.data.filter(t => t.status === 'PENDING').length || 0
  const inTransitTransfers = transfersData?.data.filter(t => t.status === 'IN_TRANSIT').length || 0
  const completedTransfers = transfersData?.data.filter(t => t.status === 'COMPLETED').length || 0

  const getStatusColor = (status: TransferStatus): 'success' | 'warning' | 'error' | 'info' | 'default' => {
    switch (status) {
      case 'PENDING': return 'warning'
      case 'IN_TRANSIT': return 'info'
      case 'COMPLETED': return 'success'
      case 'CANCELLED': return 'error'
      default: return 'default'
    }
  }

  const getStatusLabel = (status: TransferStatus): string => {
    switch (status) {
      case 'PENDING': return 'Pendiente'
      case 'IN_TRANSIT': return 'En Tránsito'
      case 'COMPLETED': return 'Completada'
      case 'CANCELLED': return 'Cancelada'
      default: return status
    }
  }

  const getStatusIcon = (status: TransferStatus) => {
    switch (status) {
      case 'PENDING': return <Clock className="w-4 h-4" />
      case 'IN_TRANSIT': return <Truck className="w-4 h-4" />
      case 'COMPLETED': return <CheckCircle className="w-4 h-4" />
      case 'CANCELLED': return <XCircle className="w-4 h-4" />
      default: return <Clock className="w-4 h-4" />
    }
  }

  const columns: ColumnDef<InventoryTransfer>[] = [
    {
      accessorKey: 'id',
      header: 'Transferencia',
      cell: ({ row }) => (
        <div>
          <div className="font-medium text-gray-900">
            #{row.original.id.slice(-8).toUpperCase()}
          </div>
          <div className="text-sm text-gray-500">
            {formatDate(row.original.created_at, 'short')}
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'from_warehouse.name',
      header: 'Desde',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <Warehouse className="w-4 h-4 text-gray-400" />
          <span>{row.original.from_warehouse?.name}</span>
        </div>
      ),
    },
    {
      accessorKey: 'to_warehouse.name',
      header: 'Hacia',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <Warehouse className="w-4 h-4 text-gray-400" />
          <span>{row.original.to_warehouse?.name}</span>
        </div>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Estado',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          {getStatusIcon(row.original.status)}
          <Badge variant={getStatusColor(row.original.status)}>
            {getStatusLabel(row.original.status)}
          </Badge>
        </div>
      ),
    },
    {
      accessorKey: 'items',
      header: 'Productos',
      cell: ({ row }) => (
        <div>
          <div className="font-medium text-gray-900">
            {row.original.items?.length || 0} productos
          </div>
          <div className="text-sm text-gray-500">
            {row.original.items?.reduce((sum, item) => sum + item.quantity, 0) || 0} unidades
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'requested_by_user.full_name',
      header: 'Solicitado por',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <User className="w-4 h-4 text-gray-400" />
          <span>{row.original.requested_by_user?.full_name || 'Sistema'}</span>
        </div>
      ),
    },
    {
      id: 'actions',
      header: 'Acciones',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => {
              setSelectedTransfer(row.original)
              setIsTransferModalOpen(true)
            }}
            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
          >
            Ver Detalle
          </button>
          {row.original.status === 'PENDING' && (
            <button
              onClick={() => handleUpdateStatus(row.original.id, 'IN_TRANSIT')}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              Enviar
            </button>
          )}
          {row.original.status === 'IN_TRANSIT' && (
            <button
              onClick={() => handleUpdateStatus(row.original.id, 'COMPLETED')}
              className="text-green-600 hover:text-green-700 text-sm font-medium"
            >
              Recibir
            </button>
          )}
        </div>
      ),
    },
  ]

  const handleUpdateStatus = async (transferId: string, status: TransferStatus) => {
    try {
      await InventoryService.updateTransferStatus(transferId, status, 'current-user-id')
      toast.success(`Transferencia ${getStatusLabel(status).toLowerCase()} exitosamente`)
      queryClient.invalidateQueries({ queryKey: ['inventory-transfers'] })
    } catch (error) {
      toast.error('Error al actualizar estado de transferencia')
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Transferencias de Inventario</h1>
          <p className="text-gray-600">
            Gestiona las transferencias entre almacenes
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
            onClick={() => setIsTransferModalOpen(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nueva Transferencia
          </button>
          
          <button
            onClick={() => refetch()}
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
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Almacén Origen
              </label>
              <select
                value={selectedFromWarehouse}
                onChange={(e) => setSelectedFromWarehouse(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">Todos los almacenes</option>
                {warehousesData?.data.map((warehouse) => (
                  <option key={warehouse.id} value={warehouse.id}>
                    {warehouse.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Almacén Destino
              </label>
              <select
                value={selectedToWarehouse}
                onChange={(e) => setSelectedToWarehouse(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">Todos los almacenes</option>
                {warehousesData?.data.map((warehouse) => (
                  <option key={warehouse.id} value={warehouse.id}>
                    {warehouse.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Estado
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">Todos los estados</option>
                <option value="PENDING">Pendiente</option>
                <option value="IN_TRANSIT">En Tránsito</option>
                <option value="COMPLETED">Completada</option>
                <option value="CANCELLED">Cancelada</option>
              </select>
            </div>
            
            <div className="flex items-end">
              <button
                onClick={() => {
                  setSelectedFromWarehouse('')
                  setSelectedToWarehouse('')
                  setSelectedStatus('')
                  useFiltersStore.getState().resetFilters()
                }}
                className="w-full px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Limpiar Filtros
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Transferencias"
          value={totalTransfers.toString()}
          icon={ArrowUpDown}
          color="blue"
          loading={isLoading}
        />
        
        <StatCard
          title="Pendientes"
          value={pendingTransfers.toString()}
          icon={Clock}
          color="warning"
          loading={isLoading}
        />
        
        <StatCard
          title="En Tránsito"
          value={inTransitTransfers.toString()}
          icon={Truck}
          color="info"
          loading={isLoading}
        />
        
        <StatCard
          title="Completadas"
          value={completedTransfers.toString()}
          icon={CheckCircle}
          color="success"
          loading={isLoading}
        />
      </div>

      {/* Transfers Table */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Transferencias
            </h2>
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar transferencias..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        </div>
        
        <div className="p-6">
          <DataTable
            data={transfersData?.data || []}
            columns={columns}
            isLoading={isLoading}
            searchPlaceholder="Buscar en transferencias..."
          />
        </div>
      </div>

      {/* Transfer Detail Modal */}
      <Modal
        isOpen={isTransferModalOpen}
        onClose={() => {
          setIsTransferModalOpen(false)
          setSelectedTransfer(null)
        }}
        title={selectedTransfer ? `Transferencia #${selectedTransfer.id.slice(-8).toUpperCase()}` : 'Nueva Transferencia'}
        size="lg"
      >
        {selectedTransfer ? (
          <TransferDetail transfer={selectedTransfer} />
        ) : (
          <TransferForm
            onClose={() => setIsTransferModalOpen(false)}
            onSuccess={() => {
              setIsTransferModalOpen(false)
              refetch()
            }}
          />
        )}
      </Modal>
    </div>
  )
}

// Componente para mostrar detalles de transferencia
const TransferDetail: React.FC<{ transfer: InventoryTransfer }> = ({ transfer }) => {
  return (
    <div className="space-y-6">
      {/* Transfer Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-2">Información General</h3>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">ID:</span>
              <span className="text-sm font-medium">#{transfer.id.slice(-8).toUpperCase()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Estado:</span>
              <Badge variant={getStatusColor(transfer.status)}>
                {getStatusLabel(transfer.status)}
              </Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Fecha Solicitud:</span>
              <span className="text-sm font-medium">{formatDate(transfer.requested_at, 'short')}</span>
            </div>
            {transfer.approved_at && (
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Fecha Aprobación:</span>
                <span className="text-sm font-medium">{formatDate(transfer.approved_at, 'short')}</span>
              </div>
            )}
            {transfer.shipped_at && (
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Fecha Envío:</span>
                <span className="text-sm font-medium">{formatDate(transfer.shipped_at, 'short')}</span>
              </div>
            )}
            {transfer.received_at && (
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Fecha Recepción:</span>
                <span className="text-sm font-medium">{formatDate(transfer.received_at, 'short')}</span>
              </div>
            )}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-2">Almacenes</h3>
          <div className="space-y-4">
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <Warehouse className="w-4 h-4 text-gray-400" />
                <span className="text-sm font-medium text-gray-900">Origen</span>
              </div>
              <p className="text-sm text-gray-600">{transfer.from_warehouse?.name}</p>
            </div>
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <Warehouse className="w-4 h-4 text-gray-400" />
                <span className="text-sm font-medium text-gray-900">Destino</span>
              </div>
              <p className="text-sm text-gray-600">{transfer.to_warehouse?.name}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Items */}
      <div>
        <h3 className="text-sm font-medium text-gray-700 mb-4">Productos Transferidos</h3>
        <div className="space-y-3">
          {transfer.items?.map((item) => (
            <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
                  <Package className="w-4 h-4 text-primary-600" />
                </div>
                <div>
                  <div className="font-medium text-gray-900">{item.product?.name}</div>
                  <div className="text-sm text-gray-500">{item.product?.sku}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-medium text-gray-900">
                  {formatNumber(item.quantity)} {item.product?.unit}
                </div>
                <div className="text-sm text-gray-500">
                  Transferido: {formatNumber(item.transferred_quantity)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Notes */}
      {transfer.notes && (
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-2">Notas</h3>
          <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
            {transfer.notes}
          </p>
        </div>
      )}
    </div>
  )
}

// Componente para crear nueva transferencia
const TransferForm: React.FC<{
  onClose: () => void
  onSuccess: () => void
}> = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    from_warehouse_id: '',
    to_warehouse_id: '',
    notes: '',
  })

  const [items, setItems] = useState<Array<{
    product_id: string
    quantity: number
    unit_cost: number
    notes: string
  }>>([])

  const [isLoading, setIsLoading] = useState(false)

  // Fetch warehouses and products
  const { data: warehousesData } = useQuery({
    queryKey: ['warehouses', 'for-transfer-form'],
    queryFn: () => AdminService.getWarehouses({ page: 0, limit: 1000 }),
  })

  const { data: productsData } = useQuery({
    queryKey: ['products', 'for-transfer-form'],
    queryFn: () => AdminService.getProducts({ page: 0, limit: 1000 }),
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      await InventoryService.createInventoryTransfer(
        {
          from_warehouse_id: formData.from_warehouse_id,
          to_warehouse_id: formData.to_warehouse_id,
          notes: formData.notes,
        },
        items
      )

      toast.success('Transferencia creada exitosamente')
      onSuccess()
    } catch (error) {
      toast.error('Error al crear transferencia')
    } finally {
      setIsLoading(false)
    }
  }

  const addItem = () => {
    setItems([...items, {
      product_id: '',
      quantity: 0,
      unit_cost: 0,
      notes: '',
    }])
  }

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index))
  }

  const updateItem = (index: number, field: string, value: any) => {
    const updatedItems = [...items]
    updatedItems[index] = { ...updatedItems[index], [field]: value }
    setItems(updatedItems)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Almacén Origen
          </label>
          <select
            value={formData.from_warehouse_id}
            onChange={(e) => setFormData({ ...formData, from_warehouse_id: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            required
          >
            <option value="">Seleccionar almacén origen</option>
            {warehousesData?.data.map((warehouse) => (
              <option key={warehouse.id} value={warehouse.id}>
                {warehouse.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Almacén Destino
          </label>
          <select
            value={formData.to_warehouse_id}
            onChange={(e) => setFormData({ ...formData, to_warehouse_id: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            required
          >
            <option value="">Seleccionar almacén destino</option>
            {warehousesData?.data.map((warehouse) => (
              <option key={warehouse.id} value={warehouse.id}>
                {warehouse.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Notas
        </label>
        <textarea
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          placeholder="Descripción de la transferencia..."
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-gray-700">Productos a Transferir</h3>
          <button
            type="button"
            onClick={addItem}
            className="inline-flex items-center px-3 py-1 text-sm bg-primary-600 text-white rounded-md hover:bg-primary-700"
          >
            <Plus className="w-4 h-4 mr-1" />
            Agregar Producto
          </button>
        </div>

        <div className="space-y-4">
          {items.map((item, index) => (
            <div key={index} className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Producto
                </label>
                <select
                  value={item.product_id}
                  onChange={(e) => updateItem(index, 'product_id', e.target.value)}
                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-primary-500"
                  required
                >
                  <option value="">Seleccionar producto</option>
                  {productsData?.data.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Cantidad
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={item.quantity}
                  onChange={(e) => updateItem(index, 'quantity', parseFloat(e.target.value) || 0)}
                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-primary-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Costo Unitario
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={item.unit_cost}
                  onChange={(e) => updateItem(index, 'unit_cost', parseFloat(e.target.value) || 0)}
                  className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-primary-500"
                  required
                />
              </div>

              <div className="flex items-end space-x-2">
                <div className="flex-1">
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Notas
                  </label>
                  <input
                    type="text"
                    value={item.notes}
                    onChange={(e) => updateItem(index, 'notes', e.target.value)}
                    className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-primary-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  className="text-red-600 hover:text-red-700"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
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
          disabled={isLoading || items.length === 0}
          className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50"
        >
          {isLoading ? 'Creando...' : 'Crear Transferencia'}
        </button>
      </div>
    </form>
  )
}

export default Transfers
