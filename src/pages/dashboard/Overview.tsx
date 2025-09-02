import React from 'react'
import { useQuery } from '@tanstack/react-query'
import { 
  Users, 
  MapPin, 
  ShoppingCart, 
  DollarSign,
  TrendingUp,
  Clock,
  Target,
  Award,
} from 'lucide-react'
import StatCard from '@/components/ui/StatCard'
import KpiBar from '@/components/charts/KpiBar'
import KpiLine from '@/components/charts/KpiLine'
import LiveMap from '@/components/map/LiveMap'
import { AdminService } from '@/services/adminService'
import { useAuth } from '@/hooks/useAuth'

const Overview: React.FC = () => {
  const { user } = useAuth()

  // Fetch KPIs
  const { data: kpis, isLoading: kpisLoading } = useQuery({
    queryKey: ['kpis', 'daily'],
    queryFn: () => AdminService.getKPIs('daily'),
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
  })

  // Fetch visit stats
  const { data: visitStats, isLoading: visitStatsLoading } = useQuery({
    queryKey: ['visit-stats'],
    queryFn: () => AdminService.getVisitStats(
      new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      new Date().toISOString()
    ),
  })

  // Fetch sales stats
  const { data: salesStats, isLoading: salesStatsLoading } = useQuery({
    queryKey: ['sales-stats'],
    queryFn: () => AdminService.getSalesStats(
      new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      new Date().toISOString()
    ),
  })

  const mockBarData = [
    { name: 'Lun', value: 12, target: 15 },
    { name: 'Mar', value: 19, target: 15 },
    { name: 'Mié', value: 8, target: 15 },
    { name: 'Jue', value: 22, target: 15 },
    { name: 'Vie', value: 18, target: 15 },
    { name: 'Sáb', value: 14, target: 15 },
    { name: 'Dom', value: 6, target: 15 },
  ]

  const mockLineData = [
    { date: '01/08', ventas: 65, visitas: 28 },
    { date: '02/08', ventas: 72, visitas: 32 },
    { date: '03/08', ventas: 58, visitas: 25 },
    { date: '04/08', ventas: 81, visitas: 35 },
    { date: '05/08', ventas: 69, visitas: 30 },
    { date: '06/08', ventas: 77, visitas: 33 },
    { date: '07/08', ventas: 84, visitas: 38 },
  ]

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Dashboard General
          </h1>
          <p className="text-gray-600">
            Bienvenido, {user?.full_name || 'Usuario'}
          </p>
        </div>
        <div className="text-right">
          <div className="text-sm text-gray-500">Última actualización</div>
          <div className="text-sm font-medium">{new Date().toLocaleString('es-MX')}</div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Visitas Hoy"
          value={kpis?.visits_today || 24}
          change={{ value: 12, type: 'increase' }}
          icon={MapPin}
          color="blue"
          loading={kpisLoading}
        />
        <StatCard
          title="Ventas Activas"
          value={kpis?.active_sales || 8}
          change={{ value: 5, type: 'increase' }}
          icon={ShoppingCart}
          color="green"
          loading={kpisLoading}
        />
        <StatCard
          title="Ingresos del Día"
          value={`$${kpis?.daily_revenue || '12,450'}`}
          change={{ value: 8, type: 'increase' }}
          icon={DollarSign}
          color="yellow"
          loading={kpisLoading}
        />
        <StatCard
          title="Usuarios Activos"
          value={kpis?.active_users || 15}
          change={{ value: 2, type: 'decrease' }}
          icon={Users}
          color="purple"
          loading={kpisLoading}
        />
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Live map */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">
                Equipo en Campo - Tiempo Real
              </h2>
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-xs text-gray-500">En vivo</span>
                </div>
              </div>
            </div>
            <LiveMap height="400px" showTrails={true} />
          </div>
        </div>

        {/* Visits chart */}
        <div>
          <KpiBar
            title="Visitas por Día (Última Semana)"
            data={mockBarData}
            height={250}
            color="#1e88e5"
          />
        </div>

        {/* Sales trend */}
        <div>
          <KpiLine
            title="Tendencia de Ventas vs Visitas"
            data={mockLineData}
            lines={[
              { key: 'ventas', name: 'Ventas', color: '#4caf50' },
              { key: 'visitas', name: 'Visitas', color: '#1e88e5' },
            ]}
            height={250}
          />
        </div>
      </div>

      {/* Additional stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Efectividad de Visitas</p>
              <p className="text-2xl font-bold text-gray-900">87%</p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <Target className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4">
            <div className="bg-gray-200 rounded-full h-2">
              <div className="bg-green-500 h-2 rounded-full" style={{ width: '87%' }}></div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Tiempo Promedio/Visita</p>
              <p className="text-2xl font-bold text-gray-900">23 min</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <Clock className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <p className="mt-2 text-xs text-gray-500">-2 min vs semana anterior</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Cumplimiento de Metas</p>
              <p className="text-2xl font-bold text-gray-900">94%</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <Award className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <p className="mt-2 text-xs text-green-600">+5% vs mes anterior</p>
        </div>
      </div>

      {/* Recent activity */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Actividad Reciente</h2>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {[
              {
                user: 'Juan Pérez',
                action: 'completó visita a',
                target: 'Tienda La Esquina',
                time: 'hace 5 minutos',
                type: 'visit',
              },
              {
                user: 'María González',
                action: 'registró pedido de',
                target: '$1,250.00',
                time: 'hace 12 minutos',
                type: 'order',
              },
              {
                user: 'Carlos Ruiz',
                action: 'inició ruta hacia',
                target: 'Zona Norte',
                time: 'hace 18 minutos',
                type: 'route',
              },
              {
                user: 'Ana López',
                action: 'completó entrega a',
                target: 'Supermercado Central',
                time: 'hace 25 minutos',
                type: 'delivery',
              },
            ].map((activity, index) => (
              <div key={index} className="flex items-center space-x-4 p-3 rounded-lg hover:bg-gray-50">
                <div className={`
                  w-10 h-10 rounded-full flex items-center justify-center
                  ${activity.type === 'visit' ? 'bg-blue-100' : 
                    activity.type === 'order' ? 'bg-green-100' :
                    activity.type === 'route' ? 'bg-yellow-100' : 'bg-purple-100'}
                `}>
                  {activity.type === 'visit' ? <MapPin className="w-5 h-5 text-blue-600" /> :
                   activity.type === 'order' ? <ShoppingCart className="w-5 h-5 text-green-600" /> :
                   activity.type === 'route' ? <TrendingUp className="w-5 h-5 text-yellow-600" /> :
                   <Target className="w-5 h-5 text-purple-600" />}
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-900">
                    <span className="font-medium">{activity.user}</span>
                    {' '}{activity.action}{' '}
                    <span className="font-medium">{activity.target}</span>
                  </p>
                  <p className="text-xs text-gray-500">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Overview