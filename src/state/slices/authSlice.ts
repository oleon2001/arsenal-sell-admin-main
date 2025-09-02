import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase } from '@/lib/supabase'
import type { UserProfile } from '@/types'

interface AuthState {
  user: UserProfile | null
  isLoading: boolean
  error: string | null
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  checkAuth: () => Promise<void>
  clearError: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isLoading: true,
      error: null,

      signIn: async (email: string, password: string) => {
        try {
          set({ isLoading: true, error: null })
          const { data, error } = await supabase.auth.signInWithPassword({ email, password })
          if (error) throw error

          if (data.user) {
            const { data: profile, error: profileError } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', data.user.id)
              .single()
            if (profileError) throw profileError

            set({ user: { ...profile, email: data.user.email || undefined }, isLoading: false })
          } else {
            set({ user: null, isLoading: false })
          }
        } catch (err: any) {
          set({ error: err?.message || 'Error al iniciar sesión', isLoading: false })
          throw err
        }
      },

      signOut: async () => {
        try {
          await supabase.auth.signOut()
          set({ user: null, error: null })
        } catch (err: any) {
          set({ error: err?.message || 'Error al cerrar sesión' })
        }
      },

      // Usa getSession() (más robusto) y deja isLoading=false al final SIEMPRE
      checkAuth: async () => {
        try {
          set({ isLoading: true })
          const { data, error } = await supabase.auth.getSession()
          if (error) throw error

          const authUser = data.session?.user ?? null
          if (authUser) {
            const { data: profile, error: profileError } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', authUser.id)
              .single()
            if (profileError) throw profileError

            set({ user: { ...profile, email: authUser.email || undefined }, isLoading: false })
          } else {
            set({ user: null, isLoading: false })
          }
        } catch (err) {
          console.error('Auth check error:', err)
          set({ user: null, isLoading: false })
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'arsenal-auth',
      // Solo persistimos el usuario; isLoading/error deben ser efímeros
      partialize: (state) => ({ user: state.user }),
    }
  )
)
