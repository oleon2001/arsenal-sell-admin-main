import { createClient } from '@supabase/supabase-js'
import EnvConfig from '@/config/env'
import { Database } from '@/types/supabase'

EnvConfig.validate()

export const supabase = createClient<Database>(
  EnvConfig.supabaseUrl,
  EnvConfig.supabaseAnonKey,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
    realtime: {
      params: {
        eventsPerSecond: 10,
      },
    },
  }
)
