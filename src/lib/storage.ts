import type { Catalog } from '../types/catalog'
import { lineKey, maxQuantityOf, type SystemState } from '../state/system'

const STORAGE_KEY = 'bundle-builder:saved-system'
const SCHEMA_VERSION = 1

interface SavedSystem extends SystemState {
  version: number
  savedAt: string
}

export function saveSystem(state: SystemState): boolean {
  const payload: SavedSystem = { version: SCHEMA_VERSION, savedAt: new Date().toISOString(), ...state }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    return true
  } catch {
    // Private mode / quota exceeded — the caller decides how to tell the shopper.
    return false
  }
}

/**
 * Reads a saved system back and drops anything the current catalog no longer
 * knows about, so a stale save can't put the UI into an impossible state.
 */
export function loadSystem(catalog: Catalog): SystemState | null {
  let parsed: unknown
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    parsed = JSON.parse(raw)
  } catch {
    return null
  }

  if (!isSavedSystem(parsed) || parsed.version !== SCHEMA_VERSION) return null

  const quantities: Record<string, number> = {}
  const activeVariants: Record<string, string> = {}

  for (const product of catalog.products) {
    if (product.includedWith) continue

    const variantIds: (string | undefined)[] = product.variants?.map((v) => v.id) ?? [undefined]
    for (const variantId of variantIds) {
      const key = lineKey(product.id, variantId)
      const quantity = parsed.quantities[key]
      if (Number.isInteger(quantity) && quantity > 0) {
        quantities[key] = Math.min(quantity, maxQuantityOf(product))
      }
    }

    if (product.variants?.length) {
      const active = parsed.activeVariants[product.id]
      const known = product.variants.some((v) => v.id === active)
      activeVariants[product.id] = known ? active : product.variants[0].id
    }
  }

  return { quantities, activeVariants }
}

function isSavedSystem(value: unknown): value is SavedSystem {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return (
    typeof v.version === 'number' &&
    typeof v.quantities === 'object' &&
    v.quantities !== null &&
    typeof v.activeVariants === 'object' &&
    v.activeVariants !== null
  )
}
