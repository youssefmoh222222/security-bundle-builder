import { useCallback, useMemo, useReducer, type ReactNode } from 'react'
import type { Catalog } from '../types/catalog'
import { loadSystem, saveSystem } from '../lib/storage'
import { createInitialState, createSystemReducer } from './system'
import { selectLines, selectTotals } from './selectors'
import { SystemContext } from './useSystem'

export function SystemProvider({ catalog, children }: { catalog: Catalog; children: ReactNode }) {
  const reducer = useMemo(() => createSystemReducer(catalog), [catalog])
  const [state, dispatch] = useReducer(reducer, catalog, (c) => loadSystem(c) ?? createInitialState(c))

  const lines = useMemo(() => selectLines(catalog, state), [catalog, state])
  const totals = useMemo(() => selectTotals(catalog, lines), [catalog, lines])

  const setQuantity = useCallback(
    (productId: string, variantId: string | undefined, quantity: number) =>
      dispatch({ type: 'setQuantity', productId, variantId, quantity }),
    [],
  )
  const selectVariant = useCallback(
    (productId: string, variantId: string) => dispatch({ type: 'selectVariant', productId, variantId }),
    [],
  )
  const save = useCallback(() => saveSystem(state), [state])

  const value = useMemo(
    () => ({ catalog, state, lines, totals, setQuantity, selectVariant, save }),
    [catalog, state, lines, totals, setQuantity, selectVariant, save],
  )

  return <SystemContext.Provider value={value}>{children}</SystemContext.Provider>
}
