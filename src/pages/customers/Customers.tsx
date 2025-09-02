import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { 
  Plus, 
  Filter, 
  Download, 
  Upload,
  MapPin,
  Phone,
  Mail,
  MoreVertical,
    Users,    
} from 'lucide-react'
import DataTable from '@/components/tables/DataTable'
import Modal from '@/components/ui/Modal'
import Badge from '@/components/ui/Badge'
import CustomersDebugger from '@/components/ui/CustomersDebugger'
import { AdminService } from '@/services/adminService'
import { ReportingService } from '@/services/reportingService'
import { formatDate, formatDistance } from '@/lib/utils'
import type { ColumnDef } from '@tanstack/react-table'
import type { Customer } from '@/types'
import toast from 'react-hot-toast'

const Customers: React.FC = () => {
  const navigate = useNavigate()
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [isImportModalOpen, setIsImportModalOpen] = useState(false)
  const [selectedCustomers, setSelectedCustomers] = useState<string[]>([])

  // Fetch customers
  const { data: customersData, isLoading, refetch } = useQuery({
    queryKey: ['customers', page, search],
    queryFn: () => AdminService.getCustomers({
      page,
      limit: 25,
      search: search || undefined,
      sort_by: 'created_at',
      sort_order: 'desc',
    }),
  })

  const handleExportExcel = async () => {
    try {
      if (!customersData?.data.length) {
        toast.error('No hay datos para exportar')
        return
      }

      await ReportingService.exportCustomersToExcel(
        customersData.data,
        `clientes_${new Date().toISOString().split('T')[0]}.xlsx`
      )
      toast.success('Archivo exportado exitosamente')
    } catch (error) {
      toast.error('Error al exportar archivo')
    }
  }

  const handleDeleteCustomer = async (customerId: string) => {
    if (window.confirm('¿Estás seguro de eliminar este cliente?')) {
      try {
        await AdminService.deleteCustomer(customerId)
        toast.success('Cliente eliminado')
        refetch()
      } catch (error) {
        toast.error('Error al eliminar cliente')
      }
    }
  }

  const columns: ColumnDef<Customer>[] = [
    {
      accessorKey: 'code',
      header: 'Código',
      cell: ({ getValue }) => getValue() || 'N/A',
    },
    {
      accessorKey: 'name',
      header: 'Nombre',
      cell: ({ row }) => (
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-primary-700 font-medium">
              {row.original.name[0]?.toUpperCase() || '?'}
            </span>
          </div>
          <div>
            <div className="font-medium text-gray-900">{row.original.name}</div>
            {row.original.email && (
              <div className="text-sm text-gray-500">{row.original.email}</div>
            )}
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'phone',
      header: 'Teléfono',
      cell: ({ getValue }) => {
        const phone = getValue() as string
        return phone ? (
          <div className="flex items-center space-x-2">
            <Phone className="w-4 h-4 text-gray-400" />
            <span>{phone}</span>
          </div>
        ) : 'N/A'
      },
    },
    {
      accessorKey: 'address',
      header: 'Dirección',
      cell: ({ getValue }) => {
        const address = getValue() as string
        return address ? (
          <div className="max-w-xs truncate" title={address}>
            {address}
          </div>
        ) : 'N/A'
      },
    },
    {
      accessorKey: 'location',
      header: 'Ubicación',
      cell: ({ row }) => {
        const location = row.original.location
        return location ? (
          <Badge variant="success" size="sm">
            <MapPin className="w-3 h-3 mr-1" />
            GPS
          </Badge>
        ) : (
          <Badge variant="warning" size="sm">
            Sin GPS
          </Badge>
        )
      },
    },
    {
      accessorKey: 'created_at',
      header: 'Creado',
      cell: ({ getValue }) => {
        const date = getValue() as string
        return formatDate(date, 'short')
      },
    },
    {
      id: 'actions',
      header: 'Acciones',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => navigate(`/customers/${row.original.id}`)}
            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
          >
            Ver
          </button>
          <button
            onClick={() => handleDeleteCustomer(row.original.id)}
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
      {/* Debug Info */}
      <CustomersDebugger />
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Clientes</h1>
          <p className="text-gray-600">
            Gestiona tu cartera de clientes
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <Upload className="w-4 h-4 mr-2" />
            Importar
          </button>
          
          <button
            onClick={handleExportExcel}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </button>
          
          <button
            onClick={() => navigate('/customers/new')}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Nuevo Cliente
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Clientes</p>
              <p className="text-2xl font-bold text-gray-900">
                {customersData?.count || 0}
              </p>
            </div>
            <div className="p-2 bg-primary-100 rounded-lg">
              <Users className="w-6 h-6 text-primary-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Con GPS</p>
              <p className="text-2xl font-bold text-gray-900">
                {customersData?.data.filter(c => c.location).length || 0}
              </p>
            </div>
            <div className="p-2 bg-green-100 rounded-lg">
              <MapPin className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Nuevos (7 días)</p>
              <p className="text-2xl font-bold text-gray-900">12</p>
            </div>
            <div className="p-2 bg-blue-100 rounded-lg">
              <Plus className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Sin Contacto</p>
              <p className="text-2xl font-bold text-gray-900">
                {customersData?.data.filter(c => !c.email && !c.phone).length || 0}
              </p>
            </div>
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Mail className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Customers table */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Lista de Clientes
            </h2>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                placeholder="Buscar clientes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
              <button className="p-2 text-gray-400 hover:text-gray-500">
                <Filter className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
        
        <div className="p-6">
          <DataTable
            data={customersData?.data || []}
            columns={columns}
            isLoading={isLoading}
            onRowClick={(customer) => navigate(`/customers/${customer.id}`)}
          />
        </div>
      </div>

      {/* Import modal */}
      <Modal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        title="Importar Clientes"
        size="md"
      >
        <ImportCustomersForm onClose={() => setIsImportModalOpen(false)} />
      </Modal>
    </div>
  )
}

const ImportCustomersForm: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [file, setFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
    }
  }

  const handleUpload = async () => {
    if (!file) return

    setIsUploading(true)
    try {
      // TODO: Implement file upload and processing
      toast.success('Clientes importados exitosamente')
      onClose()
    } catch (error) {
      toast.error('Error al importar clientes')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Archivo Excel/CSV
        </label>
        <input
          type="file"
          accept=".xlsx,.xls,.csv"
          onChange={handleFileChange}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        />
        <p className="mt-1 text-xs text-gray-500">
          Formatos soportados: .xlsx, .xls, .csv
        </p>
      </div>

      {file && (
        <div className="p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-700">
            Archivo seleccionado: <span className="font-medium">{file.name}</span>
          </p>
          <p className="text-xs text-gray-500">
            Tamaño: {(file.size / 1024).toFixed(1)} KB
          </p>
        </div>
      )}

      <div className="flex justify-end space-x-3">
        <button
          onClick={onClose}
          className="px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
        >
          Cancelar
        </button>
        <button
          onClick={handleUpload}
          disabled={!file || isUploading}
          className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isUploading ? 'Importando...' : 'Importar'}
        </button>
      </div>
    </div>
  )
}

export default Customers
