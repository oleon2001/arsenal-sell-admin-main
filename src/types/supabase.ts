export type Database = {
  public: {
    Tables: {
      companies: {
        Row: Company
        Insert: Omit<Company, 'id' | 'created_at'>
        Update: Partial<Omit<Company, 'id' | 'created_at'>>
      }
      profiles: {
        Row: UserProfile
        Insert: Omit<UserProfile, 'created_at'>
        Update: Partial<Omit<UserProfile, 'id' | 'created_at'>>
      }
      customers: {
        Row: Customer
        Insert: Omit<Customer, 'id' | 'created_at' | 'updated_at'>
        Update: Partial<Omit<Customer, 'id' | 'created_at'>>
      }
      visits: {
        Row: Visit
        Insert: Omit<Visit, 'id' | 'customer' | 'user' | 'photos' | 'signature'>
        Update: Partial<Omit<Visit, 'id' | 'customer' | 'user' | 'photos' | 'signature'>>
      }
      products: {
        Row: Product
        Insert: Omit<Product, 'id' | 'created_at'>
        Update: Partial<Omit<Product, 'id' | 'created_at'>>
      }
      orders: {
        Row: Order
        Insert: Omit<Order, 'id' | 'created_at' | 'customer' | 'user' | 'items'>
        Update: Partial<Omit<Order, 'id' | 'created_at' | 'customer' | 'user' | 'items'>>
      }
      tracking_locations: {
        Row: TrackingLocation
        Insert: Omit<TrackingLocation, 'id' | 'user'>
        Update: Partial<Omit<TrackingLocation, 'id' | 'user'>>
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_role: UserRole
      visit_purpose: VisitPurpose
      order_status: OrderStatus
      delivery_status: DeliveryStatus
    }
  }
}