import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  Plus, 
  Users as UsersIcon, 
  Shield,
  Phone,
} from 'lucide-react'
import DataTable from '@/components/tables/DataTable'
import Modal from '@/components/ui/Modal'
import Badge from '@/components/ui/Badge'
import { AdminService } from '@/services/adminService'
import { formatDate, getRoleColor } from '@/lib/utils'
import type { ColumnDef } from '@tanstack/react-table'
import type { UserProfile } from '@/types'
import { UserRole } from "@/config/constants"
import toast from 'react-hot-toast'

const Users: React.FC = () => {
  const queryClient = useQueryClient()
  const [page, setPage] = useState(0)
  const [search, setSearch] = useState('')
  const [isUserModalOpen, setIsUserModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null)

  const { data: usersData, isLoading } = useQuery({
    queryKey: ['users', page, search],
    queryFn: () => AdminService.getUsers({
      page,
      limit: 25,
      search: search || undefined,
    }),
  })

  const deleteUserMutation = useMutation({
    mutationFn: (userId: string) => AdminService.deleteUser(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      toast.success('Usuario eliminado')
    },
    onError: () => {
      toast.error('Error al eliminar usuario')
    },
  })

  const handleEditUser = (user: UserProfile) => {
    setEditingUser(user)
    setIsUserModalOpen(true)
  }

  const handleDeleteUser = async (userId: string) => {
    if (window.confirm('¿Estás seguro de eliminar este usuario?')) {
      deleteUserMutation.mutate(userId)
    }
  }

  const getRoleBadgeVariant = (role: UserRole) => {
    switch (role) {
      case 'ADMIN': return 'error'
      case 'SUPERVISOR': return 'warning'
      case 'VENDEDOR': return 'info'
      case 'REPARTIDOR': return 'success'
      default: return 'default'
    }
  }

  const columns: ColumnDef<UserProfile>[] = [
    {
      accessorKey: 'full_name',
      header: 'Usuario',
      cell: ({ row }) => (
        <div className="flex items-center space-x-3">
          <div 
            className="w-10 h-10 rounded-full flex items-center justify-center text-white font-medium"
            style={{ backgroundColor: getRoleColor(row.original.role) }}
          >
            {row.original.full_name?.[0]?.toUpperCase() || '?'}
          </div>
          <div>
            <div className="font-medium text-gray-900">
              {row.original.full_name || 'Sin nombre'}
            </div>
            {row.original.email && (
              <div className="text-sm text-gray-500">{row.original.email}</div>
            )}
          </div>
        </div>
      ),
    },
    {
      accessorKey: 'role',
      header: 'Rol',
      cell: ({ getValue }) => (
        <Badge variant={getRoleBadgeVariant(getValue() as UserRole)}>
          {getValue() as string}
        </Badge>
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
      accessorKey: 'is_active',
      header: 'Estado',
      cell: ({ getValue }) => (
        <Badge variant={getValue() ? 'success' : 'error'}>
          {getValue() ? 'Activo' : 'Inactivo'}
        </Badge>
      ),
    },
    {
      accessorKey: 'created_at',
      header: 'Creado',
      cell: ({ getValue }) => {
        const date = getValue() as string
        return date ? formatDate(date, 'short') : 'N/A'
      },
    },
    {
      id: 'actions',
      header: 'Acciones',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleEditUser(row.original)}
            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
          >
            Editar
          </button>
          <button
            onClick={() => handleDeleteUser(row.original.id)}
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
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Usuarios</h1>
          <p className="text-gray-600">
            Administra los usuarios del sistema
          </p>
        </div>
        
        <button
          onClick={() => {
            setEditingUser(null)
            setIsUserModalOpen(true)
          }}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nuevo Usuario
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Usuarios</p>
              <p className="text-2xl font-bold text-gray-900">
                {usersData?.count || 0}
              </p>
            </div>
            <UsersIcon className="w-8 h-8 text-primary-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Vendedores</p>
              <p className="text-2xl font-bold text-gray-900">
                {usersData?.data.filter(u => u.role === 'VENDEDOR').length || 0}
              </p>
            </div>
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <UsersIcon className="w-5 h-5 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Supervisores</p>
              <p className="text-2xl font-bold text-gray-900">
                {usersData?.data.filter(u => u.role === 'SUPERVISOR').length || 0}
              </p>
            </div>
            <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Activos</p>
              <p className="text-2xl font-bold text-gray-900">
                {usersData?.data.filter(u => u.is_active).length || 0}
              </p>
            </div>
            <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Users table */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">
              Lista de Usuarios
            </h2>
            <input
              type="text"
              placeholder="Buscar usuarios..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>
        
        <div className="p-6">
          <DataTable
            data={usersData?.data || []}
            columns={columns}
            isLoading={isLoading}
          />
        </div>
      </div>

      {/* User modal */}
      <Modal
        isOpen={isUserModalOpen}
        onClose={() => {
          setIsUserModalOpen(false)
          setEditingUser(null)
        }}
        title={editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}
        size="md"
      >
        <UserForm
          user={editingUser}
          onClose={() => {
            setIsUserModalOpen(false)
            setEditingUser(null)
          }}
          onSave={() => {
            queryClient.invalidateQueries({ queryKey: ['users'] })
            setIsUserModalOpen(false)
            setEditingUser(null)
          }}
        />
      </Modal>
    </div>
  )
}

const UserForm: React.FC<{
  user?: UserProfile | null
  onClose: () => void
  onSave: () => void
}> = ({ user, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    email: user?.email || '',
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    role: user?.role || 'VENDEDOR' as UserRole,
    is_active: user?.is_active ?? true,
    password: '',
  })

  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (user) {
        await AdminService.updateUser(user.id, {
          full_name: formData.full_name,
          phone: formData.phone,
          role: formData.role,
          is_active: formData.is_active,
        })
        toast.success('Usuario actualizado')
      } else {
        await AdminService.createUser({
          email: formData.email,
          full_name: formData.full_name,
          phone: formData.phone,
          role: formData.role,
          is_active: formData.is_active,
          password: formData.password, // ahora permitido por el tipo
        })
        toast.success('Usuario creado')
      }
      onSave()
    } catch (_error) {
      toast.error('Error al guardar usuario')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {!user && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email *
          </label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="usuario@empresa.com"
          />
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Nombre Completo *
        </label>
        <input
          type="text"
          value={formData.full_name}
          onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          placeholder="Juan Pérez"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Teléfono
        </label>
        <input
          type="tel"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          placeholder="+52 555 123 4567"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Rol
        </label>
        <select
          value={formData.role}
          onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        >
          <option value="VENDEDOR">Vendedor</option>
          <option value="REPARTIDOR">Repartidor</option>
          <option value="SUPERVISOR">Supervisor</option>
          <option value="ADMIN">Administrador</option>
        </select>
      </div>

      {!user && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Contraseña *
          </label>
          <input
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="Contraseña temporal"
          />
          <p className="text-xs text-gray-500 mt-1">
            (Nota: la contraseña se ignora en esta versión del cliente; crea el usuario de Auth en el backend con service role.)
          </p>
        </div>
      )}

      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="is_active"
          checked={formData.is_active}
          onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
        />
        <label htmlFor="is_active" className="text-sm font-medium text-gray-700">
          Usuario activo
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

export default Users
