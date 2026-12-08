import type { Catalog, GroupId, Product, StepId, Variant } from '../types/catalog'
import { lineKey, type SystemState } from './system'

export interface SystemLine {
  key: string
  product: Product
  variant?: Variant
  quantity: number
  /** Included items (e.g. the sensor hub) can't be changed by the shopper. */
  locked: boolean
  total: number
  compareTotal: number
}

export interface SystemTotals {
  total: number
  compareTotal: number
  savings: number
  monthlyPayment: number
}

export function quantityOf(state: SystemState, productId: string, variantId?: string): number {
  return state.quantities[lineKey(productId, variantId)] ?? 0
}

/**
 * Every line with a quantity above zero, in catalog order.
 * Variants come out as separate lines.
 */
export function selectLines(catalog: Catalog, state: SystemState): SystemLine[] {
  const lines: SystemLine[] = []
  const groupsInUse = new Set<GroupId>()

  for (const product of catalog.products) {
    if (product.includedWith) continue
    for (const variant of product.variants ?? [undefined]) {
      const quantity = quantityOf(state, product.id, variant?.id)
      if (quantity > 0) {
        lines.push(toLine(product, variant, quantity, false))
        groupsInUse.add(product.group)
      }
    }
  }

  // Included items are slotted in right after the last line of their group.
  for (const product of catalog.products) {
    if (!product.includedWith || !groupsInUse.has(product.includedWith)) continue
    const at = lines.findLastIndex((line) => line.product.group === product.includedWith)
    lines.splice(at + 1, 0, toLine(product, undefined, 1, true))
  }

  return lines
}

export function selectProductQuantity(lines: SystemLine[], productId: string): number {
  return lines.reduce((sum, line) => (line.product.id === productId ? sum + line.quantity : sum), 0)
}

/** Distinct products chosen in a step — two colours of the same camera count once. */
export function selectStepCount(lines: SystemLine[], stepId: StepId): number {
  return new Set(lines.filter((l) => l.product.stepId === stepId).map((l) => l.product.id)).size
}

export function selectTotals(catalog: Catalog, lines: SystemLine[]): SystemTotals {
  const linesTotal = sum(lines.map((l) => l.total))
  const compareTotal = roundCents(sum(lines.map((l) => l.compareTotal)))
  const total = roundCents(linesTotal + catalog.shipping.price)

  return {
    total,
    compareTotal,
    savings: roundCents(Math.max(0, compareTotal - linesTotal)),
    monthlyPayment: roundCents(total / catalog.financing.termMonths),
  }
}

function toLine(product: Product, variant: Variant | undefined, quantity: number, locked: boolean): SystemLine {
  const compareAt = product.compareAtPrice ?? product.price
  return {
    key: lineKey(product.id, variant?.id),
    product,
    variant,
    quantity,
    locked,
    total: roundCents(product.price * quantity),
    compareTotal: roundCents(compareAt * quantity),
  }
}

function sum(values: number[]) {
  return values.reduce((a, b) => a + b, 0)
}

function roundCents(value: number) {
  return Math.round(value * 100) / 100
}
