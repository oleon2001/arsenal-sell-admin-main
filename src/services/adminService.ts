import { supabase } from '@/lib/supabase'
import type { 
  Customer, 
  Visit, 
  Order, 
  TrackingLocation, 
  UserProfile,
  PaginationParams,
  PaginatedResponse,
  RoutePlan 
} from '@/types'

export class AdminService {
  // Eliminar usuario (tabla profiles). 
  // Si usas Supabase Auth, lo correcto es borrar también el user de Auth desde el servidor (service role).
  static async deleteUser(userId: string): Promise<void> {
    const { error } = await supabase
      .from('profiles')
      .delete()
      .eq('id', userId)

    if (error) throw error
  }

  static getOrders(_arg0: { date_from: string; date_to: string; user_ids: string[] | undefined; page: number; limit: number }) {
    throw new Error('Method not implemented.')
  }

  // Users Management
  static async getUsers(params?: PaginationParams): Promise<PaginatedResponse<UserProfile>> {
    let query = supabase
      .from('profiles')
      .select('*', { count: 'exact' })

    if (params?.search) {
      query = query.or(`full_name.ilike.%${params.search}%,email.ilike.%${params.search}%`)
    }

    if (params?.sort_by) {
      query = query.order(params.sort_by, { 
        ascending: params.sort_order === 'asc' 
      })
    }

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

  // ⬇️ Acepta password opcional para evitar el error de TS. Lo omitimos al insertar en profiles.
  static async createUser(
    user: Omit<UserProfile, 'id' | 'created_at'> & { password?: string }
  ): Promise<UserProfile> {
    const { password: _ignoredPassword, ...profile } = user

    const { data, error } = await supabase
      .from('profiles')
      .insert(profile)
      .select()
      .single()

    if (error) throw error
    return data
  }

  static async updateUser(id: string, updates: Partial<UserProfile>): Promise<UserProfile> {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  }

  // Customers Management
  static async getCustomers(params?: PaginationParams): Promise<PaginatedResponse<Customer>> {
    let query = supabase
      .from('customers')
      .select('*', { count: 'exact' })

    if (params?.search) {
      query = query.or(`name.ilike.%${params.search}%,code.ilike.%${params.search}%,email.ilike.%${params.search}%`)
    }

    if (params?.sort_by) {
      query = query.order(params.sort_by, { 
        ascending: params.sort_order === 'asc' 
      })
    } else {
      query = query.order('created_at', { ascending: false })
    }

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

  static async getCustomerById(id: string): Promise<Customer> {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  }

  static async createCustomer(customer: Omit<Customer, 'id' | 'created_at' | 'updated_at'>): Promise<Customer> {
    const { data, error } = await supabase
      .from('customers')
      .insert(customer)
      .select()
      .single()

    if (error) throw error
    return data
  }

  static async updateCustomer(id: string, updates: Partial<Customer>): Promise<Customer> {
    const { data, error } = await supabase
      .from('customers')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  }

  static async deleteCustomer(id: string): Promise<void> {
    const { error } = await supabase
      .from('customers')
      .delete()
      .eq('id', id)

    if (error) throw error
  }

  // Visits Management
  static async getVisits(params?: PaginationParams & { 
    user_id?: string
    customer_id?: string
    date_from?: string
    date_to?: string
  }): Promise<PaginatedResponse<Visit>> {
    let query = supabase
      .from('visits')
      .select(`
        *,
        customer:customers(*),
        user:profiles(*)
      `, { count: 'exact' })

    if (params?.user_id) {
      query = query.eq('user_id', params.user_id)
    }

    if (params?.customer_id) {
      query = query.eq('customer_id', params.customer_id)
    }

    if (params?.date_from) {
      query = query.gte('started_at', params.date_from)
    }

    if (params?.date_to) {
      query = query.lte('started_at', params.date_to)
    }

    if (params?.search) {
      query = query.or(`notes.ilike.%${params.search}%`)
    }

    query = query.order('started_at', { ascending: false })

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

  // Real-time Tracking
  static async getRealtimeLocations(userIds?: string[]): Promise<TrackingLocation[]> {
    let query = supabase
      .from('tracking_locations')
      .select(`
        *,
        user:profiles(*)
      `)
      .gte('at', new Date(Date.now() - 30 * 60 * 1000).toISOString()) // Last 30 minutes
      .order('at', { ascending: false })

    if (userIds && userIds.length > 0) {
      query = query.in('user_id', userIds)
    }

    const { data, error } = await query

    if (error) throw error
    return data || []
  }

  static async getUserLocationHistory(
    userId: string, 
    dateFrom: string, 
    dateTo: string
  ): Promise<TrackingLocation[]> {
    const { data, error } = await supabase
      .from('tracking_locations')
      .select(`
        *,
        user:profiles(*)
      `)
      .eq('user_id', userId)
      .gte('at', dateFrom)
      .lte('at', dateTo)
      .order('at', { ascending: true })

    if (error) throw error
    return data || []
  }

  // Route Planning
  static async getRoutes(params?: PaginationParams & { 
    date?: string
    owner_id?: string
  }): Promise<PaginatedResponse<RoutePlan>> {
    let query = supabase
      .from('routes')
      .select(`
        *,
        owner:profiles(*),
        stops:route_stops(*, customer:customers(*))
      `, { count: 'exact' })

    if (params?.date) {
      query = query.eq('date', params.date)
    }

    if (params?.owner_id) {
      query = query.eq('owner_id', params.owner_id)
    }

    if (params?.search) {
      query = query.ilike('name', `%${params.search}%`)
    }

    query = query.order('date', { ascending: false })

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

  static async createRoute(route: Omit<RoutePlan, 'id' | 'created_at' | 'stops' | 'owner'>): Promise<RoutePlan> {
    const { data, error } = await supabase
      .from('routes')
      .insert(route)
      .select()
      .single()

    if (error) throw error
    return data
  }

  static async updateRoute(id: string, updates: Partial<RoutePlan>): Promise<RoutePlan> {
    const { data, error } = await supabase
      .from('routes')
      .update(updates)
      .eq('id', id)
      .select(`
        *,
        owner:profiles(*),
        stops:route_stops(*, customer:customers(*))
      `)
      .single()

    if (error) throw error
    return data
  }

  // Reports and Analytics
  static async getKPIs(period: 'daily' | 'weekly' | 'monthly' = 'daily'): Promise<any> {
    const { data, error } = await supabase.rpc('get_kpis', { 
      period_type: period 
    })

    if (error) throw error
    return data
  }

  static async getVisitStats(dateFrom: string, dateTo: string): Promise<any> {
    const { data, error } = await supabase.rpc('get_visit_stats', {
      date_from: dateFrom,
      date_to: dateTo,
    })

    if (error) throw error
    return data
  }

  static async getSalesStats(dateFrom: string, dateTo: string): Promise<any> {
    const { data, error } = await supabase.rpc('get_sales_stats', {
      date_from: dateFrom,
      date_to: dateTo,
    })

    if (error) throw error
    return data
  }

  // Real-time subscriptions
  static subscribeToUserLocations(
    callback: (locations: TrackingLocation[]) => void,
    userIds?: string[]
  ) {
    let channel = supabase
      .channel('tracking_locations')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'tracking_locations',
          filter: userIds ? `user_id=in.(${userIds.join(',')})` : undefined,
        },
        async (_payload) => {
          const locations = await AdminService.getRealtimeLocations(userIds)
          callback(locations)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }

  static subscribeToVisits(
    callback: (visit: Visit) => void
  ) {
    let channel = supabase
      .channel('visits')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'visits',
        },
        (payload) => {
          callback(payload.new as Visit)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }
}
