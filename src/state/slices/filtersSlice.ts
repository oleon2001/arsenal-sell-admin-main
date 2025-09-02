import { create } from 'zustand'
import type { FilterState } from '@/types'

interface FiltersSliceState extends FilterState {
  setDateRange: (start: string, end: string) => void
  setUsers: (users: string[]) => void
  setCustomers: (customers: string[]) => void
  setPurposes: (purposes: VisitPurpose[]) => void
  setStatuses: (statuses: OrderStatus[]) => void
  setZones: (zones: string[]) => void
  resetFilters: () => void
}

const defaultFilters: FilterState = {
  dateRange: {
    start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 7 days ago
    end: new Date().toISOString().split('T')[0], // today
  },
  users: [],
  customers: [],
  purposes: [],
  statuses: [],
  zones: [],
}

export const useFiltersStore = create<FiltersSliceState>((set) => ({
  ...defaultFilters,

  setDateRange: (start: string, end: string) => 
    set((state) => ({
      dateRange: { start, end }
    })),

  setUsers: (users: string[]) => set({ users }),
  setCustomers: (customers: string[]) => set({ customers }),
  setPurposes: (purposes: VisitPurpose[]) => set({ purposes }),
  setStatuses: (statuses: OrderStatus[]) => set({ statuses }),
  setZones: (zones: string[]) => set({ zones }),

  resetFilters: () => set(defaultFilters),
}))