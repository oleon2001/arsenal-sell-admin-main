import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { 
  FileText, 
  Download, 
  Filter,
  Calendar,
  User,
  MapPin,
  BarChart3,
  PieChart,
  Eye,
} from 'lucide-react'
import DataTable from '@/components/tables/DataTable'
import Modal from '@/components/ui/Modal'
import Badge from '@/components/ui/Badge'
import KpiBar from '@/components/charts/KpiBar'
import { AdminService } from '@/services/adminService'
import { ReportingService } from '@/services/reportingService'
import { formatDate } from '@/lib/utils'
import { useFiltersStore } from '@/state/slices/filtersSlice'
import type { ColumnDef } from '@tanstack/react-table'
import type { FormResponse, FormTemplate, Customer, UserProfile } from '@/types'
import toast from 'react-hot-toast'

const Surveys: React.FC = () => {
  const [page, setPage] = useState(0)
  const [selectedTemplate, setSelectedTemplate] = useState<string>('')
  const [selectedResponse, setSelectedResponse] = useState<FormResponse | null>(null)
  const [viewMode, setViewMode] = useState<'responses' | 'analytics'>('responses')
  const { dateRange, users } = useFiltersStore()

  // Fetch form templates
  const { data: templatesData } = useQuery({
    queryKey: ['form-templates'],
    queryFn: () => AdminService.getFormTemplates({ page: 0, limit: 100 }),
  })

  // Fetch form responses
  const { data: responsesData, isLoading } = useQuery({
    queryKey: ['form-responses', page, selectedTemplate, dateRange, users],
    queryFn: () => AdminService.getFormResponses({
      page,
      limit: 25,
      template_id: selectedTemplate || undefined,
      date_from: dateRange.start,
      date_to: dateRange.end,
      user_ids: users.length > 0 ? users : undefined,
    }),
  })

  // Fetch users for filter
  const { data: usersData } = useQuery({
    queryKey: ['users', 'for-surveys'],
    queryFn: () => AdminService.getUsers({ page: 0, limit: 1000 }),
  })

  const handleExportResponses = async () => {
    try {
      if (!responsesData?.data.length) {
        toast.error('No hay datos para exportar')
        return
      }

      await ReportingService.exportSurveyResponses(
        responsesData.data,
        `respuestas_${selectedTemplate || 'todas'}_${new Date().toISOString().split('T')[0]}.xlsx`
      )
      toast.success('Archivo exportado exitosamente')
    } catch (error) {
      toast.error('Error al exportar archivo')
    }
  }

  const getResponseValue = (response: FormResponse, fieldId: string) => {
    const answer = response.answers[fieldId]
    if (Array.isArray(answer)) {
      return answer.join(', ')
    }
    return answer?.toString() || 'N/A'
  }

  const selectedTemplateData = templatesData?.data.find(t => t.id === selectedTemplate)

  const columns: ColumnDef<FormResponse>[] = [
    {
      accessorKey: 'template.name',
      header: 'Formulario',
      cell: ({ row }) => (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
            <FileText className="w-4 h-4 text-primary-600" />
          </div>
          <span className="font-medium text-gray-900">
            {row.original.template?.name || 'N/A'}
          </span>
        </div>
      ),
    },
    {
      accessorKey: 'customer.name',
      header: 'Cliente',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <MapPin className="w-4 h-4 text-gray-400" />
          <span>{row.original.customer?.name || 'N/A'}</span>
        </div>
      ),
    },
    {
      accessorKey: 'user.full_name',
      header: 'Usuario',
      cell: ({ row }) => (
        <div className="flex items-center space-x-2">
          <User className="w-4 h-4 text-gray-400" />
          <span>{row.original.user?.full_name || 'N/A'}</span>
        </div>
      ),
    },
    {
      accessorKey: 'created_at',
      header: 'Fecha',
      cell: ({ getValue }) => formatDate(getValue() as string, 'time'),
    },
    {
      id: 'preview',
      header: 'Respuestas',
      cell: ({ row }) => {
        const template = row.original.template
        const firstField = template?.schema.fields[0]
        const firstAnswer = firstField ? getResponseValue(row.original, firstField.id) : 'N/A'
        
        return (
          <div className="max-w-xs truncate text-sm text-gray-600" title={firstAnswer}>
            {firstAnswer}
          </div>
        )
      },
    },
    {
      id: 'actions',
      header: 'Acciones',
      cell: ({ row }) => (
        <button
          onClick={() => setSelectedResponse(row.original)}
          className="text-primary-600 hover:text-primary-700 text-sm font-medium"
        >
          Ver Completa
        </button>
      ),
    },
  ]

  // Analytics data
  const analyticsData = selectedTemplateData ? generateAnalytics(
    responsesData?.data.filter(r => r.template_id === selectedTemplate) || [],
    selectedTemplateData
  ) : null

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Encuestas y Respuestas</h1>
          <p className="text-gray-600">
            Analiza las respuestas de tus formularios
          </p>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setViewMode('responses')}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                viewMode === 'responses'
                  ? 'bg-white text-gray-900 shadow'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <FileText className="w-4 h-4 mr-1 inline" />
              Respuestas
            </button>
            <button
              onClick={() => setViewMode('analytics')}
              className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                viewMode === 'analytics'
                  ? 'bg-white text-gray-900 shadow'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <BarChart3 className="w-4 h-4 mr-1 inline" />
              Análisis
            </button>
          </div>
          
          <button
            onClick={handleExportResponses}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
          >
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Formulario
            </label>
            <select
              value={selectedTemplate}
              onChange={(e) => setSelectedTemplate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Todos los formularios</option>
              {templatesData?.data.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.name}
                </option>
              ))}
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
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Fecha Hasta
            </label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => useFiltersStore.getState().setDateRange(dateRange.start, e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Usuario
            </label>
            <select
              multiple
              value={users}
              onChange={(e) => useFiltersStore.getState().setUsers(
                Array.from(e.target.selectedOptions, option => option.value)
              )}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              {usersData?.data.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.full_name} ({user.role})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Respuestas</p>
              <p className="text-2xl font-bold text-gray-900">
                {responsesData?.count || 0}
              </p>
            </div>
            <FileText className="w-8 h-8 text-primary-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Formularios Activos</p>
              <p className="text-2xl font-bold text-gray-900">
                {templatesData?.count || 0}
              </p>
            </div>
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Respuestas Hoy</p>
              <p className="text-2xl font-bold text-gray-900">
                {responsesData?.data.filter(r => 
                  new Date(r.created_at).toDateString() === new Date().toDateString()
                ).length || 0}
              </p>
            </div>
            <Calendar className="w-8 h-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Promedio por Día</p>
              <p className="text-2xl font-bold text-gray-900">24</p>
            </div>
            <BarChart3 className="w-8 h-8 text-purple-600" />
          </div>
        </div>
      </div>

      {viewMode === 'responses' ? (
        /* Responses table */
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              Lista de Respuestas
            </h2>
          </div>
          
          <div className="p-6">
            <DataTable
              data={responsesData?.data || []}
              columns={columns}
              isLoading={isLoading}
              searchPlaceholder="Buscar respuestas..."
            />
          </div>
        </div>
      ) : (
        /* Analytics view */
        <div className="space-y-6">
          {!selectedTemplate ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <PieChart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Selecciona un Formulario
              </h3>
              <p className="text-gray-600">
                Elige un formulario específico para ver el análisis de sus respuestas
              </p>
            </div>
          ) : analyticsData ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {analyticsData.charts.map((chart, index) => (
                <div key={index} className="bg-white rounded-lg shadow">
                  <div className="p-6 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {chart.title}
                    </h3>
                  </div>
                  <div className="p-6">
                    {chart.type === 'bar' ? (
                      <KpiBar
                        data={chart.data}
                        title=""
                        height={250}
                        color="#1e88e5"
                      />
                    ) : (
                      <div className="space-y-2">
                        {chart.data.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between py-2">
                            <span className="text-sm text-gray-600">{item.name}</span>
                            <div className="flex items-center space-x-2">
                              <div className="w-24 bg-gray-200 rounded-full h-2">
                                <div 
                                  className="bg-primary-500 h-2 rounded-full"
                                  style={{ 
                                    width: `${(item.value / Math.max(...chart.data.map(d => d.value))) * 100}%` 
                                  }}
                                />
                              </div>
                              <span className="text-sm font-medium text-gray-900 min-w-max">
                                {item.value}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Sin Datos Suficientes
              </h3>
              <p className="text-gray-600">
                No hay suficientes respuestas para generar análisis
              </p>
            </div>
          )}
        </div>
      )}

      {/* Response detail modal */}
      {selectedResponse && (
        <Modal
          isOpen={!!selectedResponse}
          onClose={() => setSelectedResponse(null)}
          title="Detalle de Respuesta"
          size="lg"
        >
          <ResponseDetail response={selectedResponse} />
        </Modal>
      )}
    </div>
  )
}

const ResponseDetail: React.FC<{ response: FormResponse }> = ({ response }) => {
  const template = response.template

  if (!template) {
    return <div className="text-gray-500">Template no encontrado</div>
  }

  return (
    <div className="space-y-6">
      {/* Response info */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Cliente</label>
            <p className="text-gray-900">{response.customer?.name || 'N/A'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Usuario</label>
            <p className="text-gray-900">{response.user?.full_name || 'N/A'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Fecha</label>
            <p className="text-gray-900">{formatDate(response.created_at, 'time')}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Formulario</label>
            <p className="text-gray-900">{template.name}</p>
          </div>
        </div>
      </div>

      {/* Answers */}
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Respuestas</h3>
        <div className="space-y-4">
          {template.schema.fields.map((field) => {
            const answer = response.answers[field.id]
            const displayValue = Array.isArray(answer) ? answer.join(', ') : answer?.toString() || 'Sin respuesta'
            
            return (
              <div key={field.id} className="border-b border-gray-200 pb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {field.label}
                  {field.required && <span className="text-red-500 ml-1">*</span>}
                </label>
                <div className="text-gray-900">
                  {field.type === 'rating' ? (
                    <div className="flex space-x-1">
                      {[1, 2, 3, 4, 5].map((rating) => (
                        <span
                          key={rating}
                          className={`text-lg ${
                            answer >= rating ? 'text-yellow-400' : 'text-gray-300'
                          }`}
                        >
                          ★
                        </span>
                      ))}
                      <span className="ml-2 text-sm text-gray-600">({answer}/5)</span>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap">{displayValue}</p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// Helper function to generate analytics
const generateAnalytics = (responses: FormResponse[], template: FormTemplate) => {
  if (responses.length === 0) return null

  const charts = template.schema.fields.map((field) => {
    const answers = responses.map(r => r.answers[field.id]).filter(Boolean)
    
    if (field.type === 'rating') {
      const ratings = answers.map(a => parseInt(a.toString()))
      const ratingCounts = [1, 2, 3, 4, 5].map(rating => ({
        name: `${rating} estrella${rating > 1 ? 's' : ''}`,
        value: ratings.filter(r => r === rating).length,
      }))
      
      return {
        title: field.label,
        type: 'bar' as const,
        data: ratingCounts,
      }
    }
    
    if (['select', 'radio'].includes(field.type)) {
      const answerCounts: Record<string, number> = {}
      answers.forEach(answer => {
        answerCounts[answer.toString()] = (answerCounts[answer.toString()] || 0) + 1
      })
      
      return {
        title: field.label,
        type: 'list' as const,
        data: Object.entries(answerCounts).map(([name, value]) => ({ name, value })),
      }
    }
    
    if (field.type === 'checkbox') {
      const allOptions = field.options || []
      const optionCounts: Record<string, number> = {}
      
      allOptions.forEach(option => {
        optionCounts[option] = 0
      })
      
      answers.forEach(answer => {
        if (Array.isArray(answer)) {
          answer.forEach(option => {
            optionCounts[option] = (optionCounts[option] || 0) + 1
          })
        }
      })
      
      return {
        title: field.label,
        type: 'list' as const,
        data: Object.entries(optionCounts).map(([name, value]) => ({ name, value })),
      }
    }
    
    return null
  }).filter(Boolean)

  return { charts }
}

export default Surveys