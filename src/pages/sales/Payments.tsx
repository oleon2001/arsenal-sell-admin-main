import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { 
  CreditCard, 
  DollarSign, 
  Clock, 
  CheckCircle,
  AlertCircle,
  Calendar,
  User,
  Plus,
} from 'lucide-react'
import DataTable from '@/components/tables/DataTable'
import Modal from '@/components/ui/Modal'
import Badge from '@/components/ui/Badge'
import { AdminService } from '@/services/adminService'
import { formatDate, formatCurrency } from '@/lib/utils'
import type { ColumnDef } from '@tanstack/react-table'
import type { Payment } from '@/types'
import toast from 'react-hot-toast'

const Payments: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState<'pending' | 'completed'>('pending')
  const [isNewPaymentModalOpen, setIsNewPaymentModalOpen] = useState(false)

  // Fetch payments
  const { data: paymentsData, isLoading, refetch } = useQuery({
    queryKey: ['payments', selectedTab],
    queryFn: () => AdminService.getPayments({
      status: selectedTab === 'pending' ? 'PENDING' : 'COMPLETED',
    }),
  })

  const columns: ColumnDef<Payment>[] = [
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
      accessorKey: 'amount',
      header: 'Monto',
      cell: ({ getValue }) => (
        <div className="font-medium text-right">
          {formatCurrency(getValue() as number)}
        </div>
      ),
    },
    {
      accessorKey: 'method',
      header: 'Método',
      cell: ({ getValue }) => {
        const method = getValue() as string
        const methodLabels: Record<string, string> = {
          'EFECTIVO': 'Efectivo',
          'TARJETA': 'Tarjeta',
          'TRANSFERENCIA': 'Transferencia',
          'CHEQUE': 'Cheque',
        }
        return methodLabels[method] || method
      },
    },
    {
      accessorKey: 'user.full_name',
      header: 'Cobrador',
      cell: ({ row }) => row.original.user?.full_name || 'N/A',
    },
    {
      accessorKey: 'paid_at',
      header: 'Fecha',
      cell: ({ getValue }) => formatDate(getValue() as string, 'time'),
    },
    {
      id: 'actions',
      header: 'Acciones',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
            Ver Detalles
          </button>
          {selectedTab === 'pending' && (
            <button className="text-green-600 hover:text-green-700 text-sm font-medium">
              Confirmar
            </button>
          )}
        </div>
      ),
    },
  ]

  const pendingPayments = paymentsData?.data.filter(p => p.status === 'PENDING') || []
  const completedPayments = paymentsData?.data.filter(p => p.status === 'COMPLETED') || []
  const totalPending = pendingPayments.reduce((sum, p) => sum + p.amount, 0)
  const totalCompleted = completedPayments.reduce((sum, p) => sum + p.amount, 0)

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Cobros</h1>
          <p className="text-gray-600">
            Control de pagos y cobranzas
          </p>
        </div>
        
        <button
          onClick={() => setIsNewPaymentModalOpen(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Registrar Cobro
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Cobros Pendientes</p>
              <p className="text-2xl font-bold text-gray-900">
                {pendingPayments.length}
              </p>
              <p className="text-sm text-gray-500">
                {formatCurrency(totalPending)}
              </p>
            </div>
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Cobros Hoy</p>
              <p className="text-2xl font-bold text-gray-900">12</p>
              <p className="text-sm text-gray-500">
                {formatCurrency(8450)}
              </p>
            </div>
            <div className="p-2 bg-green-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Meta Mensual</p>
              <p className="text-2xl font-bold text-gray-900">78%</p>
              <p className="text-sm text-gray-500">
                {formatCurrency(156000)} / {formatCurrency(200000)}
              </p>
            </div>
            <div className="p-2 bg-blue-100 rounded-lg">
              <DollarSign className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Vencidos</p>
              <p className="text-2xl font-bold text-gray-900">3</p>
              <p className="text-sm text-gray-500">
                {formatCurrency(4200)}
              </p>
            </div>
            <div className="p-2 bg-red-100 rounded-lg">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Payments table */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Lista de Cobros
            </h2>
            
            {/* Tab switcher */}
            <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
              <button
                onClick={() => setSelectedTab('pending')}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                  selectedTab === 'pending'
                    ? 'bg-white text-gray-900 shadow'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Pendientes ({pendingPayments.length})
              </button>
              <button
                onClick={() => setSelectedTab('completed')}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                  selectedTab === 'completed'
                    ? 'bg-white text-gray-900 shadow'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Completados ({completedPayments.length})
              </button>
            </div>
          </div>
        </div>
        
        <div className="p-6">
          <DataTable
            data={selectedTab === 'pending' ? pendingPayments : completedPayments}
            columns={columns}
            isLoading={isLoading}
            searchPlaceholder="Buscar cobros..."
          />
        </div>
      </div>

      {/* New payment modal */}
      <Modal
        isOpen={isNewPaymentModalOpen}
        onClose={() => setIsNewPaymentModalOpen(false)}
        title="Registrar Nuevo Cobro"
        size="md"
      >
        <NewPaymentForm
          onClose={() => setIsNewPaymentModalOpen(false)}
          onSave={() => {
            setIsNewPaymentModalOpen(false)
            refetch()
          }}
        />
      </Modal>
    </div>
  )
}

const NewPaymentForm: React.FC<{
  onClose: () => void
  onSave: () => void
}> = ({ onClose, onSave }) => {
  const [formData, setFormData] = useState({
    customer_id: '',
    amount: '',
    method: 'EFECTIVO',
    notes: '',
  })

  const [isLoading, setIsLoading] = useState(false)

  // Fetch customers for selection
  const { data: customersData } = useQuery({
    queryKey: ['customers', 'for-payment'],
    queryFn: () => AdminService.getCustomers({ page: 0, limit: 1000 }),
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      await AdminService.createPayment({
        customer_id: formData.customer_id,
        amount: parseFloat(formData.amount),
        method: formData.method,
        notes: formData.notes || undefined,
        paid_at: new Date().toISOString(),
      })
      
      toast.success('Cobro registrado exitosamente')
      onSave()
    } catch (error) {
      toast.error('Error al registrar cobro')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Cliente *
        </label>
        <select
          value={formData.customer_id}
          onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        >
          <option value="">Seleccionar cliente</option>
          {customersData?.data.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.name} {customer.code ? `(${customer.code})` : ''}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Monto *
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <span className="text-gray-500 text-sm">$</span>
          </div>
          <input
            type="number"
            value={formData.amount}
            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            required
            min="0"
            step="0.01"
            className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="0.00"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Método de Pago
        </label>
        <select
          value={formData.method}
          onChange={(e) => setFormData({ ...formData, method: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        >
          <option value="EFECTIVO">Efectivo</option>
          <option value="TARJETA">Tarjeta</option>
          <option value="TRANSFERENCIA">Transferencia</option>
          <option value="CHEQUE">Cheque</option>
        </select>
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
          placeholder="Observaciones del cobro..."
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
          {isLoading ? 'Registrando...' : 'Registrar Cobro'}
        </button>
      </div>
    </form>
  )
}

export default Payments