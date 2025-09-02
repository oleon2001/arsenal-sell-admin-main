import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  Plus, 
  Edit, 
  Trash2, 
  DollarSign, 
  Package,
  Tag,
  Copy,
} from 'lucide-react'
import DataTable from '@/components/tables/DataTable'
import Modal from '@/components/ui/Modal'
import Badge from '@/components/ui/Badge'
import { AdminService } from '@/services/adminService'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { ColumnDef } from '@tanstack/react-table'
import type { PriceList, Price, Product } from '@/types'
import toast from 'react-hot-toast'

const PriceLists: React.FC = () => {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [isPriceListModalOpen, setIsPriceListModalOpen] = useState(false)
  const [editingPriceList, setEditingPriceList] = useState<PriceList | null>(null)
  const [selectedPriceList, setSelectedPriceList] = useState<PriceList | null>(null)

  // Fetch price lists
  const { data: priceListsData, isLoading } = useQuery({
    queryKey: ['price-lists', page, search],
    queryFn: () => AdminService.getPriceLists({
      page,
      limit: 25,
      search: search || undefined,
    }),
  })

  // Fetch products
  const { data: productsData } = useQuery({
    queryKey: ['products', 'for-prices'],
    queryFn: () => AdminService.getProducts({ page: 0, limit: 1000 }),
  })

  // Delete price list mutation
  const deletePriceListMutation = useMutation({
    mutationFn: (priceListId: string) => AdminService.deletePriceList(priceListId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['price-lists'] })
      toast.success('Lista de precios eliminada')
    },
    onError: () => {
      toast.error('Error al eliminar lista de precios')
    },
  })

  const handleEditPriceList = (priceList: PriceList) => {
    setEditingPriceList(priceList)
    setIsPriceListModalOpen(true)
  }

  const handleDeletePriceList = async (priceListId: string) => {
    if (window.confirm('¿Estás seguro de eliminar esta lista de precios?')) {
      deletePriceListMutation.mutate(priceListId)
    }
  }

  const handleCopyPriceList = async (priceListId: string) => {
    try {
      await AdminService.copyPriceList(priceListId)
      queryClient.invalidateQueries({ queryKey: ['price-lists'] })
      toast.success('Lista de precios copiada')
    } catch (error) {
      toast.error('Error al copiar lista de precios')
    }
  }

  const columns: ColumnDef<PriceList>[] = [
    {
      accessorKey: 'name',
      header: 'Lista de Precios',
      cell: ({ row }) => (
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
            <Tag className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <div className="font-medium text-gray-900">{row.original.name}</div>
            <div className="text-sm text-gray-500">
              {row.original.prices?.length || 0} productos
            </div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'currency',
      header: 'Moneda',
      cell: ({ getValue }) => (
        <Badge variant="info" size="sm">
          {getValue() as string}
        </Badge>
      ),
    },
    {
      id: 'price_range',
      header: 'Rango de Precios',
      cell: ({ row }) => {
        const prices = row.original.prices || []
        if (prices.length === 0) return 'N/A'
        
        const amounts = prices.map(p => p.price)
        const min = Math.min(...amounts)
        const max = Math.max(...amounts)
        
        return (
          <div className="text-sm">
            <div>{formatCurrency(min)} - {formatCurrency(max)}</div>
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
            onClick={() => setSelectedPriceList(row.original)}
            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
          >
            Ver
          </button>
          <button
            onClick={() => handleCopyPriceList(row.original.id)}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            Copiar
          </button>
          <button
            onClick={() => handleEditPriceList(row.original)}
            className="text-green-600 hover:text-green-700 text-sm font-medium"
          >
            Editar
          </button>
          <button
            onClick={() => handleDeletePriceList(row.original.id)}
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
          <h1 className="text-2xl font-bold text-gray-900">Listas de Precios</h1>
          <p className="text-gray-600">
            Gestiona los precios de tus productos por lista
          </p>
        </div>
        
        <button
          onClick={() => {
            setEditingPriceList(null)
            setIsPriceListModalOpen(true)
          }}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nueva Lista
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Listas</p>
              <p className="text-2xl font-bold text-gray-900">
                {priceListsData?.count || 0}
              </p>
            </div>
            <Tag className="w-8 h-8 text-primary-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Productos con Precio</p>
              <p className="text-2xl font-bold text-gray-900">
                {priceListsData?.data.reduce((acc, list) => 
                  acc + (list.prices?.length || 0), 0
                ) || 0}
              </p>
            </div>
            <Package className="w-8 h-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Precio Promedio</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(1250)}
              </p>
            </div>
            <DollarSign className="w-8 h-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Sin Precio</p>
              <p className="text-2xl font-bold text-gray-900">3</p>
            </div>
            <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Package className="w-5 h-5 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Price lists table */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Lista de Precios
            </h2>
            <input
              type="text"
              placeholder="Buscar listas..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>
        
        <div className="p-6">
          <DataTable
            data={priceListsData?.data || []}
            columns={columns}
            isLoading={isLoading}
          />
        </div>
      </div>

      {/* Price list detail modal */}
      {selectedPriceList && (
        <Modal
          isOpen={!!selectedPriceList}
          onClose={() => setSelectedPriceList(null)}
          title={`Precios: ${selectedPriceList.name}`}
          size="xl"
        >
          <PriceListDetail 
            priceList={selectedPriceList}
            products={productsData?.data || []}
            onClose={() => setSelectedPriceList(null)}
          />
        </Modal>
      )}

      {/* Price list modal */}
      <Modal
        isOpen={isPriceListModalOpen}
        onClose={() => {
          setIsPriceListModalOpen(false)
          setEditingPriceList(null)
        }}
        title={editingPriceList ? 'Editar Lista de Precios' : 'Nueva Lista de Precios'}
        size="md"
      >
        <PriceListForm
          priceList={editingPriceList}
          onClose={() => {
            setIsPriceListModalOpen(false)
            setEditingPriceList(null)
          }}
          onSave={() => {
            queryClient.invalidateQueries({ queryKey: ['price-lists'] })
            setIsPriceListModalOpen(false)
            setEditingPriceList(null)
          }}
        />
      </Modal>
    </div>
  )
}

const PriceListDetail: React.FC<{
  priceList: PriceList
  products: Product[]
  onClose: () => void
}> = ({ priceList, products, onClose }) => {
  const [editingPrice, setEditingPrice] = useState<Price | null>(null)
  const [newPrice, setNewPrice] = useState({ product_id: '', price: '' })

  const pricesWithProducts = (priceList.prices || []).map(price => ({
    ...price,
    product: products.find(p => p.id === price.product_id)
  }))

  const unassignedProducts = products.filter(product => 
    !priceList.prices?.some(price => price.product_id === product.id)
  )

  const handleAddPrice = async () => {
    if (!newPrice.product_id || !newPrice.price) return

    try {
      await AdminService.createPrice({
        price_list_id: priceList.id,
        product_id: newPrice.product_id,
        price: parseFloat(newPrice.price),
      })
      
      setNewPrice({ product_id: '', price: '' })
      toast.success('Precio agregado')
    } catch (error) {
      toast.error('Error al agregar precio')
    }
  }

  const handleUpdatePrice = async (priceId: string, newPriceValue: number) => {
    try {
      await AdminService.updatePrice(priceId, { price: newPriceValue })
      toast.success('Precio actualizado')
    } catch (error) {
      toast.error('Error al actualizar precio')
    }
  }

  const priceColumns: ColumnDef<Price & { product?: Product }>[] = [
    {
      accessorKey: 'product.name',
      header: 'Producto',
      cell: ({ row }) => (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
            <Package className="w-4 h-4 text-gray-400" />
          </div>
          <div>
            <div className="font-medium text-gray-900">
              {row.original.product?.name || 'Producto eliminado'}
            </div>
            {row.original.product?.sku && (
              <div className="text-sm text-gray-500">SKU: {row.original.product.sku}</div>
            )}
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'price',
      header: 'Precio',
      cell: ({ row, getValue }) => (
        <div className="font-medium">
          {editingPrice?.id === row.original.id ? (
            <input
              type="number"
              defaultValue={getValue() as number}
              onBlur={(e) => {
                handleUpdatePrice(row.original.id, parseFloat(e.target.value))
                setEditingPrice(null)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleUpdatePrice(row.original.id, parseFloat(e.currentTarget.value))
                  setEditingPrice(null)
                }
              }}
              className="w-24 px-2 py-1 border border-primary-300 rounded focus:ring-2 focus:ring-primary-500"
              autoFocus
            />
          ) : (
            <button
              onClick={() => setEditingPrice(row.original)}
              className="text-left hover:text-primary-600"
            >
              {formatCurrency(getValue() as number)}
            </button>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'product.unit',
      header: 'Unidad',
      cell: ({ getValue }) => getValue() || 'N/A',
    },
  ]

  return (
    <div className="space-y-6">
      {/* Add new price */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Agregar Precio</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <select
            value={newPrice.product_id}
            onChange={(e) => setNewPrice({ ...newPrice, product_id: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="">Seleccionar producto</option>
            {unassignedProducts.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name} {product.sku && `(${product.sku})`}
              </option>
            ))}
          </select>
          
          <input
            type="number"
            value={newPrice.price}
            onChange={(e) => setNewPrice({ ...newPrice, price: e.target.value })}
            placeholder="Precio"
            min="0"
            step="0.01"
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
          
          <button
            onClick={handleAddPrice}
            disabled={!newPrice.product_id || !newPrice.price}
            className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Agregar
          </button>
        </div>
      </div>

      {/* Prices table */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Precios Configurados ({pricesWithProducts.length})
        </h3>
        <DataTable
          data={pricesWithProducts}
          columns={priceColumns}
          isLoading={false}
          searchPlaceholder="Buscar productos..."
        />
      </div>
    </div>
  )
}

const PriceListForm: React.FC<{
  priceList?: PriceList | null
  onClose: () => void
  onSave: () => void
}> = ({ priceList, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: priceList?.name || '',
    currency: priceList?.currency || 'USD',
  })

  const [isLoading, setIsLoading] = useState(false)

  const currencies = [
    { code: 'USD', name: 'Dólar Estadounidense' },
    { code: 'MXN', name: 'Peso Mexicano' },
    { code: 'EUR', name: 'Euro' },
    { code: 'COP', name: 'Peso Colombiano' },
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (priceList) {
        await AdminService.updatePriceList(priceList.id, formData)
        toast.success('Lista de precios actualizada')
      } else {
        await AdminService.createPriceList(formData)
        toast.success('Lista de precios creada')
      }
      onSave()
    } catch (error) {
      toast.error('Error al guardar lista de precios')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Nombre de la Lista *
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          placeholder="Lista Mayorista, Lista Minorista, etc."
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Moneda
        </label>
        <select
          value={formData.currency}
          onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        >
          {currencies.map((currency) => (
            <option key={currency.code} value={currency.code}>
              {currency.code} - {currency.name}
            </option>
          ))}
        </select>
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

export default PriceLists