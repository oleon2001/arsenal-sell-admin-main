import { DeliveryStatus, OrderStatus, UserRole, VisitPurpose } from "@/config/constants"

export interface UserProfile {
  id: string
  company_id?: string
  full_name?: string
  phone?: string
  email?: string
  role: UserRole
  is_active: boolean
  created_at?: string
}

export interface Company {
  id: string
  name: string
  created_at: string
}

export interface Warehouse {
  id: string
  company_id: string
  name: string
  address?: string
  created_at: string
}

export interface Customer {
  id: string
  company_id: string
  code?: string
  name: string
  email?: string
  phone?: string
  address?: string
  location?: {
    type: 'Point'
    coordinates: [number, number] // [longitude, latitude]
  }
  geo_accuracy_m?: number
  created_by?: string
  created_at?: string
  updated_at?: string
}

export interface Visit {
  id: string
  company_id: string
  customer_id: string
  user_id?: string
  purpose: VisitPurpose
  started_at?: string
  finished_at?: string
  checkin?: {
    type: 'Point'
    coordinates: [number, number]
  }
  checkout?: {
    type: 'Point'
    coordinates: [number, number]
  }
  checkin_accuracy_m?: number
  checkout_accuracy_m?: number
  distance_m?: number
  notes?: string
  is_synced: boolean
  
  // Relations
  customer?: Customer
  user?: UserProfile
  photos?: VisitPhoto[]
  signature?: VisitSignature
}

export interface VisitPhoto {
  id: string
  visit_id: string
  storage_path: string
  created_at: string
}

export interface VisitSignature {
  id: string
  visit_id: string
  storage_path: string
  signed_by?: string
  created_at: string
}

export interface Product {
  id: string
  company_id: string
  sku?: string
  name: string
  unit?: string
  tax: number
  active: boolean
  created_at: string
}

export interface PriceList {
  id: string
  company_id: string
  name: string
  currency: string
  created_at: string
  prices?: Price[]
}

export interface Price {
  id: string
  price_list_id: string
  product_id: string
  price: number
  product?: Product
}

export interface Order {
  id: string
  company_id: string
  customer_id?: string
  user_id?: string
  price_list_id?: string
  status: OrderStatus
  subtotal: number
  tax_total: number
  discount_total: number
  grand_total: number
  created_at: string
  
  // Relations
  customer?: Customer
  user?: UserProfile
  items?: OrderItem[]
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string
  qty: number
  price: number
  discount: number
  total: number
  product?: Product
}

export interface Delivery {
  id: string
  order_id: string
  status: DeliveryStatus
  delivered_at?: string
  notes?: string
  order?: Order
}

export interface Payment {
  id: string
  order_id?: string
  customer_id?: string
  user_id?: string
  amount: number
  method?: string
  paid_at: string
  notes?: string
  
  // Relations
  order?: Order
  customer?: Customer
  user?: UserProfile
}

export interface TrackingLocation {
  id: number
  company_id: string
  user_id: string
  at: string
  point: {
    type: 'Point'
    coordinates: [number, number]
  }
  speed_m_s?: number
  accuracy_m?: number
  user?: UserProfile
}

export interface RoutePlan {
  id: string
  company_id: string
  name: string
  date: string
  owner_id?: string
  created_at: string
  stops?: RouteStop[]
  owner?: UserProfile
}

export interface RouteStop {
  id: string
  route_id: string
  customer_id: string
  planned_time?: string
  sequence?: number
  notes?: string
  customer?: Customer
}

export interface FormTemplate {
  id: string
  company_id: string
  name: string
  schema: FormSchema
  created_at: string
}

export interface FormSchema {
  title: string
  description?: string
  fields: FormField[]
}

export interface FormField {
  id: string
  type: 'text' | 'number' | 'email' | 'phone' | 'textarea' | 'select' | 'radio' | 'checkbox' | 'date' | 'rating'
  label: string
  required: boolean
  placeholder?: string
  options?: string[]
  validation?: {
    min?: number
    max?: number
    pattern?: string
  }
}

export interface FormResponse {
  id: string
  template_id?: string
  customer_id?: string
  visit_id?: string
  user_id?: string
  answers: Record<string, any>
  created_at: string
  
  // Relations
  template?: FormTemplate
  customer?: Customer
  visit?: Visit
  user?: UserProfile
}

export interface KPI {
  id: string
  name: string
  value: number
  target?: number
  unit: string
  change_percent?: number
  period: 'daily' | 'weekly' | 'monthly' | 'yearly'
  updated_at: string
}

export interface Geofence {
  id: string
  company_id: string
  owner_id: string
  radius_m: number
  center: {
    type: 'Point'
    coordinates: [number, number]
  }
  created_at: string
  owner?: UserProfile
}

export interface AuditLog {
  id: number
  company_id: string
  actor_id?: string
  action: string
  entity?: string
  entity_id?: string
  details?: Record<string, any>
  created_at: string
  actor?: UserProfile
}

// =========================
// INVENTORY TYPES
// =========================

