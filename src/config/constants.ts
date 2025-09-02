export const APP_CONSTANTS = {
  APP_NAME: 'Arsenal Sell Admin',
  VERSION: '1.0.0',
  
  // API
  API_TIMEOUT: 30000,
  RETRY_ATTEMPTS: 3,
  
  // Pagination
  DEFAULT_PAGE_SIZE: 25,
  MAX_PAGE_SIZE: 100,
  
  // Maps
  DEFAULT_MAP_CENTER: { lat: 19.4326, lng: -99.1332 }, // Mexico City
  DEFAULT_MAP_ZOOM: 12,
  GEOFENCE_RADIUS: 10, // meters
  
  // File uploads
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/jpg'],
  
  // Date formats
  DATE_FORMAT: 'dd/MM/yyyy',
  DATETIME_FORMAT: 'dd/MM/yyyy HH:mm',
  TIME_FORMAT: 'HH:mm',
  
  // Colors by role
  ROLE_COLORS: {
    ADMIN: '#9c27b0',
    SUPERVISOR: '#ff9800', 
    VENDEDOR: '#2196f3',
    REPARTIDOR: '#4caf50',
  } as const,
  
  // Status colors
  STATUS_COLORS: {
    success: '#4caf50',
    warning: '#ff9800',
    error: '#e53935',
    info: '#2196f3',
  } as const,
  
  // Local storage keys
  STORAGE_KEYS: {
    AUTH_TOKEN: 'arsenal_auth_token',
    USER_PREFERENCES: 'arsenal_user_prefs',
    LAST_SYNC: 'arsenal_last_sync',
  } as const,
} as const

export type UserRole = 'ADMIN' | 'SUPERVISOR' | 'VENDEDOR' | 'REPARTIDOR'
export type VisitPurpose = 'VENTA' | 'COBRO' | 'ENTREGA' | 'VISITA' | 'AUDITORIA' | 'DEVOLUCION' | 'OTRO'
export type OrderStatus = 'DRAFT' | 'SENT' | 'APPROVED' | 'REJECTED' | 'DELIVERED' | 'CANCELLED'
export type DeliveryStatus = 'PENDING' | 'PARTIAL' | 'DELIVERED' | 'REJECTED'