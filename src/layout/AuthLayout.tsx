import React from 'react'
import { Package } from 'lucide-react'
import { Outlet } from 'react-router-dom'

const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8">
        {/* Logo */}
        <div className="text-center">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-primary-500 rounded-2xl flex items-center justify-center shadow-lg">
              <Package className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="mt-6 text-3xl font-bold text-gray-900">Arsenal Sell Admin</h1>
          <p className="mt-2 text-sm text-gray-600">Control de Fuerza de Ventas</p>
        </div>

        {/* Contenido de la ruta pública */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <Outlet />
        </div>

        <div className="text-center">
          <p className="text-xs text-gray-500">© 2025 Arsenal Sell App. Todos los derechos reservados.</p>
        </div>
      </div>
    </div>
  )
}

export default AuthLayout
