import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/state/slices/authSlice'
import DashboardLayout from '@/layout/DashboardLayout'
import AuthLayout from '@/layout/AuthLayout'

// Auth pages
import SignIn from '@/pages/auth/SignIn'
import Users from '@/pages/auth/Users'

// Dashboard pages
import Overview from '@/pages/dashboard/Overview'
import LiveField from '@/pages/dashboard/LiveField'
import Alerts from '@/pages/dashboard/Alerts'

// Planning pages
import Routing from '@/pages/planning/Routes'
import Zones from '@/pages/planning/Zones'
import Schedules from '@/pages/planning/Schedules'

// Customer pages
import Customers from '@/pages/customers/Customers'
import CustomerDetail from '@/pages/customers/CustomerDetail'

// Product pages
import Catalog from '@/pages/products/Catalog'
import PriceLists from '@/pages/products/PriceLists'
import Promotions from '@/pages/products/Promotions'

// Inventory pages
import Inventory from '@/pages/inventory/Inventory'
import Movements from '@/pages/inventory/Movements'
import Transfers from '@/pages/inventory/Transfers'

// Sales pages
import Orders from '@/pages/sales/Orders'
import Deliveries from '@/pages/sales/Deliveries'
import Payments from '@/pages/sales/Payments'

// Forms pages
import FormBuilder from '@/pages/forms/FormBuilder'
import Surveys from '@/pages/forms/Surveys'

// Reports pages
import KPIs from '@/pages/reports/KPIs'
import Coverage from '@/pages/reports/Coverage'
import Export from '@/pages/reports/Export'

// Settings pages
import Company from '@/pages/settings/Company'
import Warehouses from '@/pages/settings/Warehouses'
import Integrations from '@/pages/settings/Integrations'
import AuditLog from '@/pages/settings/AuditLog'

// Components
import ProtectedRoute from './ProtectedRoute'
import RoleGuard from './RoleGuard'

const AppRoutes: React.FC = () => {
  const { user, isLoading } = useAuthStore()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
      </div>
    )
  }

  return (
    <Routes>
      {/* Public routes */}
      <Route 
        path="/sign-in" 
        element={
          user ? <Navigate to="/dashboard" replace /> : (
            <AuthLayout>
              <SignIn />
            </AuthLayout>
          )
        } 
      />

      {/* Protected routes */}
      <Route 
        path="/*" 
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                
                {/* Dashboard */}
                <Route path="/dashboard" element={<Overview />} />
                <Route path="/dashboard/field" element={<LiveField />} />
                <Route path="/dashboard/alerts" element={<Alerts />} />

                {/* Planning */}
                <Route 
                  path="/planning/routes" 
                  element={
                    <RoleGuard allowedRoles={['ADMIN', 'SUPERVISOR']}>
                      <Routes />
                    </RoleGuard>
                  } 
                />
                <Route 
                  path="/planning/zones" 
                  element={
                    <RoleGuard allowedRoles={['ADMIN', 'SUPERVISOR']}>
                      <Zones />
                    </RoleGuard>
                  } 
                />
                <Route 
                  path="/planning/schedules" 
                  element={
                    <RoleGuard allowedRoles={['ADMIN', 'SUPERVISOR']}>
                      <Schedules />
                    </RoleGuard>
                  } 
                />

                {/* Customers */}
                <Route path="/customers" element={<Customers />} />
                <Route path="/customers/:id" element={<CustomerDetail />} />

                {/* Products */}
                <Route 
                  path="/products/catalog" 
                  element={
                    <RoleGuard allowedRoles={['ADMIN']}>
                      <Catalog />
                    </RoleGuard>
                  } 
                />
                <Route 
                  path="/products/prices" 
                  element={
                    <RoleGuard allowedRoles={['ADMIN']}>
                      <PriceLists />
                    </RoleGuard>
                  } 
                />
                <Route 
                  path="/products/promotions" 
                  element={
                    <RoleGuard allowedRoles={['ADMIN', 'SUPERVISOR']}>
                      <Promotions />
                    </RoleGuard>
                  } 
                />

                {/* Inventory */}
                <Route 
                  path="/inventory/inventory" 
                  element={
                    <RoleGuard allowedRoles={['ADMIN', 'SUPERVISOR']}>
                      <Inventory />
                    </RoleGuard>
                  } 
                />
                <Route 
                  path="/inventory/movements" 
                  element={
                    <RoleGuard allowedRoles={['ADMIN', 'SUPERVISOR']}>
                      <Movements />
                    </RoleGuard>
                  } 
                />
                <Route 
                  path="/inventory/transfers" 
                  element={
                    <RoleGuard allowedRoles={['ADMIN', 'SUPERVISOR']}>
                      <Transfers />
                    </RoleGuard>
                  } 
                />

                {/* Sales */}
                <Route path="/sales/orders" element={<Orders />} />
                <Route path="/sales/deliveries" element={<Deliveries />} />
                <Route path="/sales/payments" element={<Payments />} />

                {/* Forms */}
                <Route 
                  path="/forms/builder" 
                  element={
                    <RoleGuard allowedRoles={['ADMIN', 'SUPERVISOR']}>
                      <FormBuilder />
                    </RoleGuard>
                  } 
                />
                <Route path="/forms/surveys" element={<Surveys />} />

                {/* Reports */}
                <Route 
                  path="/reports/kpis" 
                  element={
                    <RoleGuard allowedRoles={['ADMIN', 'SUPERVISOR']}>
                      <KPIs />
                    </RoleGuard>
                  } 
                />
                <Route 
                  path="/reports/coverage" 
                  element={
                    <RoleGuard allowedRoles={['ADMIN', 'SUPERVISOR']}>
                      <Coverage />
                    </RoleGuard>
                  } 
                />
                <Route 
                  path="/reports/export" 
                  element={
                    <RoleGuard allowedRoles={['ADMIN', 'SUPERVISOR']}>
                      <Export />
                    </RoleGuard>
                  } 
                />

                {/* Settings */}
                <Route 
                  path="/settings/company" 
                  element={
                    <RoleGuard allowedRoles={['ADMIN']}>
                      <Company />
                    </RoleGuard>
                  } 
                />
                <Route 
                  path="/settings/warehouses" 
                  element={
                    <RoleGuard allowedRoles={['ADMIN']}>
                      <Warehouses />
                    </RoleGuard>
                  } 
                />
                <Route 
                  path="/settings/integrations" 
                  element={
                    <RoleGuard allowedRoles={['ADMIN']}>
                      <Integrations />
                    </RoleGuard>
                  } 
                />
                <Route 
                  path="/settings/audit" 
                  element={
                    <RoleGuard allowedRoles={['ADMIN']}>
                      <AuditLog />
                    </RoleGuard>
                  } 
                />
                <Route 
                  path="/settings/users" 
                  element={
                    <RoleGuard allowedRoles={['ADMIN']}>
                      <Users />
                    </RoleGuard>
                  } 
                />

                {/* Catch all */}
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </DashboardLayout>
          </ProtectedRoute>
        } 
      />
    </Routes>
  )
}

export default AppRoutes