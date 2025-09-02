import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { 
  Package, 
  TrendingUp, 
  AlertTriangle, 
  DollarSign,
  Filter,
  Plus,
  Download,
  RefreshCw,
  Search,
  Warehouse,
  ShoppingCart,
  ArrowUpDown,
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
import type { InventorySummary, StockStatus, ActiveInventoryAlert } from '@/types'
import toast from 'react-hot-toast'

const Inventory: React.FC = () => {
  const [selectedWarehouse, setSelectedWarehouse] = useState<string>('')
  const [selectedStatus, setSelectedStatus] = useState<string>('')
  const [showFilters, setShowFilters] = useState(false)
  const [isMovementModalOpen, setIsMovementModalOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<InventorySummary | null>(null)
  const { dateRange } = useFiltersStore()

  // Fetch inventory data
  const { data: inventoryData, isLoading, refetch } = useQuery({
    queryKey: ['inventory', selectedWarehouse, selectedStatus, dateRange],
    queryFn: () => InventoryService.getInventory({
      warehouse_id: selectedWarehouse || undefined,
      stock_status: selectedStatus || undefined,
      page: 0,
      limit: 100,
    }),
  })

  // Fetch active alerts
  const { data: alertsData } = useQuery({
    queryKey: ['inventory-alerts'],
    queryFn: () => InventoryService.getActiveAlerts({ page: 0, limit: 10 }),
  })

  // Fetch warehouses for filter
  const { data: warehousesData } = useQuery({
    queryKey: ['warehouses', 'for-inventory'],
    queryFn: () => AdminService.getWarehouses({ page: 0, limit: 1000 }),
  })

  // Calculate statistics
  const totalProducts = inventoryData?.data.length || 0
  const totalValue = inventoryData?.data.reduce((sum, item) => sum + item.total_value, 0) || 0
  const lowStockCount = inventoryData?.data.filter(item => item.stock_status === 'LOW_STOCK').length || 0
  const outOfStockCount = inventoryData?.data.filter(item => item.stock_status === 'OUT_OF_STOCK').length || 0
  const activeAlertsCount = alertsData?.data.length || 0

  const getStatusColor = (status: StockStatus): 'success' | 'warning' | 'error' | 'default' => {
    switch (status) {
      case 'NORMAL': return 'success'
      case 'LOW_STOCK': return 'warning'
      case 'OUT_OF_STOCK': return 'error'
      case 'OVERSTOCK': return 'default'
      default: return 'default'
    }
  }

  const getStatusLabel = (status: StockStatus): string => {
    switch (status) {
      case 'NORMAL': return 'Normal'
      case 'LOW_STOCK': return 'Stock Bajo'
      case 'OUT_OF_STOCK': return 'Sin Stock'
      case 'OVERSTOCK': return 'Sobre Stock'
      default: return status
    }
  }

  const columns: ColumnDef<InventorySummary>[] = [
    {
      accessorKey: 'product_name',
      header: 'Producto',
      cell: ({ row }) => (
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
            <Package className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <div className="font-medium text-gray-900">{row.original.product_name}</div>
            <div className="text-sm text-gray-500">{row.original.sku}</div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'warehouse_name',
      header: 'Almacén',
      cell: ({ getValue }) => (
        <div className="flex items-center space-x-2">
          <Warehouse className="w-4 h-4 text-gray-400" />
          <span>{getValue() as string}</span>
        </div>
      ),
    },
    {
      accessorKey: 'available_stock',
      header: 'Stock Disponible',
      cell: ({ row }) => (
        <div>
          <div className="font-medium text-gray-900">
            {formatNumber(row.original.available_stock)} {row.original.unit}
          </div>
          <div className="text-sm text-gray-500">
            Total: {formatNumber(row.original.current_stock)} | 
            Reservado: {formatNumber(row.original.reserved_stock)}
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'unit_cost',
      header: 'Costo Unitario',
      cell: ({ getValue }) => formatCurrency(getValue() as number),
    },
    {
      accessorKey: 'total_value',
      header: 'Valor Total',
      cell: ({ getValue }) => (
        <div className="font-medium text-gray-900">
          {formatCurrency(getValue() as number)}
        </div>
      ),
    },
    {
      accessorKey: 'stock_status',
      header: 'Estado',
      cell: ({ getValue }) => (
        <Badge variant={getStatusColor(getValue() as StockStatus)}>
          {getStatusLabel(getValue() as StockStatus)}
        </Badge>
      ),
    },
    {
      accessorKey: 'last_updated',
      header: 'Última Actualización',
      cell: ({ getValue }) => formatDate(getValue() as string, 'short'),
    },
    {
      id: 'actions',
      header: 'Acciones',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => {
              setSelectedProduct(row.original)
              setIsMovementModalOpen(true)
            }}
            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
          >
            Movimiento
          </button>
          <button
            onClick={() => {
              // Navigate to product detail
              console.log('View product:', row.original.product_id)
            }}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            Ver
          </button>
        </div>
      ),
    },
  ]

  const handleExportInventory = async () => {
    try {
      const reportData = await InventoryService.getInventoryValueReport({
        warehouse_id: selectedWarehouse || undefined,
        date_from: dateRange.start,
        date_to: dateRange.end,
      })

      // Create CSV content
      const csvContent = [
        ['Producto', 'SKU', 'Almacén', 'Stock Disponible', 'Stock Total', 'Costo Unitario', 'Valor Total', 'Estado', 'Última Actualización'],
        ...reportData.map(item => [
          item.product_name,
          item.sku,
          item.warehouse_name,
          item.current_stock,
          item.current_stock,
          item.unit_cost,
          item.total_value,
          item.stock_status,
          new Date(item.last_movement_date).toLocaleDateString(),
        ])
      ]

      const csv = csvContent.map(row => row.join(',')).join('\n')
      const blob = new Blob([csv], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `inventario_${new Date().toISOString().split('T')[0]}.csv`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)

      toast.success('Reporte exportado exitosamente')
    } catch (error) {
      toast.error('Error al exportar reporte')
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Control de Inventarios</h1>
          <p className="text-gray-600">
            Gestiona el stock de productos en todos los almacenes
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
            onClick={handleExportInventory}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <Download className="w-4 h-4 mr-2" />
            Exportar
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
                Almacén
              </label>
              <select
                value={selectedWarehouse}
                onChange={(e) => setSelectedWarehouse(e.target.value)}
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
                Estado de Stock
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">Todos los estados</option>
                <option value="NORMAL">Normal</option>
                <option value="LOW_STOCK">Stock Bajo</option>
                <option value="OUT_OF_STOCK">Sin Stock</option>
                <option value="OVERSTOCK">Sobre Stock</option>
              </select>
            </div>
            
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
            
            <div className="flex items-end">
              <button
                onClick={() => {
                  setSelectedWarehouse('')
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <StatCard
          title="Total Productos"
          value={totalProducts.toString()}
          icon={Package}
          color="blue"
          loading={isLoading}
        />
        
        <StatCard
          title="Valor Total"
          value={formatCurrency(totalValue)}
          icon={DollarSign}
          color="green"
          loading={isLoading}
        />
        
        <StatCard
          title="Stock Bajo"
          value={lowStockCount.toString()}
          icon={AlertTriangle}
          color="warning"
          loading={isLoading}
        />
        
        <StatCard
          title="Sin Stock"
          value={outOfStockCount.toString()}
          icon={ShoppingCart}
          color="error"
          loading={isLoading}
        />
        
        <StatCard
          title="Alertas Activas"
          value={activeAlertsCount.toString()}
          icon={AlertTriangle}
          color="purple"
          loading={isLoading}
        />
      </div>

      {/* Active Alerts */}
      {activeAlertsCount > 0 && (
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              Alertas Activas ({activeAlertsCount})
            </h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {alertsData?.data.slice(0, 6).map((alert) => (
                <div key={alert.id} className="border border-red-200 bg-red-50 p-4 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-medium text-red-900">{alert.product_name}</h3>
                    <Badge variant="error" size="sm">
                      {alert.alert_description}
                    </Badge>
                  </div>
                  <p className="text-sm text-red-700 mb-2">
                    Almacén: {alert.warehouse_name}
                  </p>
                  <p className="text-sm text-red-600">
                    Stock actual: {alert.current_value} | Umbral: {alert.threshold}
                  </p>
                </div>
              ))}
            </div>
            {activeAlertsCount > 6 && (
              <div className="mt-4 text-center">
                <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                  Ver todas las alertas ({activeAlertsCount})
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Inventory Table */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Inventario de Productos
            </h2>
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar productos..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              <button
                onClick={() => setIsMovementModalOpen(true)}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Nuevo Movimiento
              </button>
            </div>
          </div>
        </div>
        
        <div className="p-6">
          <DataTable
            data={inventoryData?.data || []}
            columns={columns}
            isLoading={isLoading}
            searchPlaceholder="Buscar en inventario..."
          />
        </div>
      </div>

      {/* Movement Modal */}
      <Modal
        isOpen={isMovementModalOpen}
        onClose={() => {
          setIsMovementModalOpen(false)
          setSelectedProduct(null)
        }}
        title={selectedProduct ? `Movimiento: ${selectedProduct.product_name}` : 'Nuevo Movimiento de Inventario'}
        size="lg"
      >
        <InventoryMovementForm
          product={selectedProduct}
          onClose={() => {
            setIsMovementModalOpen(false)
            setSelectedProduct(null)
          }}
          onSuccess={() => {
            setIsMovementModalOpen(false)
            setSelectedProduct(null)
            refetch()
          }}
        />
      </Modal>
    </div>
  )
}

// Componente para el formulario de movimientos
const InventoryMovementForm: React.FC<{
  product?: InventorySummary | null
  onClose: () => void
  onSuccess: () => void
}> = ({ product, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    movement_type: 'ADJUSTMENT' as any,
    quantity: 0,
    unit_cost: product?.unit_cost || 0,
    notes: '',
    warehouse_id: product?.warehouse_id || '',
  })

  const [isLoading, setIsLoading] = useState(false)

  const movementTypes = [
    { value: 'PURCHASE', label: 'Compra' },
    { value: 'SALE', label: 'Venta' },
    { value: 'ADJUSTMENT', label: 'Ajuste Manual' },
    { value: 'TRANSFER_IN', label: 'Transferencia Entrada' },
    { value: 'TRANSFER_OUT', label: 'Transferencia Salida' },
    { value: 'RETURN', label: 'Devolución' },
    { value: 'DAMAGED', label: 'Dañado' },
    { value: 'EXPIRED', label: 'Vencido' },
    { value: 'LOSS', label: 'Pérdida' },
    { value: 'INITIAL', label: 'Stock Inicial' },
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      await InventoryService.createInventoryMovement({
        warehouse_id: formData.warehouse_id,
        product_id: product?.product_id || '',
        movement_type: formData.movement_type,
        quantity: formData.quantity,
        unit_cost: formData.unit_cost,
        notes: formData.notes,
      })

      toast.success('Movimiento registrado exitosamente')
      onSuccess()
    } catch (error) {
      toast.error('Error al registrar movimiento')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tipo de Movimiento
          </label>
          <select
            value={formData.movement_type}
            onChange={(e) => setFormData({ ...formData, movement_type: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            required
          >
            {movementTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Cantidad
          </label>
          <input
            type="number"
            step="0.01"
            value={formData.quantity}
            onChange={(e) => setFormData({ ...formData, quantity: parseFloat(e.target.value) || 0 })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Costo Unitario
          </label>
          <input
            type="number"
            step="0.01"
            value={formData.unit_cost}
            onChange={(e) => setFormData({ ...formData, unit_cost: parseFloat(e.target.value) || 0 })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Almacén
          </label>
          <input
            type="text"
            value={product?.warehouse_name || ''}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
            disabled
          />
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
          placeholder="Descripción del movimiento..."
        />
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
          {isLoading ? 'Guardando...' : 'Registrar Movimiento'}
        </button>
      </div>
    </form>
  )
}

export default Inventory
