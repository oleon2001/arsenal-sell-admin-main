import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { 
  Plus, 
  Clock, 
  Calendar, 
  User,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
} from 'lucide-react'
import DataTable from '@/components/tables/DataTable'
import Modal from '@/components/ui/Modal'
import Badge from '@/components/ui/Badge'
import { AdminService } from '@/services/adminService'
import { formatDate } from '@/lib/utils'
import type { ColumnDef } from '@tanstack/react-table'
import type { UserProfile, UserRole } from '@/types'
import toast from 'react-hot-toast'

interface Schedule {
  id: string
  user_id: string
  day_of_week: number // 0 = Sunday, 1 = Monday, etc.
  start_time: string
  end_time: string
  break_start?: string
  break_end?: string
  is_active: boolean
  created_at: string
  user?: UserProfile
}

interface WeeklySchedule {
  user_id: string
  user?: UserProfile
  schedules: Schedule[]
}

const Schedules: React.FC = () => {
  const queryClient = useQueryClient()
  const [selectedUser, setSelectedUser] = useState<string>('')
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false)
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null)

  const daysOfWeek = [
    'Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'
  ]

  // Mock data - replace with real API calls
  const schedules: Schedule[] = [
    {
      id: '1',
      user_id: '1',
      day_of_week: 1,
      start_time: '08:00',
      end_time: '17:00',
      break_start: '12:00',
      break_end: '13:00',
      is_active: true,
      created_at: new Date().toISOString(),
    },
    {
      id: '2',
      user_id: '1',
      day_of_week: 2,
      start_time: '08:00',
      end_time: '17:00',
      break_start: '12:00',
      break_end: '13:00',
      is_active: true,
      created_at: new Date().toISOString(),
    },
  ]

  // Fetch users
  const { data: usersData } = useQuery({
    queryKey: ['users', 'for-schedules'],
    queryFn: () => AdminService.getUsers({ 
      page: 0, 
      limit: 1000,
    }),
  })

  const fieldUsers = usersData?.data.filter(u => 
    ['VENDEDOR', 'REPARTIDOR', 'SUPERVISOR'].includes(u.role)
  ) || []

  const handleEditSchedule = (schedule: Schedule) => {
    setEditingSchedule(schedule)
    setIsScheduleModalOpen(true)
  }

  const handleDeleteSchedule = async (scheduleId: string) => {
    if (window.confirm('¿Estás seguro de eliminar este horario?')) {
      // Implement delete schedule logic
      toast.success('Horario eliminado')
    }
  }

  const handleCopySchedule = async (fromUserId: string, toUserId: string) => {
    try {
      // Implement copy schedule logic
      toast.success('Horario copiado exitosamente')
      queryClient.invalidateQueries({ queryKey: ['schedules'] })
    } catch (error) {
      toast.error('Error al copiar horario')
    }
  }

  // Group schedules by user
  const weeklySchedules: WeeklySchedule[] = fieldUsers.map(user => ({
    user_id: user.id,
    user,
    schedules: schedules.filter(s => s.user_id === user.id)
  }))

  const selectedUserSchedules = selectedUser 
    ? weeklySchedules.find(ws => ws.user_id === selectedUser)?.schedules || []
    : []

  const columns: ColumnDef<Schedule>[] = [
    {
      accessorKey: 'day_of_week',
      header: 'Día',
      cell: ({ getValue }) => (
        <Badge variant="info">
          {daysOfWeek[getValue() as number]}
        </Badge>
      ),
    },
    {
      accessorKey: 'start_time',
      header: 'Hora Inicio',
      cell: ({ getValue }) => (
        <div className="flex items-center space-x-2">
          <Clock className="w-4 h-4 text-gray-400" />
          <span>{getValue() as string}</span>
        </div>
      ),
    },
    {
      accessorKey: 'end_time',
      header: 'Hora Fin',
      cell: ({ getValue }) => (
        <div className="flex items-center space-x-2">
          <Clock className="w-4 h-4 text-gray-400" />
          <span>{getValue() as string}</span>
        </div>
      ),
    },
    {
      id: 'break',
      header: 'Descanso',
      cell: ({ row }) => {
        const { break_start, break_end } = row.original
        return break_start && break_end ? (
          <span className="text-sm text-gray-600">
            {break_start} - {break_end}
          </span>
        ) : (
          <span className="text-sm text-gray-400">Sin descanso</span>
        )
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
      id: 'actions',
      header: 'Acciones',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleEditSchedule(row.original)}
            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
          >
            Editar
          </button>
          <button
            onClick={() => handleDeleteSchedule(row.original.id)}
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
          <h1 className="text-2xl font-bold text-gray-900">Gestión de Horarios</h1>
          <p className="text-gray-600">
            Configura los horarios de trabajo de tu equipo
          </p>
        </div>
        
        <button
          onClick={() => {
            setEditingSchedule(null)
            setIsScheduleModalOpen(true)
          }}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nuevo Horario
        </button>
      </div>

      {/* User filter */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filtrar por Usuario
            </label>
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Todos los usuarios</option>
              {fieldUsers.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.full_name} ({user.role})
                </option>
              ))}
            </select>
          </div>
          
          {selectedUser && (
            <div className="md:col-span-2 flex items-end space-x-2">
              <select
                onChange={(e) => {
                  if (e.target.value) {
                    handleCopySchedule(e.target.value, selectedUser)
                  }
                }}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">Copiar horario de...</option>
                {fieldUsers
                  .filter(u => u.id !== selectedUser)
                  .map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.full_name}
                    </option>
                  ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Usuarios con Horario</p>
              <p className="text-2xl font-bold text-gray-900">
                {weeklySchedules.filter(ws => ws.schedules.length > 0).length}
              </p>
            </div>
            <User className="w-8 h-8 text-primary-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Horarios Activos</p>
              <p className="text-2xl font-bold text-gray-900">
                {schedules.filter(s => s.is_active).length}
              </p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Promedio Horas/Día</p>
              <p className="text-2xl font-bold text-gray-900">8.5</p>
            </div>
            <Clock className="w-8 h-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Sin Configurar</p>
              <p className="text-2xl font-bold text-gray-900">
                {fieldUsers.length - weeklySchedules.filter(ws => ws.schedules.length > 0).length}
              </p>
            </div>
            <XCircle className="w-8 h-8 text-yellow-600" />
          </div>
        </div>
      </div>

      {/* Weekly schedule grid */}
      {!selectedUser && (
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              Vista Semanal de Horarios
            </h2>
          </div>
          
          <div className="p-6 overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider py-3 px-4">
                    Usuario
                  </th>
                  {daysOfWeek.map((day, index) => (
                    <th key={index} className="text-center text-xs font-medium text-gray-500 uppercase tracking-wider py-3 px-2">
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {weeklySchedules.map((userSchedule) => (
                  <tr key={userSchedule.user_id}>
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-3">
                        <div 
                          className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium"
                          style={{ backgroundColor: getRoleColor(userSchedule.user?.role || 'VENDEDOR') }}
                        >
                          {userSchedule.user?.full_name?.[0]?.toUpperCase() || '?'}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {userSchedule.user?.full_name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {userSchedule.user?.role}
                          </div>
                        </div>
                      </div>
                    </td>
                    {daysOfWeek.map((_, dayIndex) => {
                      const daySchedule = userSchedule.schedules.find(s => s.day_of_week === dayIndex)
                      return (
                        <td key={dayIndex} className="py-4 px-2 text-center">
                          {daySchedule ? (
                            <div className="text-xs">
                              <div className="font-medium text-gray-900">
                                {daySchedule.start_time} - {daySchedule.end_time}
                              </div>
                              {daySchedule.break_start && (
                                <div className="text-gray-500">
                                  Break: {daySchedule.break_start}-{daySchedule.break_end}
                                </div>
                              )}
                              <Badge 
                                variant={daySchedule.is_active ? 'success' : 'error'} 
                                size="sm"
                              >
                                {daySchedule.is_active ? 'Activo' : 'Inactivo'}
                              </Badge>
                            </div>
                          ) : (
                            <span className="text-gray-400 text-xs">Sin horario</span>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Individual user schedule */}
      {selectedUser && (
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              Horarios de {weeklySchedules.find(ws => ws.user_id === selectedUser)?.user?.full_name}
            </h2>
          </div>
          
          <div className="p-6">
            <DataTable
              data={selectedUserSchedules}
              columns={columns}
              isLoading={false}
              searchPlaceholder="Buscar horarios..."
            />
          </div>
        </div>
      )}

      {/* Schedule modal */}
      <Modal
        isOpen={isScheduleModalOpen}
        onClose={() => {
          setIsScheduleModalOpen(false)
          setEditingSchedule(null)
        }}
        title={editingSchedule ? 'Editar Horario' : 'Nuevo Horario'}
        size="md"
      >
        <ScheduleForm
          schedule={editingSchedule}
          users={fieldUsers}
          onClose={() => {
            setIsScheduleModalOpen(false)
            setEditingSchedule(null)
          }}
          onSave={() => {
            setIsScheduleModalOpen(false)
            setEditingSchedule(null)
          }}
        />
      </Modal>
    </div>
  )
}

const ScheduleForm: React.FC<{
  schedule?: Schedule | null
  users: UserProfile[]
  onClose: () => void
  onSave: () => void
}> = ({ schedule, users, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    user_id: schedule?.user_id || '',
    day_of_week: schedule?.day_of_week ?? 1,
    start_time: schedule?.start_time || '08:00',
    end_time: schedule?.end_time || '17:00',
    break_start: schedule?.break_start || '',
    break_end: schedule?.break_end || '',
    is_active: schedule?.is_active ?? true,
  })

  const [isLoading, setIsLoading] = useState(false)

  const daysOfWeek = [
    'Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      // Implement schedule creation/update logic
      toast.success(schedule ? 'Horario actualizado' : 'Horario creado')
      onSave()
    } catch (error) {
      toast.error('Error al guardar horario')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Usuario *
        </label>
        <select
          value={formData.user_id}
          onChange={(e) => setFormData({ ...formData, user_id: e.target.value })}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        >
          <option value="">Seleccionar usuario</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.full_name} ({user.role})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Día de la Semana *
        </label>
        <select
          value={formData.day_of_week}
          onChange={(e) => setFormData({ ...formData, day_of_week: parseInt(e.target.value) })}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
        >
          {daysOfWeek.map((day, index) => (
            <option key={index} value={index}>
              {day}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Hora de Inicio *
          </label>
          <input
            type="time"
            value={formData.start_time}
            onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Hora de Fin *
          </label>
          <input
            type="time"
            value={formData.end_time}
            onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Inicio de Descanso
          </label>
          <input
            type="time"
            value={formData.break_start}
            onChange={(e) => setFormData({ ...formData, break_start: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Fin de Descanso
          </label>
          <input
            type="time"
            value={formData.break_end}
            onChange={(e) => setFormData({ ...formData, break_end: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="is_active"
          checked={formData.is_active}
          onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
        />
        <label htmlFor="is_active" className="text-sm font-medium text-gray-700">
          Horario activo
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

// Helper function (should be in utils)
const getRoleColor = (role: string): string => {
  const roleColors: Record<string, string> = {
    ADMIN: '#9c27b0',
    SUPERVISOR: '#ff9800', 
    VENDEDOR: '#2196f3',
    REPARTIDOR: '#4caf50',
  }
  return roleColors[role] || '#6b7280'
}

export default Schedules