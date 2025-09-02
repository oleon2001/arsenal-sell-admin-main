import { useAuthStore } from '@/state/slices/authSlice'

export const useAuth = () => {
  const { user, isLoading, error, signIn, signOut, clearError } = useAuthStore()

  return {
    user,
    isLoading,
    error,
    signIn,
    signOut,
    clearError,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'ADMIN',
    isSupervisor: user?.role === 'SUPERVISOR' || user?.role === 'ADMIN',
  }
}
