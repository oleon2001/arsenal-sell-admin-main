import { supabase } from '@/lib/supabase'
import type { 
  Inventory, 
  InventoryMovement, 
  InventoryTransfer, 
  TransferItem,
  InventoryAlert,
  ProductAlertConfig,
  InventorySummary,
  InventoryMovementDetail,
  ActiveInventoryAlert,
  InventoryMovementType,
  TransferStatus,
  PaginationParams,
  PaginatedResponse
} from '@/types'

export class InventoryService {
  // =========================
  // INVENTORY MANAGEMENT
  // =========================

  static async getInventory(params?: PaginationParams & {
    warehouse_id?: string
    product_id?: string
    stock_status?: string
  }): Promise<PaginatedResponse<InventorySummary>> {
    let query = supabase
      .from('inventory_summary')
      .select('*', { count: 'exact' })

    if (params?.warehouse_id) {
      query = query.eq('warehouse_id', params.warehouse_id)
    }

    if (params?.product_id) {
      query = query.eq('product_id', params.product_id)
    }

    if (params?.stock_status) {
      query = query.eq('stock_status', params.stock_status)
    }

    if (params?.search) {
      query = query.or(`product_name.ilike.%${params.search}%,sku.ilike.%${params.search}%`)
    }

    query = query.order('last_updated', { ascending: false })

    const from = (params?.page ?? 0) * (params?.limit ?? 25)
    const to = from + (params?.limit ?? 25) - 1

    const { data, error, count } = await query.range(from, to)

    if (error) throw error

    return {
      data: data || [],
      count: count || 0,
      page: params?.page ?? 0,
      limit: params?.limit ?? 25,
      total_pages: Math.ceil((count || 0) / (params?.limit ?? 25)),
    }
  }

  static async getInventoryById(id: string): Promise<Inventory> {
    const { data, error } = await supabase
      .from('inventories')
      .select(`
        *,
        warehouse:warehouses(*),
        product:products(*)
      `)
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  }

  static async updateInventory(
    id: string, 
    updates: Partial<Inventory>
  ): Promise<Inventory> {
    const { data, error } = await supabase
      .from('inventories')
      .update(updates)
      .eq('id', id)
      .select(`
        *,
        warehouse:warehouses(*),
        product:products(*)
      `)
      .single()

    if (error) throw error
    return data
  }

  // =========================
  // INVENTORY MOVEMENTS
  // =========================

  static async getInventoryMovements(params?: PaginationParams & {
    warehouse_id?: string
    product_id?: string
    movement_type?: InventoryMovementType
    date_from?: string
    date_to?: string
  }): Promise<PaginatedResponse<InventoryMovementDetail>> {
    let query = supabase
      .from('inventory_movements_detail')
      .select('*', { count: 'exact' })

    if (params?.warehouse_id) {
      query = query.eq('warehouse_id', params.warehouse_id)
    }

    if (params?.product_id) {
      query = query.eq('product_id', params.product_id)
    }

    if (params?.movement_type) {
      query = query.eq('movement_type', params.movement_type)
    }

    if (params?.date_from) {
      query = query.gte('created_at', params.date_from)
    }

    if (params?.date_to) {
      query = query.lte('created_at', params.date_to)
    }

    if (params?.search) {
      query = query.or(`product_name.ilike.%${params.search}%,notes.ilike.%${params.search}%`)
    }

    query = query.order('created_at', { ascending: false })

    const from = (params?.page ?? 0) * (params?.limit ?? 25)
    const to = from + (params?.limit ?? 25) - 1

    const { data, error, count } = await query.range(from, to)

    if (error) throw error

    return {
      data: data || [],
      count: count || 0,
      page: params?.page ?? 0,
      limit: params?.limit ?? 25,
      total_pages: Math.ceil((count || 0) / (params?.limit ?? 25)),
    }
  }

  static async createInventoryMovement(
    movement: Omit<InventoryMovement, 'id' | 'created_at' | 'total_cost' | 'warehouse' | 'product' | 'created_by_user'>
  ): Promise<InventoryMovement> {
    const { data, error } = await supabase
      .from('inventory_movements')
      .insert(movement)
      .select(`
        *,
        warehouse:warehouses(*),
        product:products(*),
        created_by_user:profiles(*)
      `)
      .single()

    if (error) throw error
    return data
  }

  // =========================
  // INVENTORY TRANSFERS
  // =========================

