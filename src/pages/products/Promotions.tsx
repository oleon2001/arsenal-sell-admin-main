import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  Plus, 
  Edit, 
  Trash2, 
  Gift, 
  Calendar,
  Percent,
  Tag,
  Target,
} from 'lucide-react'
import DataTable from '@/components/tables/DataTable'
import Modal from '@/components/ui/Modal'
import Badge from '@/components/ui/Badge'
import { AdminService } from '@/services/adminService'
import { formatDate, formatCurrency } from '@/lib/utils'
import type { ColumnDef } from '@tanstack/react-table'
import type { Product } from '@/types'
import toast from 'react-hot-toast'

interface Promotion {
  id: string
  name: string
  starts_at: string
  ends_at: string
  json_rules: PromotionRules
  active: boolean
  created_at: string
  products?: Product[]
}

interface PromotionRules {
  type: 'percentage' | 'fixed_amount' | 'buy_x_get_y' | 'bulk_discount'
  value?: number
  buy_quantity?: number
  get_quantity?: number
  min_quantity?: number
  product_ids?: string[]
  customer_types?: string[]
}

const Promotions: React.FC = () => {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [isPromotionModalOpen, setIsPromotionModalOpen] = useState(false)
  const [editingPromotion, setEditingPromotion] = useState<Promotion | null>(null)
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'inactive'>('all')

  // Mock data - replace with real API calls
  const promotions: Promotion[] = [
    {
      id: '1',
      name: 'Descuento 20% Bebidas',
      starts_at: new Date().toISOString().split('T')[0],
      ends_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      json_rules: {
        type: 'percentage',
        value: 20,
        product_ids: ['1', '2'],
      },
      active: true,
      created_at: new Date().toISOString(),
    },
    {
      id: '2',
      name: 'Compra 2 lleva 3',
      starts_at: new Date().toISOString().split('T')[0],
      ends_at: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      json_rules: {
        type: 'buy_x_get_y',
        buy_quantity: 2,
        get_quantity: 3,
        product_ids: ['3', '4'],
      },
      active: true,
      created_at: new Date().toISOString(),
    },
    {
      id: '3',
      name: 'Descuento por Volumen',
      starts_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      ends_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      json_rules: {
        type: 'bulk_discount',
        value: 15,
        min_quantity: 10,
      },
      active: false,
      created_at: new Date().toISOString(),
    },
  ]

  // Fetch products
  const { data: productsData } = useQuery({
    queryKey: ['products', 'for-promotions'],
    queryFn: () => AdminService.getProducts({ page: 0, limit: 1000 }),
  })

  const handleEditPromotion = (promotion: Promotion) => {
    setEditingPromotion(promotion)
    setIsPromotionModalOpen(true)
  }

  const handleDeletePromotion = async (promotionId: string) => {
    if (window.confirm('¿Estás seguro de eliminar esta promoción?')) {
      // Implement delete promotion logic
      toast.success('Promoción eliminada')
    }
  }

  const handleTogglePromotion = async (promotionId: string, active: boolean) => {
    try {
      // Implement toggle promotion logic
      toast.success(`Promoción ${active ? 'activada' : 'desactivada'}`)
    } catch (error) {
      toast.error('Error al cambiar estado de promoción')
    }
  }

  const getPromotionTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      percentage: 'Descuento %',
      fixed_amount: 'Descuento Fijo',
      buy_x_get_y: 'Compra X Lleva Y',
      bulk_discount: 'Descuento por Volumen',
    }
    return labels[type] || type
  }

  const getPromotionDescription = (rules: PromotionRules) => {
    switch (rules.type) {
      case 'percentage':
        return `${rules.value}% de descuento`
      case 'fixed_amount':
        return `${formatCurrency(rules.value || 0)} de descuento`
      case 'buy_x_get_y':
        return `Compra ${rules.buy_quantity} lleva ${rules.get_quantity}`
      case 'bulk_discount':
        return `${rules.value}% desc. comprando ${rules.min_quantity}+ unidades`
      default:
        return 'Promoción personalizada'
    }
  }

  const filteredPromotions = promotions.filter(promotion => {
    const matchesSearch = promotion.name.toLowerCase().includes(search.toLowerCase())
    const matchesFilter = activeFilter === 'all' || 
      (activeFilter === 'active' && promotion.active) ||
      (activeFilter === 'inactive' && !promotion.active)
    
    return matchesSearch && matchesFilter
  })

  const columns: ColumnDef<Promotion>[] = [
    {
      accessorKey: 'name',
      header: 'Promoción',
      cell: ({ row }) => (
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
            <Gift className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <div className="font-medium text-gray-900">{row.original.name}</div>
            <div className="text-sm text-gray-500">
              {getPromotionDescription(row.original.json_rules)}
            </div>
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'json_rules.type',
      header: 'Tipo',
      cell: ({ row }) => (
        <Badge variant="info" size="sm">
          {getPromotionTypeLabel(row.original.json_rules.type)}
        </Badge>
      ),
    },
    {
      accessorKey: 'starts_at',
      header: 'Fecha Inicio',
      cell: ({ getValue }) => formatDate(getValue() as string, 'short'),
    },
    {
      accessorKey: 'ends_at',
      header: 'Fecha Fin',
      cell: ({ getValue }) => {
        const endDate = new Date(getValue() as string)
        const now = new Date()
        const isExpired = endDate < now
        
        return (
          <div className={isExpired ? 'text-red-600' : 'text-gray-900'}>
            {formatDate(getValue() as string, 'short')}
          </div>
        )
      },
    },
    {
      accessorKey: 'active',
      header: 'Estado',
      cell: ({ getValue, row }) => {
        const isActive = getValue() as boolean
        const endDate = new Date(row.original.ends_at)
        const now = new Date()
        const isExpired = endDate < now
        
        if (isExpired) {
          return <Badge variant="error">Expirada</Badge>
        }
        
        return (
          <Badge variant={isActive ? 'success' : 'warning'}>
            {isActive ? 'Activa' : 'Inactiva'}
          </Badge>
        )
      },
    },
    {
      id: 'actions',
      header: 'Acciones',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleTogglePromotion(row.original.id, !row.original.active)}
            className={`text-sm font-medium ${
              row.original.active 
                ? 'text-yellow-600 hover:text-yellow-700' 
                : 'text-green-600 hover:text-green-700'
            }`}
          >
            {row.original.active ? 'Desactivar' : 'Activar'}
          </button>
          <button
            onClick={() => handleEditPromotion(row.original)}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            Editar
          </button>
          <button
            onClick={() => handleDeletePromotion(row.original.id)}
            className="text-red-600 hover:text-red-700 text-sm font-medium"
          >
            Eliminar
          </button>
        </div>
      ),
    },
  ]

  const activePromotions = promotions.filter(p => p.active && new Date(p.ends_at) > new Date())
  const expiredPromotions = promotions.filter(p => new Date(p.ends_at) < new Date())

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Promociones</h1>
          <p className="text-gray-600">
            Gestiona las promociones y descuentos de tus productos
          </p>
        </div>
        
        <button
          onClick={() => {
            setEditingPromotion(null)
            setIsPromotionModalOpen(true)
          }}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nueva Promoción
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex items-center justify-between">
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
            {[
              { key: 'all', label: 'Todas' },
              { key: 'active', label: 'Activas' },
              { key: 'inactive', label: 'Inactivas' },
            ].map((filter) => (
              <button
                key={filter.key}
                onClick={() => setActiveFilter(filter.key as any)}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                  activeFilter === filter.key
                    ? 'bg-white text-gray-900 shadow'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
          
          <input
            type="text"
            placeholder="Buscar promociones..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Promociones</p>
              <p className="text-2xl font-bold text-gray-900">{promotions.length}</p>
            </div>
            <Gift className="w-8 h-8 text-primary-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Activas</p>
              <p className="text-2xl font-bold text-gray-900">{activePromotions.length}</p>
            </div>
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <Target className="w-5 h-5 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Por Vencer (7 días)</p>
              <p className="text-2xl font-bold text-gray-900">
                {promotions.filter(p => {
                  const endDate = new Date(p.ends_at)
                  const weekFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
                  return endDate < weekFromNow && endDate > new Date()
                }).length}
              </p>
            </div>
            <Calendar className="w-8 h-8 text-yellow-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Expiradas</p>
              <p className="text-2xl font-bold text-gray-900">{expiredPromotions.length}</p>
            </div>
            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Promotions table */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Lista de Promociones
          </h2>
        </div>
        
        <div className="p-6">
          <DataTable
            data={filteredPromotions}
            columns={columns}
            isLoading={false}
          />
        </div>
      </div>

      {/* Promotion modal */}
      <Modal
        isOpen={isPromotionModalOpen}
        onClose={() => {
          setIsPromotionModalOpen(false)
          setEditingPromotion(null)
        }}
        title={editingPromotion ? 'Editar Promoción' : 'Nueva Promoción'}
        size="lg"
      >
        <PromotionForm
          promotion={editingPromotion}
          products={productsData?.data || []}
          onClose={() => {
            setIsPromotionModalOpen(false)
            setEditingPromotion(null)
          }}
          onSave={() => {
            setIsPromotionModalOpen(false)
            setEditingPromotion(null)
          }}
        />
      </Modal>
    </div>
  )
}

const PromotionForm: React.FC<{
  promotion?: Promotion | null
  products: Product[]
  onClose: () => void
  onSave: () => void
}> = ({ promotion, products, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: promotion?.name || '',
    starts_at: promotion?.starts_at || new Date().toISOString().split('T')[0],
    ends_at: promotion?.ends_at || '',
    type: promotion?.json_rules.type || 'percentage' as const,
    value: promotion?.json_rules.value || 0,
    buy_quantity: promotion?.json_rules.buy_quantity || 1,
    get_quantity: promotion?.json_rules.get_quantity || 1,
    min_quantity: promotion?.json_rules.min_quantity || 1,
    product_ids: promotion?.json_rules.product_ids || [],
    active: promotion?.active ?? true,
  })

  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const promotionData = {
        name: formData.name,
        starts_at: formData.starts_at,
        ends_at: formData.ends_at,
        active: formData.active,
        json_rules: {
          type: formData.type,
          ...(formData.type === 'percentage' || formData.type === 'fixed_amount' ? {
            value: formData.value,
          } : {}),
          ...(formData.type === 'buy_x_get_y' ? {
            buy_quantity: formData.buy_quantity,
            get_quantity: formData.get_quantity,
          } : {}),
          ...(formData.type === 'bulk_discount' ? {
            value: formData.value,
            min_quantity: formData.min_quantity,
          } : {}),
          product_ids: formData.product_ids,
        },
      }

      // Implement promotion creation/update logic
      toast.success(promotion ? 'Promoción actualizada' : 'Promoción creada')
      onSave()
    } catch (error) {
      toast.error('Error al guardar promoción')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Nombre de la Promoción *
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          placeholder="Descuento de Temporada"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Fecha de Inicio *
          </label>
          <input
            type="date"
            value={formData.starts_at}
            onChange={(e) => setFormData({ ...formData, starts_at: e.target.value })}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Fecha de Fin *
          </label>
          <input
            type="date"
            value={formData.ends_at}
            onChange={(e) => setFormData({ ...formData, ends_at: e.target.value })}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Tipo de Promoción
        </label>
        <select
          value={formData.type}
          onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        >
          <option value="percentage">Descuento Porcentual</option>
          <option value="fixed_amount">Descuento Fijo</option>
          <option value="buy_x_get_y">Compra X Lleva Y</option>
          <option value="bulk_discount">Descuento por Volumen</option>
        </select>
      </div>

      {/* Conditional fields based on promotion type */}
      {(formData.type === 'percentage' || formData.type === 'fixed_amount') && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {formData.type === 'percentage' ? 'Porcentaje de Descuento' : 'Monto de Descuento'}
          </label>
          <div className="relative">
            <input
              type="number"
              value={formData.value}
              onChange={(e) => setFormData({ ...formData, value: parseFloat(e.target.value) || 0 })}
              min="0"
              max={formData.type === 'percentage' ? '100' : undefined}
              step={formData.type === 'percentage' ? '1' : '0.01'}
              className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="0"
            />
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <span className="text-gray-500 text-sm">
                {formData.type === 'percentage' ? '%' : '$'}
              </span>
            </div>
          </div>
        </div>
      )}

      {formData.type === 'buy_x_get_y' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cantidad a Comprar
            </label>
            <input
              type="number"
              value={formData.buy_quantity}
              onChange={(e) => setFormData({ ...formData, buy_quantity: parseInt(e.target.value) || 1 })}
              min="1"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cantidad Total a Llevar
            </label>
            <input
              type="number"
              value={formData.get_quantity}
              onChange={(e) => setFormData({ ...formData, get_quantity: parseInt(e.target.value) || 1 })}
              min="1"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>
      )}

      {formData.type === 'bulk_discount' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cantidad Mínima
            </label>
            <input
              type="number"
              value={formData.min_quantity}
              onChange={(e) => setFormData({ ...formData, min_quantity: parseInt(e.target.value) || 1 })}
              min="1"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Porcentaje de Descuento
            </label>
            <div className="relative">
              <input
                type="number"
                value={formData.value}
                onChange={(e) => setFormData({ ...formData, value: parseFloat(e.target.value) || 0 })}
                min="0"
                max="100"
                step="1"
                className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                <span className="text-gray-500 text-sm">%</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Productos Aplicables
        </label>
        <div className="max-h-48 overflow-y-auto border border-gray-300 rounded-lg p-3">
          {products.map((product) => (
            <label key={product.id} className="flex items-center space-x-2 py-1">
              <input
                type="checkbox"
                checked={formData.product_ids.includes(product.id)}
                onChange={(e) => {
                  if (e.target.checked) {
                    setFormData({
                      ...formData,
                      product_ids: [...formData.product_ids, product.id]
                    })
                  } else {
                    setFormData({
                      ...formData,
                      product_ids: formData.product_ids.filter(id => id !== product.id)
                    })
                  }
                }}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <span className="text-sm text-gray-700">
                {product.name} {product.sku && `(${product.sku})`}
              </span>
            </label>
          ))}
        </div>
        <p className="mt-1 text-xs text-gray-500">
          {formData.product_ids.length === 0 
            ? 'Aplicable a todos los productos' 
            : `Seleccionados: ${formData.product_ids.length} productos`
          }
        </p>
      </div>

      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="active"
          checked={formData.active}
          onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
        />
        <label htmlFor="active" className="text-sm font-medium text-gray-700">
          Promoción activa
        </label>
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

export default Promotions