export type InventoryMovementType = 
  | 'PURCHASE' 
  | 'SALE' 
  | 'ADJUSTMENT' 
  | 'TRANSFER_IN' 
  | 'TRANSFER_OUT' 
  | 'RETURN' 
  | 'DAMAGED' 
  | 'EXPIRED' 
  | 'LOSS' 
  | 'INITIAL'

export type TransferStatus = 'PENDING' | 'IN_TRANSIT' | 'COMPLETED' | 'CANCELLED'
export type AlertType = 'LOW_STOCK' | 'OUT_OF_STOCK' | 'OVERSTOCK' | 'EXPIRING_SOON'
export type StockStatus = 'NORMAL' | 'LOW_STOCK' | 'OUT_OF_STOCK' | 'OVERSTOCK'

export interface Inventory {
  id: string
  company_id: string
  warehouse_id: string
  product_id: string
  current_stock: number
  reserved_stock: number
  available_stock: number
  min_stock: number
  max_stock?: number
  reorder_point?: number
  unit_cost: number
  last_updated: string
  created_at: string
  
  // Relations
  warehouse?: Warehouse
  product?: Product
}

export interface InventoryMovement {
  id: string
  company_id: string
  warehouse_id: string
  product_id: string
  movement_type: InventoryMovementType
  quantity: number
  unit_cost: number
  total_cost: number
  reference_id?: string
  reference_type?: string
  notes?: string
  created_by?: string
  created_at: string
  
  // Relations
  warehouse?: Warehouse
  product?: Product
  created_by_user?: UserProfile
}

export interface InventoryTransfer {
  id: string
  company_id: string
  from_warehouse_id: string
  to_warehouse_id: string
  status: TransferStatus
  requested_by?: string
  approved_by?: string
  shipped_by?: string
  received_by?: string
  requested_at: string
  approved_at?: string
  shipped_at?: string
  received_at?: string
  notes?: string
  created_at: string
  
  // Relations
  from_warehouse?: Warehouse
  to_warehouse?: Warehouse
  requested_by_user?: UserProfile
  approved_by_user?: UserProfile
  shipped_by_user?: UserProfile
  received_by_user?: UserProfile
  items?: TransferItem[]
}

export interface TransferItem {
  id: string
  transfer_id: string
  product_id: string
  quantity: number
  transferred_quantity: number
  unit_cost: number
  notes?: string
  
  // Relations
  product?: Product
}

export interface InventoryAlert {
  id: string
  company_id: string
  warehouse_id: string
  product_id: string
  alert_type: AlertType
  threshold: number
  current_value: number
  is_active: boolean
  created_at: string
  resolved_at?: string
  resolved_by?: string
  
  // Relations
  warehouse?: Warehouse
  product?: Product
  resolved_by_user?: UserProfile
}

export interface ProductAlertConfig {
  id: string
  company_id: string
  product_id: string
  low_stock_threshold: number
  out_of_stock_threshold: number
  overstock_threshold?: number
  expiring_days_threshold: number
  enable_low_stock_alert: boolean
  enable_out_of_stock_alert: boolean
  enable_overstock_alert: boolean
  enable_expiring_alert: boolean
  created_at: string
  updated_at: string
  
  // Relations
  product?: Product
}

export interface InventorySummary {
  id: string
  company_id: string
  warehouse_id: string
  product_id: string
  warehouse_name: string
  product_name: string
  sku?: string
  unit?: string
  current_stock: number
  reserved_stock: number
  available_stock: number
  min_stock: number
  max_stock?: number
  reorder_point?: number
  unit_cost: number
  total_value: number
  last_updated: string
  stock_status: StockStatus
}

export interface InventoryMovementDetail {
  id: string
  company_id: string
  warehouse_id: string
  product_id: string
  warehouse_name: string
  product_name: string
  sku?: string
  movement_type: InventoryMovementType
  quantity: number
  unit_cost: number
  total_cost: number
  reference_type?: string
  reference_id?: string
  notes?: string
  created_by?: string
  created_by_name?: string
  created_at: string
}

export interface ActiveInventoryAlert {
  id: string
  company_id: string
  warehouse_id: string
  product_id: string
  warehouse_name: string
  product_name: string
  sku?: string
  alert_type: AlertType
  threshold: number
  current_value: number
  created_at: string
  alert_description: string
}

// Utility types
export interface PaginationParams {
  page: number
  limit: number
  search?: string
  sort_by?: string
  sort_order?: 'asc' | 'desc'
}

export interface PaginatedResponse<T> {
  data: T[]
  count: number
  page: number
  limit: number
  total_pages: number
}

export interface ApiResponse<T = any> {
  data?: T
  error?: string
  message?: string
}

export interface LocationPoint {
  lat: number
  lng: number
}

export interface MapBounds {
  north: number
  south: number
  east: number
  west: number
}

export interface FilterState {
  dateRange: {
    start: string
    end: string
  }
  users: string[]
  customers: string[]
  purposes: VisitPurpose[]
  statuses: OrderStatus[]
  zones: string[]
}