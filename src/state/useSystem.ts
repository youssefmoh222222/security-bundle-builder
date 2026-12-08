import { createContext, useContext } from 'react'
import type { Catalog } from '../types/catalog'
import type { SystemLine, SystemTotals } from './selectors'
import type { SystemState } from './system'

export interface SystemContextValue {
  catalog: Catalog
  state: SystemState
  lines: SystemLine[]
  totals: SystemTotals
  setQuantity: (productId: string, variantId: string | undefined, quantity: number) => void
  selectVariant: (productId: string, variantId: string) => void
  save: () => boolean
}

export const SystemContext = createContext<SystemContextValue | null>(null)

export function useSystem(): SystemContextValue {
  const ctx = useContext(SystemContext)
  if (!ctx) throw new Error('useSystem must be used inside <SystemProvider>')
  return ctx
}
