import React, { useState } from 'react'
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom'
import {
  Menu,
  X,
  Home,
  Users,
  MapPin,
  Package,
  ShoppingCart,
  Truck,
  CreditCard,
  FileText,
  BarChart3,
  Settings,
  LogOut,
  Bell,
  Search,
  ChevronDown,
  Building2,
  Route as RouteIcon,
  Calendar,
  Target,
  DollarSign,
  TrendingUp,
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useUIStore } from '@/state/slices/uiSlice'

const DashboardLayout: React.FC = () => {
  const { user, signOut, isAdmin, isSupervisor } = useAuth()
  const { sidebarOpen, toggleSidebar } = useUIStore()
  const location = useLocation()
  const navigate = useNavigate()
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false)

  const navigationItems = [
    {
      group: 'Principal',
      items: [
        { name: 'Dashboard', path: '/dashboard', icon: Home },
        { name: 'Campo en Vivo', path: '/dashboard/field', icon: MapPin },
      ],
    },
    {
      group: 'Clientes',
      items: [{ name: 'Lista de Clientes', path: '/customers', icon: Users }],
    },
    ...(isSupervisor
      ? [
          {
            group: 'Planificación',
            items: [
              { name: 'Rutas', path: '/planning/routes', icon: RouteIcon },
              { name: 'Zonas', path: '/planning/zones', icon: Target },
              { name: 'Horarios', path: '/planning/schedules', icon: Calendar },
            ],
          },
        ]
      : []),
    {
      group: 'Ventas',
      items: [
        { name: 'Pedidos', path: '/sales/orders', icon: ShoppingCart },
        { name: 'Entregas', path: '/sales/deliveries', icon: Truck },
        { name: 'Pagos', path: '/sales/payments', icon: CreditCard },
      ],
    },
    ...(isAdmin
      ? [
          {
            group: 'Productos',
            items: [
              { name: 'Catálogo', path: '/products/catalog', icon: Package },
              { name: 'Listas de Precios', path: '/products/prices', icon: DollarSign },
              { name: 'Promociones', path: '/products/promotions', icon: TrendingUp },
            ],
          },
        ]
      : []),
    ...(isSupervisor
      ? [
          {
            group: 'Formularios',
            items: [
              { name: 'Constructor', path: '/forms/builder', icon: FileText },
              { name: 'Encuestas', path: '/forms/surveys', icon: FileText },
            ],
          },
        ]
      : []),
    ...(isSupervisor
      ? [
          {
            group: 'Reportes',
            items: [
              { name: 'KPIs', path: '/reports/kpis', icon: BarChart3 },
              { name: 'Cobertura', path: '/reports/coverage', icon: Target },
              { name: 'Exportar', path: '/reports/export', icon: FileText },
            ],
          },
        ]
      : []),
    ...(isAdmin
      ? [
          {
            group: 'Configuración',
            items: [
              { name: 'Empresa', path: '/settings/company', icon: Building2 },
              { name: 'Almacenes', path: '/settings/warehouses', icon: Package },
              { name: 'Usuarios', path: '/settings/users', icon: Users },
              { name: 'Integraciones', path: '/settings/integrations', icon: Settings },
              { name: 'Auditoría', path: '/settings/audit', icon: FileText },
            ],
          },
        ]
      : []),
  ]

  const handleSignOut = async () => {
    try {
      await signOut()
      navigate('/sign-in')
    } catch (error) {
      console.error('Sign out error:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <div
        className={`
          fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:static lg:inset-0
        `}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
              <Package className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">Arsenal Sell</span>
          </div>
          <button
            onClick={toggleSidebar}
            className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="mt-4 px-2 space-y-2 overflow-y-auto h-full pb-20">
          {navigationItems.map((group) => (
            <div key={group.group}>
              <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                {group.group}
              </div>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const isActive = location.pathname === item.path
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`
                        flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors
                        ${
                          isActive
                            ? 'bg-primary-100 text-primary-700 border-r-2 border-primary-500'
                            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                        }
                      `}
                    >
                      <item.icon className="w-5 h-5 mr-3" />
                      {item.name}
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
        {/* Top navigation */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between h-16 px-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={toggleSidebar}
                className="lg:hidden p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Search */}
              <div className="hidden md:block">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Buscar clientes, pedidos..."
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {/* Notifications */}
              <button className="p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100 rounded-full">
                <Bell className="w-5 h-5" />
              </button>

              {/* Profile dropdown */}
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100"
                >
                  <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-white">
                      {user?.full_name?.[0]?.toUpperCase() || '?'}
                    </span>
                  </div>
                  <div className="hidden md:block text-left">
                    <div className="text-sm font-medium text-gray-900">
                      {user?.full_name || 'Usuario'}
                    </div>
                    <div className="text-xs text-gray-500">{user?.role}</div>
                  </div>
                  <ChevronDown className="w-4 h-4 text-gray-400" />
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border">
                    <div className="px-4 py-2 border-b">
                      <div className="text-sm font-medium text-gray-900">
                        {user?.full_name}
                      </div>
                      <div className="text-sm text-gray-500">{user?.email}</div>
                    </div>
                    <Link
                      to="/profile"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      onClick={() => setProfileDropdownOpen(false)}
                    >
                      Mi Perfil
                    </Link>
                    <Link
                      to="/settings"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      onClick={() => setProfileDropdownOpen(false)}
                    >
                      Configuración
                    </Link>
                    <button
                      onClick={handleSignOut}
                      className="block w-full text-left px-4 py-2 text-sm text-red-700 hover:bg-red-50"
                    >
                      <LogOut className="w-4 h-4 inline mr-2" />
                      Cerrar Sesión
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Main content area */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100">
          <Outlet /> {/* <- renderiza la ruta hija */}
        </main>
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={toggleSidebar}
        />
      )}
    </div>
  )
}

export default DashboardLayout