  static async getInventoryTransfers(params?: PaginationParams & {
    from_warehouse_id?: string
    to_warehouse_id?: string
    status?: TransferStatus
    date_from?: string
    date_to?: string
  }): Promise<PaginatedResponse<InventoryTransfer>> {
    let query = supabase
      .from('inventory_transfers')
      .select(`
        *,
        from_warehouse:warehouses!from_warehouse_id(*),
        to_warehouse:warehouses!to_warehouse_id(*),
        requested_by_user:profiles!requested_by(*),
        approved_by_user:profiles!approved_by(*),
        shipped_by_user:profiles!shipped_by(*),
        received_by_user:profiles!received_by(*),
        items:transfer_items(*, product:products(*))
      `, { count: 'exact' })

    if (params?.from_warehouse_id) {
      query = query.eq('from_warehouse_id', params.from_warehouse_id)
    }

    if (params?.to_warehouse_id) {
      query = query.eq('to_warehouse_id', params.to_warehouse_id)
    }

    if (params?.status) {
      query = query.eq('status', params.status)
    }

    if (params?.date_from) {
      query = query.gte('created_at', params.date_from)
    }

    if (params?.date_to) {
      query = query.lte('created_at', params.date_to)
    }

    if (params?.search) {
      query = query.or(`notes.ilike.%${params.search}%`)
    }

    query = query.order('created_at', { ascending: false })

    const from = (params?.page ?? 0) * (params?.limit ?? 25)
    const to = from + (params?.limit ?? 25) - 1

    const { data, error, count } = await query.range(from, to)

    if (error) throw error

    return {
      data: data || [],
      count: count || 0,
      page: params?.page ?? 0,
      limit: params?.limit ?? 25,
      total_pages: Math.ceil((count || 0) / (params?.limit ?? 25)),
    }
  }

  static async createInventoryTransfer(
    transfer: Omit<InventoryTransfer, 'id' | 'created_at' | 'from_warehouse' | 'to_warehouse' | 'requested_by_user' | 'approved_by_user' | 'shipped_by_user' | 'received_by_user' | 'items'>,
    items: Omit<TransferItem, 'id' | 'transferred_quantity'>[]
  ): Promise<InventoryTransfer> {
    // Crear la transferencia
    const { data: transferData, error: transferError } = await supabase
      .from('inventory_transfers')
      .insert(transfer)
      .select()
      .single()

    if (transferError) throw transferError

    // Crear los items de transferencia
    const transferItems = items.map(item => ({
      ...item,
      transfer_id: transferData.id,
      transferred_quantity: 0
    }))

    const { error: itemsError } = await supabase
      .from('transfer_items')
      .insert(transferItems)

    if (itemsError) throw itemsError

    // Retornar la transferencia completa
    return this.getInventoryTransferById(transferData.id)
  }

  static async getInventoryTransferById(id: string): Promise<InventoryTransfer> {
    const { data, error } = await supabase
      .from('inventory_transfers')
      .select(`
        *,
        from_warehouse:warehouses!from_warehouse_id(*),
        to_warehouse:warehouses!to_warehouse_id(*),
        requested_by_user:profiles!requested_by(*),
        approved_by_user:profiles!approved_by(*),
        shipped_by_user:profiles!shipped_by(*),
        received_by_user:profiles!received_by(*),
        items:transfer_items(*, product:products(*))
      `)
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  }

  static async updateTransferStatus(
    id: string, 
    status: TransferStatus, 
    userId: string
  ): Promise<InventoryTransfer> {
    const updates: any = { status }
    
    switch (status) {
      case 'IN_TRANSIT':
        updates.shipped_by = userId
        updates.shipped_at = new Date().toISOString()
        break
      case 'COMPLETED':
        updates.received_by = userId
        updates.received_at = new Date().toISOString()
        break
    }

    const { data, error } = await supabase
      .from('inventory_transfers')
      .update(updates)
      .eq('id', id)
      .select(`
        *,
        from_warehouse:warehouses!from_warehouse_id(*),
        to_warehouse:warehouses!to_warehouse_id(*),
        requested_by_user:profiles!requested_by(*),
        approved_by_user:profiles!approved_by(*),
        shipped_by_user:profiles!shipped_by(*),
        received_by_user:profiles!received_by(*),
        items:transfer_items(*, product:products(*))
      `)
      .single()

    if (error) throw error
    return data
  }

  // =========================
  // INVENTORY ALERTS
  // =========================

  static async getActiveAlerts(params?: PaginationParams & {
    warehouse_id?: string
    product_id?: string
    alert_type?: string
  }): Promise<PaginatedResponse<ActiveInventoryAlert>> {
    let query = supabase
      .from('active_inventory_alerts')
      .select('*', { count: 'exact' })

    if (params?.warehouse_id) {
      query = query.eq('warehouse_id', params.warehouse_id)
    }

    if (params?.product_id) {
      query = query.eq('product_id', params.product_id)
    }

    if (params?.alert_type) {
      query = query.eq('alert_type', params.alert_type)
    }

    if (params?.search) {
      query = query.or(`product_name.ilike.%${params.search}%,warehouse_name.ilike.%${params.search}%`)
    }

    query = query.order('created_at', { ascending: false })

    const from = (params?.page ?? 0) * (params?.limit ?? 25)
    const to = from + (params?.limit ?? 25) - 1

    const { data, error, count } = await query.range(from, to)

    if (error) throw error

    return {
      data: data || [],
      count: count || 0,
      page: params?.page ?? 0,
      limit: params?.limit ?? 25,
      total_pages: Math.ceil((count || 0) / (params?.limit ?? 25)),
    }
  }

