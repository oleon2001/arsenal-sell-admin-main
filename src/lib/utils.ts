import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amount)
}

export function formatDate(date: string | Date | null | undefined, format: 'short' | 'long' | 'time' = 'short'): string {
  // Manejar valores nulos o undefined
  if (!date) {
    return '-'
  }

  const dateObj = typeof date === 'string' ? new Date(date) : date

  // Verificar si la fecha es válida
  if (isNaN(dateObj.getTime())) {
    return '-'
  }

  switch (format) {
    case 'short':
      return dateObj.toLocaleDateString('es-MX')
    case 'long':
      return dateObj.toLocaleDateString('es-MX', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    case 'time':
      return dateObj.toLocaleString('es-MX', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    default:
      return dateObj.toLocaleDateString('es-MX')
  }
}

export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)}m`
  }
  return `${(meters / 1000).toFixed(1)}km`
}

export function getStatusColor(status: string): string {
  const statusColors: Record<string, string> = {
    // Order statuses
    DRAFT: 'gray',
    SENT: 'blue',
    APPROVED: 'green',
    REJECTED: 'red',
    DELIVERED: 'green',
    CANCELLED: 'red',
    
    // Delivery statuses
    PENDING: 'yellow',
    PARTIAL: 'blue',
    
    // Visit purposes
    VENTA: 'green',
    COBRO: 'yellow',
    ENTREGA: 'blue',
    VISITA: 'gray',
    AUDITORIA: 'purple',
    DEVOLUCION: 'red',
    OTRO: 'gray',
  }

  return statusColors[status] || 'gray'
}

export function getRoleColor(role: string): string {
  return APP_CONSTANTS.ROLE_COLORS[role as keyof typeof APP_CONSTANTS.ROLE_COLORS] || '#6b7280'
}

export function calculateCompletionRate(completed: number, total: number): number {
  if (total === 0) return 0
  return Math.round((completed / total) * 100)
}

export function groupBy<T>(array: T[], key: keyof T): Record<string, T[]> {
  return array.reduce((groups, item) => {
    const group = String(item[key])
    groups[group] = groups[group] || []
    groups[group].push(item)
    return groups
  }, {} as Record<string, T[]>)
}

export const formatNumber = (value: number): string => {
  return new Intl.NumberFormat('es-MX').format(value)
}