import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Edit, Trash2, Package, MapPin } from 'lucide-react'
import DataTable from '@/components/tables/DataTable'
import Modal from '@/components/ui/Modal'
import { AdminService } from '@/services/adminService'
import { formatDate } from '@/lib/utils'
import type { ColumnDef } from '@tanstack/react-table'
import type { Warehouse } from '@/types'
import toast from 'react-hot-toast'

const Warehouses: React.FC = () => {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [isWarehouseModalOpen, setIsWarehouseModalOpen] = useState(false)
  const [editingWarehouse, setEditingWarehouse] = useState<Warehouse | null>(null)

  // Fetch warehouses
  const { data: warehousesData, isLoading } = useQuery({
    queryKey: ['warehouses', page, search],
    queryFn: () => AdminService.getWarehouses({
      page,
      limit: 25,
      search: search || undefined,
    }),
  })

  // Delete warehouse mutation
  const deleteWarehouseMutation = useMutation({
    mutationFn: (warehouseId: string) => AdminService.deleteWarehouse(warehouseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['warehouses'] })
      toast.success('Almacén eliminado')
    },
    onError: () => {
      toast.error('Error al eliminar almacén')
    },
  })

  const handleEditWarehouse = (warehouse: Warehouse) => {
    setEditingWarehouse(warehouse)
    setIsWarehouseModalOpen(true)
  }

  const handleDeleteWarehouse = async (warehouseId: string) => {
    if (window.confirm('¿Estás seguro de eliminar este almacén?')) {
      deleteWarehouseMutation.mutate(warehouseId)
    }
  }

  const columns: ColumnDef<Warehouse>[] = [
    {
      accessorKey: 'name',
      header: 'Almacén',
      cell: ({ row }) => (
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
            <Package className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <div className="font-medium text-gray-900">{row.original.name}</div>
            {row.original.address && (
              <div className="text-sm text-gray-500 flex items-center">
                <MapPin className="w-3 h-3 mr-1" />
                {row.original.address}
              </div>
            )}
          </div>
        </div>
      ),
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
            onClick={() => handleEditWarehouse(row.original)}
            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
          >
            Editar
          </button>
          <button
            onClick={() => handleDeleteWarehouse(row.original.id)}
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
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Almacenes</h1>
          <p className="text-gray-600">
            Administra los almacenes de tu empresa
          </p>
        </div>
        
        <button
          onClick={() => {
            setEditingWarehouse(null)
            setIsWarehouseModalOpen(true)
          }}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nuevo Almacén
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Almacenes</p>
              <p className="text-2xl font-bold text-gray-900">
                {warehousesData?.count || 0}
              </p>
            </div>
            <Package className="w-8 h-8 text-primary-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Productos en Stock</p>
              <p className="text-2xl font-bold text-gray-900">1,247</p>
            </div>
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <Package className="w-5 h-5 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Stock Bajo</p>
              <p className="text-2xl font-bold text-gray-900">23</p>
            </div>
            <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Package className="w-5 h-5 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Warehouses table */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Lista de Almacenes
            </h2>
            <input
              type="text"
              placeholder="Buscar almacenes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>
        
        <div className="p-6">
          <DataTable
            data={warehousesData?.data || []}
            columns={columns}
            isLoading={isLoading}
          />
        </div>
      </div>

      {/* Warehouse modal */}
      <Modal
        isOpen={isWarehouseModalOpen}
        onClose={() => {
          setIsWarehouseModalOpen(false)
          setEditingWarehouse(null)
        }}
        title={editingWarehouse ? 'Editar Almacén' : 'Nuevo Almacén'}
        size="md"
      >
        <WarehouseForm
          warehouse={editingWarehouse}
          onClose={() => {
            setIsWarehouseModalOpen(false)
            setEditingWarehouse(null)
          }}
          onSave={() => {
            queryClient.invalidateQueries({ queryKey: ['warehouses'] })
            setIsWarehouseModalOpen(false)
            setEditingWarehouse(null)
          }}
        />
      </Modal>
    </div>
  )
}

const WarehouseForm: React.FC<{
  warehouse?: Warehouse | null
  onClose: () => void
  onSave: () => void
}> = ({ warehouse, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: warehouse?.name || '',
    address: warehouse?.address || '',
  })

  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (warehouse) {
        await AdminService.updateWarehouse(warehouse.id, formData)
        toast.success('Almacén actualizado')
      } else {
        await AdminService.createWarehouse(formData)
        toast.success('Almacén creado')
      }
      onSave()
    } catch (error) {
      toast.error('Error al guardar almacén')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Nombre del Almacén *
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          placeholder="Almacén Central"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Dirección
        </label>
        <textarea
          value={formData.address}
          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          placeholder="Dirección del almacén..."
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
          {isLoading ? 'Guardando...' : 'Guardar'}
        </button>
      </div>
    </form>
  )
}

export default Warehouses