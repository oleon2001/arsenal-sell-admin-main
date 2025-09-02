import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { 
  Download, 
  FileText, 
  Calendar,
  Users,
  MapPin,
  ShoppingCart,
  DollarSign,
  BarChart3,
  Filter,
  Settings,
  Clock,
  CheckCircle,
} from 'lucide-react'
import Badge from '@/components/ui/Badge'
import { AdminService } from '@/services/adminService'
import { ReportingService } from '@/services/reportingService'
import { formatDate } from '@/lib/utils'
import { useFiltersStore } from '@/state/slices/filtersSlice'
import toast from 'react-hot-toast'

interface ReportTemplate {
  id: string
  name: string
  description: string
  type: 'excel' | 'pdf' | 'csv'
  category: 'visits' | 'sales' | 'customers' | 'users' | 'kpis' | 'coverage'
  icon: React.ElementType
  fields: string[]
  scheduled?: boolean
  last_generated?: string
}

interface ScheduledReport {
  id: string
  template_id: string
  name: string
  frequency: 'daily' | 'weekly' | 'monthly'
  next_run: string
  last_run?: string
  status: 'active' | 'paused'
  recipients: string[]
}

const Export: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [selectedTemplate, setSelectedTemplate] = useState<ReportTemplate | null>(null)
  const [isGenerating, setIsGenerating] = useState<string | null>(null)
  const [showScheduleModal, setShowScheduleModal] = useState(false)
  const { dateRange, users } = useFiltersStore()

  // Fetch users for filters
  const { data: usersData } = useQuery({
    queryKey: ['users', 'for-export'],
    queryFn: () => AdminService.getUsers({ page: 0, limit: 1000 }),
  })

  const reportTemplates: ReportTemplate[] = [
    {
      id: 'visits-summary',
      name: 'Resumen de Visitas',
      description: 'Informe detallado de todas las visitas realizadas',
      type: 'excel',
      category: 'visits',
      icon: MapPin,
      fields: ['cliente', 'usuario', 'proposito', 'fecha', 'duracion', 'notas'],
    },
    {
      id: 'sales-report',
      name: 'Reporte de Ventas',
      description: 'Análisis completo de ventas y pedidos',
      type: 'pdf',
      category: 'sales',
      icon: ShoppingCart,
      fields: ['pedido', 'cliente', 'vendedor', 'productos', 'total', 'estado'],
    },
    {
      id: 'customer-list',
      name: 'Lista de Clientes',
      description: 'Base de datos completa de clientes',
      type: 'excel',
      category: 'customers',
      icon: Users,
      fields: ['nombre', 'codigo', 'contacto', 'direccion', 'ubicacion'],
    },
    {
      id: 'user-performance',
      name: 'Desempeño de Usuarios',
      description: 'Métricas de rendimiento por usuario',
      type: 'pdf',
      category: 'users',
      icon: BarChart3,
      fields: ['usuario', 'visitas', 'ventas', 'conversion', 'eficiencia'],
    },
    {
      id: 'kpis-dashboard',
      name: 'Dashboard de KPIs',
      description: 'Indicadores clave de desempeño',
      type: 'pdf',
      category: 'kpis',
      icon: DollarSign,
      fields: ['metricas', 'tendencias', 'comparativas', 'metas'],
    },
    {
      id: 'coverage-analysis',
      name: 'Análisis de Cobertura',
      description: 'Evaluación de cobertura territorial',
      type: 'pdf',
      category: 'coverage',
      icon: MapPin,
      fields: ['zonas', 'cobertura', 'clientes_visitados', 'pendientes'],
    },
    {
      id: 'payments-report',
      name: 'Reporte de Pagos',
      description: 'Historial de pagos y cobranzas',
      type: 'excel',
      category: 'sales',
      icon: DollarSign,
      fields: ['cliente', 'monto', 'metodo', 'fecha', 'estado'],
    },
    {
      id: 'route-efficiency',
      name: 'Eficiencia de Rutas',
      description: 'Análisis de optimización de rutas',
      type: 'csv',
      category: 'coverage',
      icon: MapPin,
      fields: ['ruta', 'paradas', 'tiempo', 'distancia', 'eficiencia'],
    },
  ]

  const mockScheduledReports: ScheduledReport[] = [
    {
      id: '1',
      template_id: 'visits-summary',
      name: 'Reporte Semanal de Visitas',
      frequency: 'weekly',
      next_run: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      last_run: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'active',
      recipients: ['admin@empresa.com', 'supervisor@empresa.com'],
    },
    {
      id: '2',
      template_id: 'sales-report',
      name: 'Reporte Mensual de Ventas',
      frequency: 'monthly',
      next_run: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
      last_run: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(),
      status: 'active',
      recipients: ['gerencia@empresa.com'],
    },
  ]

  const categories = [
    { id: 'all', label: 'Todos', icon: FileText },
    { id: 'visits', label: 'Visitas', icon: MapPin },
    { id: 'sales', label: 'Ventas', icon: ShoppingCart },
    { id: 'customers', label: 'Clientes', icon: Users },
    { id: 'users', label: 'Usuarios', icon: Users },
    { id: 'kpis', label: 'KPIs', icon: BarChart3 },
    { id: 'coverage', label: 'Cobertura', icon: MapPin },
  ]

  const filteredTemplates = selectedCategory === 'all' 
    ? reportTemplates 
    : reportTemplates.filter(t => t.category === selectedCategory)

  const handleGenerateReport = async (template: ReportTemplate) => {
    setIsGenerating(template.id)
    
    try {
      const filename = `${template.name.toLowerCase().replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}`
      
      switch (template.id) {
        case 'visits-summary':
          // Get visits data and export
          const visitsData = await AdminService.getVisits({
            date_from: dateRange.start,
            date_to: dateRange.end,
            user_ids: users.length > 0 ? users : undefined,
            page: 0,
            limit: 10000,
          })
          await ReportingService.exportVisitsToExcel(visitsData.data, `${filename}.xlsx`)
          break
          
        case 'customer-list':
          // Get customers data and export
          const customersData = await AdminService.getCustomers({
            page: 0,
            limit: 10000,
          })
          await ReportingService.exportCustomersToExcel(customersData.data, `${filename}.xlsx`)
          break
          
        case 'sales-report':
          // Get orders data and export
          const ordersData = await AdminService.getOrders({
            date_from: dateRange.start,
            date_to: dateRange.end,
            user_ids: users.length > 0 ? users : undefined,
            page: 0,
            limit: 10000,
          })
          await ReportingService.exportOrdersToExcel(ordersData.data, `${filename}.xlsx`)
          break
          
        default:
          // Generate PDF report
          await ReportingService.generatePDFReport(template.id, `${filename}.pdf`)
          break
      }
      
      toast.success('Reporte generado exitosamente')
    } catch (error) {
      toast.error('Error al generar reporte')
    } finally {
      setIsGenerating(null)
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'excel': return '📊'
      case 'pdf': return '📄'
      case 'csv': return '📋'
      default: return '📄'
    }
  }

  const getFrequencyLabel = (frequency: string) => {
    switch (frequency) {
      case 'daily': return 'Diario'
      case 'weekly': return 'Semanal'
      case 'monthly': return 'Mensual'
      default: return frequency
    }
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Exportar Reportes</h1>
          <p className="text-gray-600">
            Genera y programa reportes personalizados
          </p>
        </div>
        
        <button
          onClick={() => setShowScheduleModal(true)}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
        >
          <Settings className="w-4 h-4 mr-2" />
          Programar Reporte
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
              Usuarios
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
          
          <div className="flex items-end">
            <button
              onClick={() => useFiltersStore.getState().resetFilters()}
              className="w-full px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Limpiar Filtros
            </button>
          </div>
        </div>
      </div>

      {/* Category filter */}
      <div className="bg-white p-4 rounded-lg shadow">
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedCategory === category.id
                  ? 'bg-primary-100 text-primary-700 border-primary-200'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <category.icon className="w-4 h-4 mr-2" />
              {category.label}
            </button>
          ))}
        </div>
      </div>

      {/* Report templates */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((template) => (
          <div key={template.id} className="bg-white rounded-lg shadow hover:shadow-md transition-shadow">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                    <template.icon className="w-5 h-5 text-primary-600" />
                  </div>
                  <div className="text-2xl">{getTypeIcon(template.type)}</div>
                </div>
                <Badge variant="info" size="sm">
                  {template.type.toUpperCase()}
                </Badge>
              </div>
              
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {template.name}
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                {template.description}
              </p>
              
              <div className="mb-4">
                <p className="text-xs font-medium text-gray-700 mb-2">Incluye:</p>
                <div className="flex flex-wrap gap-1">
                  {template.fields.slice(0, 3).map((field) => (
                    <Badge key={field} variant="default" size="sm">
                      {field}
                    </Badge>
                  ))}
                  {template.fields.length > 3 && (
                    <Badge variant="default" size="sm">
                      +{template.fields.length - 3} más
                    </Badge>
                  )}
                </div>
              </div>
              
              <button
                onClick={() => handleGenerateReport(template)}
                disabled={isGenerating === template.id}
                className="w-full flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isGenerating === template.id ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Generando...
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    Generar
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Scheduled reports */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Reportes Programados
          </h2>
        </div>
        
        <div className="p-6">
          {mockScheduledReports.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No hay reportes programados</p>
            </div>
          ) : (
            <div className="space-y-4">
              {mockScheduledReports.map((report) => (
                <div key={report.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Calendar className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">{report.name}</h3>
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <span>Frecuencia: {getFrequencyLabel(report.frequency)}</span>
                        <span>•</span>
                        <span>Próxima ejecución: {formatDate(report.next_run, 'short')}</span>
                      </div>
                      <div className="text-xs text-gray-500">
                        Enviar a: {report.recipients.join(', ')}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <Badge variant={report.status === 'active' ? 'success' : 'warning'}>
                      {report.status === 'active' ? 'Activo' : 'Pausado'}
                    </Badge>
                    {report.last_run && (
                      <div className="flex items-center text-sm text-gray-500">
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Último: {formatDate(report.last_run, 'short')}
                      </div>
                    )}
                    <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                      Editar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Schedule modal would go here */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex min-h-screen items-center justify-center px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 bg-black bg-opacity-50 transition-opacity" onClick={() => setShowScheduleModal(false)} />
            
            <div className="inline-block w-full max-w-md transform overflow-hidden rounded-lg bg-white text-left align-bottom shadow-xl transition-all sm:my-8 sm:align-middle">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Programar Reporte Automático
                </h3>
                
                {/* Form would go here */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Plantilla
                    </label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-lg">
                      {reportTemplates.map((template) => (
                        <option key={template.id} value={template.id}>
                          {template.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Frecuencia
                    </label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-lg">
                      <option value="daily">Diario</option>
                      <option value="weekly">Semanal</option>
                      <option value="monthly">Mensual</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Destinatarios (emails separados por coma)
                    </label>
                    <textarea
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                      placeholder="admin@empresa.com, gerencia@empresa.com"
                    />
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
                <button
                  onClick={() => setShowScheduleModal(false)}
                  className="inline-flex w-full justify-center rounded-md border border-transparent bg-primary-600 px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-primary-700 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Programar
                </button>
                <button
                  onClick={() => setShowScheduleModal(false)}
                  className="mt-3 inline-flex w-full justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 sm:mt-0 sm:w-auto sm:text-sm"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Export