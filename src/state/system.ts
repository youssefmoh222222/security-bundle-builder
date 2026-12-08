import type { Catalog, Product } from '../types/catalog'

const DEFAULT_MAX_QUANTITY = 99

/**
 * Quantities are stored per line: a product without variants has one line,
 * a product with variants has one line per variant.
 */
export interface SystemState {
  quantities: Record<string, number>
  activeVariants: Record<string, string>
}

export type SystemAction =
  | { type: 'setQuantity'; productId: string; variantId?: string; quantity: number }
  | { type: 'selectVariant'; productId: string; variantId: string }
  | { type: 'replace'; state: SystemState }

export function lineKey(productId: string, variantId?: string): string {
  return variantId ? `${productId}:${variantId}` : productId
}

export function maxQuantityOf(product: Product): number {
  return product.maxQuantity ?? DEFAULT_MAX_QUANTITY
}

export function createInitialState(catalog: Catalog): SystemState {
  const quantities: Record<string, number> = {}
  const activeVariants: Record<string, string> = {}

  for (const product of catalog.products) {
    if (product.variants?.length) activeVariants[product.id] = product.variants[0].id
  }

  for (const seed of catalog.initialSelection) {
    quantities[lineKey(seed.productId, seed.variantId)] = seed.quantity
    if (seed.variantId) activeVariants[seed.productId] ??= seed.variantId
  }

  return { quantities, activeVariants }
}

export function createSystemReducer(catalog: Catalog) {
  const products = new Map(catalog.products.map((p) => [p.id, p]))

  return function systemReducer(state: SystemState, action: SystemAction): SystemState {
    switch (action.type) {
      case 'setQuantity': {
        const product = products.get(action.productId)
        if (!product || product.includedWith) return state

        const key = lineKey(action.productId, action.variantId)
        const next = clamp(Math.round(action.quantity), 0, maxQuantityOf(product))
        if ((state.quantities[key] ?? 0) === next) return state

        const quantities = { ...state.quantities }
        if (next === 0) delete quantities[key]
        else quantities[key] = next
        return { ...state, quantities }
      }

      case 'selectVariant': {
        const product = products.get(action.productId)
        const exists = product?.variants?.some((v) => v.id === action.variantId)
        if (!exists || state.activeVariants[action.productId] === action.variantId) return state
        return {
          ...state,
          activeVariants: { ...state.activeVariants, [action.productId]: action.variantId },
        }
      }

      case 'replace':
        return action.state
    }
  }
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}
