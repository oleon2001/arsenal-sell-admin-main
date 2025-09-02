import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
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
} from 'lucide-react'
import DataTable from '@/components/tables/DataTable'
import Badge from '@/components/ui/Badge'
import StatCard from '@/components/ui/StatCard'
import { InventoryService } from '@/services/inventoryService'
import { AdminService } from '@/services/adminService'
import { formatCurrency, formatDate, formatNumber } from '@/lib/utils'
import { useFiltersStore } from '@/state/slices/filtersSlice'
import type { ColumnDef } from '@tanstack/react-table'
import type { InventoryMovementDetail, InventoryMovementType } from '@/types'
import toast from 'react-hot-toast'

const Movements: React.FC = () => {
  const [selectedWarehouse, setSelectedWarehouse] = useState<string>('')
  const [selectedProduct, setSelectedProduct] = useState<string>('')
  const [selectedMovementType, setSelectedMovementType] = useState<string>('')
  const [showFilters, setShowFilters] = useState(false)
  const { dateRange } = useFiltersStore()

  // Fetch movements data
  const { data: movementsData, isLoading, refetch } = useQuery({
    queryKey: ['inventory-movements', selectedWarehouse, selectedProduct, selectedMovementType, dateRange],
    queryFn: () => InventoryService.getInventoryMovements({
      warehouse_id: selectedWarehouse || undefined,
      product_id: selectedProduct || undefined,
      movement_type: selectedMovementType as InventoryMovementType || undefined,
      date_from: dateRange.start,
      date_to: dateRange.end,
      page: 0,
      limit: 100,
    }),
  })

  // Fetch warehouses for filter
  const { data: warehousesData } = useQuery({
    queryKey: ['warehouses', 'for-movements'],
    queryFn: () => AdminService.getWarehouses({ page: 0, limit: 1000 }),
  })

  // Fetch products for filter
  const { data: productsData } = useQuery({
    queryKey: ['products', 'for-movements'],
    queryFn: () => AdminService.getProducts({ page: 0, limit: 1000 }),
  })

  // Calculate statistics
  const totalMovements = movementsData?.data.length || 0
  const totalQuantity = movementsData?.data.reduce((sum, item) => sum + item.quantity, 0) || 0
  const totalValue = movementsData?.data.reduce((sum, item) => sum + item.total_cost, 0) || 0
  const averageCost = totalQuantity > 0 ? totalValue / totalQuantity : 0

  const getMovementTypeColor = (type: InventoryMovementType): 'success' | 'warning' | 'error' | 'info' | 'default' => {
    switch (type) {
      case 'PURCHASE': return 'success'
      case 'SALE': return 'error'
      case 'ADJUSTMENT': return 'warning'
      case 'TRANSFER_IN': return 'info'
      case 'TRANSFER_OUT': return 'info'
      case 'RETURN': return 'success'
      case 'DAMAGED': return 'error'
      case 'EXPIRED': return 'error'
      case 'LOSS': return 'error'
      case 'INITIAL': return 'default'
      default: return 'default'
    }
  }

  const getMovementTypeLabel = (type: InventoryMovementType): string => {
    switch (type) {
      case 'PURCHASE': return 'Compra'
      case 'SALE': return 'Venta'
      case 'ADJUSTMENT': return 'Ajuste'
      case 'TRANSFER_IN': return 'Transferencia Entrada'
      case 'TRANSFER_OUT': return 'Transferencia Salida'
      case 'RETURN': return 'Devolución'
      case 'DAMAGED': return 'Dañado'
      case 'EXPIRED': return 'Vencido'
      case 'LOSS': return 'Pérdida'
      case 'INITIAL': return 'Stock Inicial'
      default: return type
    }
  }

  const columns: ColumnDef<InventoryMovementDetail>[] = [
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
      accessorKey: 'movement_type',
      header: 'Tipo',
      cell: ({ getValue }) => (
        <Badge variant={getMovementTypeColor(getValue() as InventoryMovementType)}>
          {getMovementTypeLabel(getValue() as InventoryMovementType)}
        </Badge>
      ),
    },
    {
      accessorKey: 'quantity',
      header: 'Cantidad',
      cell: ({ row }) => (
        <div className="font-medium text-gray-900">
          {formatNumber(row.original.quantity)} {row.original.unit}
        </div>
      ),
    },
    {
      accessorKey: 'unit_cost',
      header: 'Costo Unitario',
      cell: ({ getValue }) => formatCurrency(getValue() as number),
    },
    {
      accessorKey: 'total_cost',
      header: 'Valor Total',
      cell: ({ getValue }) => (
        <div className="font-medium text-gray-900">
          {formatCurrency(getValue() as number)}
        </div>
      ),
    },
    {
      accessorKey: 'created_by_name',
      header: 'Usuario',
      cell: ({ getValue }) => (
        <div className="flex items-center space-x-2">
          <User className="w-4 h-4 text-gray-400" />
          <span>{getValue() as string || 'Sistema'}</span>
        </div>
      ),
    },
    {
      accessorKey: 'created_at',
      header: 'Fecha',
      cell: ({ getValue }) => (
        <div className="flex items-center space-x-2">
          <Calendar className="w-4 h-4 text-gray-400" />
          <span>{formatDate(getValue() as string, 'short')}</span>
        </div>
      ),
    },
    {
      id: 'notes',
      header: 'Notas',
      cell: ({ row }) => (
        <div className="max-w-xs truncate text-sm text-gray-600">
          {row.original.notes || '-'}
        </div>
      ),
    },
  ]

  const handleExportMovements = async () => {
    try {
      const reportData = await InventoryService.getInventoryMovementsReport({
        warehouse_id: selectedWarehouse || undefined,
        product_id: selectedProduct || undefined,
        date_from: dateRange.start,
        date_to: dateRange.end,
      })

      // Create CSV content
      const csvContent = [
        ['Fecha', 'Producto', 'SKU', 'Almacén', 'Tipo', 'Cantidad', 'Costo Unitario', 'Valor Total', 'Usuario', 'Notas'],
        ...reportData.map(item => [
          new Date(item.movement_date).toLocaleDateString(),
          item.product_name,
          item.sku,
          item.warehouse_name,
          getMovementTypeLabel(item.movement_type as InventoryMovementType),
          item.quantity,
          item.unit_cost,
          item.total_cost,
          item.created_by_name || 'Sistema',
          item.notes || '',
        ])
      ]

      const csv = csvContent.map(row => row.join(',')).join('\n')
      const blob = new Blob([csv], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `movimientos_inventario_${new Date().toISOString().split('T')[0]}.csv`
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
          <h1 className="text-2xl font-bold text-gray-900">Movimientos de Inventario</h1>
          <p className="text-gray-600">
            Historial completo de movimientos de stock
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
            onClick={handleExportMovements}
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
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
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
                Producto
              </label>
              <select
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">Todos los productos</option>
                {productsData?.data.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo de Movimiento
              </label>
              <select
                value={selectedMovementType}
                onChange={(e) => setSelectedMovementType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">Todos los tipos</option>
                <option value="PURCHASE">Compra</option>
                <option value="SALE">Venta</option>
                <option value="ADJUSTMENT">Ajuste</option>
                <option value="TRANSFER_IN">Transferencia Entrada</option>
                <option value="TRANSFER_OUT">Transferencia Salida</option>
                <option value="RETURN">Devolución</option>
                <option value="DAMAGED">Dañado</option>
                <option value="EXPIRED">Vencido</option>
                <option value="LOSS">Pérdida</option>
                <option value="INITIAL">Stock Inicial</option>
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
                  setSelectedProduct('')
                  setSelectedMovementType('')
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
          title="Total Movimientos"
          value={totalMovements.toString()}
          icon={ArrowUpDown}
          color="blue"
          loading={isLoading}
        />
        
        <StatCard
          title="Cantidad Total"
          value={formatNumber(totalQuantity)}
          icon={Package}
          color="green"
          loading={isLoading}
        />
        
        <StatCard
          title="Valor Total"
          value={formatCurrency(totalValue)}
          icon={ArrowUpDown}
          color="purple"
          loading={isLoading}
        />
        
        <StatCard
          title="Costo Promedio"
          value={formatCurrency(averageCost)}
          icon={ArrowUpDown}
          color="yellow"
          loading={isLoading}
        />
      </div>

      {/* Movements Table */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Historial de Movimientos
            </h2>
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Buscar movimientos..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        </div>
        
        <div className="p-6">
          <DataTable
            data={movementsData?.data || []}
            columns={columns}
            isLoading={isLoading}
            searchPlaceholder="Buscar en movimientos..."
          />
        </div>
      </div>
    </div>
  )
}

export default Movements