  static async resolveAlert(
    alertId: string, 
    userId: string
  ): Promise<InventoryAlert> {
    const { data, error } = await supabase
      .from('inventory_alerts')
      .update({
        is_active: false,
        resolved_at: new Date().toISOString(),
        resolved_by: userId
      })
      .eq('id', alertId)
      .select(`
        *,
        warehouse:warehouses(*),
        product:products(*),
        resolved_by_user:profiles(*)
      `)
      .single()

    if (error) throw error
    return data
  }

  // =========================
  // ALERT CONFIGURATION
  // =========================

  static async getProductAlertConfig(productId: string): Promise<ProductAlertConfig> {
    const { data, error } = await supabase
      .from('product_alert_config')
      .select(`
        *,
        product:products(*)
      `)
      .eq('product_id', productId)
      .single()

    if (error && error.code !== 'PGRST116') throw error
    
    // Retornar configuración por defecto si no existe
    if (!data) {
      return {
        id: '',
        company_id: '',
        product_id,
        low_stock_threshold: 10,
        out_of_stock_threshold: 0,
        expiring_days_threshold: 30,
        enable_low_stock_alert: true,
        enable_out_of_stock_alert: true,
        enable_overstock_alert: false,
        enable_expiring_alert: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    }

    return data
  }

  static async updateProductAlertConfig(
    productId: string,
    config: Partial<ProductAlertConfig>
  ): Promise<ProductAlertConfig> {
    const { data, error } = await supabase
      .from('product_alert_config')
      .upsert({
        product_id: productId,
        ...config,
        updated_at: new Date().toISOString()
      })
      .select(`
        *,
        product:products(*)
      `)
      .single()

    if (error) throw error
    return data
  }

  // =========================
  // INVENTORY OPERATIONS
  // =========================

  static async reserveStock(
    warehouseId: string,
    productId: string,
    quantity: number
  ): Promise<boolean> {
    const { data, error } = await supabase.rpc('reserve_stock', {
      p_warehouse_id: warehouseId,
      p_product_id: productId,
      p_quantity: quantity
    })

    if (error) throw error
    return data
  }

  static async releaseStock(
    warehouseId: string,
    productId: string,
    quantity: number
  ): Promise<boolean> {
    const { data, error } = await supabase.rpc('release_stock', {
      p_warehouse_id: warehouseId,
      p_product_id: productId,
      p_quantity: quantity
    })

    if (error) throw error
    return data
  }

  static async consumeStock(
    warehouseId: string,
    productId: string,
    quantity: number
  ): Promise<boolean> {
    const { data, error } = await supabase.rpc('consume_stock', {
      p_warehouse_id: warehouseId,
      p_product_id: productId,
      p_quantity: quantity
    })

    if (error) throw error
    return data
  }

  // =========================
  // REPORTS
  // =========================

  static async getInventoryValueReport(params: {
    warehouse_id?: string
    date_from?: string
    date_to?: string
  }): Promise<any[]> {
    const { data, error } = await supabase.rpc('get_inventory_value_report', {
      p_company_id: (await supabase.auth.getUser()).data.user?.id,
      p_warehouse_id: params.warehouse_id,
      p_date_from: params.date_from,
      p_date_to: params.date_to
    })

    if (error) throw error
    return data || []
  }

  static async getInventoryMovementsReport(params: {
    warehouse_id?: string
    product_id?: string
    date_from?: string
    date_to?: string
  }): Promise<any[]> {
    const { data, error } = await supabase.rpc('get_inventory_movements_report', {
      p_company_id: (await supabase.auth.getUser()).data.user?.id,
      p_warehouse_id: params.warehouse_id,
      p_product_id: params.product_id,
      p_date_from: params.date_from,
      p_date_to: params.date_to
    })

    if (error) throw error
    return data || []
  }

  // =========================
  // REAL-TIME SUBSCRIPTIONS
  // =========================

  static subscribeToInventoryAlerts(
    callback: (alert: InventoryAlert) => void
  ) {
    let channel = supabase
      .channel('inventory_alerts')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'inventory_alerts',
        },
        (payload) => {
          callback(payload.new as InventoryAlert)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }

  static subscribeToInventoryChanges(
    callback: (inventory: Inventory) => void
  ) {
    let channel = supabase
      .channel('inventory_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'inventories',
        },
        (payload) => {
          callback(payload.new as Inventory)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }
}
