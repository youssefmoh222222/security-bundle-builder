import { catalog } from '../data/catalog'
import { loadSystem, saveSystem } from '../lib/storage'
import { selectLines, selectStepCount, selectTotals } from './selectors'
import { createInitialState, createSystemReducer, lineKey } from './system'

const reducer = createSystemReducer(catalog)

describe('system reducer', () => {
  it('tracks each variant separately', () => {
    let state = createInitialState(catalog)
    state = reducer(state, { type: 'selectVariant', productId: 'wyze-cam-v4', variantId: 'black' })
    state = reducer(state, { type: 'setQuantity', productId: 'wyze-cam-v4', variantId: 'black', quantity: 2 })

    expect(state.quantities[lineKey('wyze-cam-v4', 'white')]).toBe(1)
    expect(state.quantities[lineKey('wyze-cam-v4', 'black')]).toBe(2)
    expect(state.activeVariants['wyze-cam-v4']).toBe('black')
  })

  it('removes a line when it reaches zero and never goes negative', () => {
    let state = createInitialState(catalog)
    state = reducer(state, { type: 'setQuantity', productId: 'wyze-microsd-256gb', quantity: -3 })
    expect(state.quantities).not.toHaveProperty('wyze-microsd-256gb')
  })

  it('respects max quantity and ignores locked items', () => {
    let state = createInitialState(catalog)
    state = reducer(state, { type: 'setQuantity', productId: 'cam-unlimited', quantity: 5 })
    expect(state.quantities['cam-unlimited']).toBe(1)

    const before = state
    state = reducer(state, { type: 'setQuantity', productId: 'wyze-sense-hub', quantity: 3 })
    expect(state).toBe(before)
  })

  it('ignores unknown variants', () => {
    const state = createInitialState(catalog)
    expect(reducer(state, { type: 'selectVariant', productId: 'wyze-cam-v4', variantId: 'red' })).toBe(state)
  })
})

describe('selectors', () => {
  it('lists every variant with a quantity as its own line', () => {
    let state = createInitialState(catalog)
    state = reducer(state, { type: 'setQuantity', productId: 'wyze-cam-v4', variantId: 'grey', quantity: 1 })

    const camLines = selectLines(catalog, state).filter((l) => l.product.id === 'wyze-cam-v4')
    expect(camLines.map((l) => l.variant?.id)).toEqual(['white', 'grey'])
    // Two colours of one camera still count as one product in the step header.
    expect(selectStepCount(selectLines(catalog, state), 'cameras')).toBe(2)
  })

  it('includes the sensor hub only while sensors are in the system', () => {
    let state = createInitialState(catalog)
    expect(selectLines(catalog, state).some((l) => l.product.id === 'wyze-sense-hub')).toBe(true)

    state = reducer(state, { type: 'setQuantity', productId: 'wyze-sense-motion-sensor', quantity: 0 })
    expect(selectLines(catalog, state).some((l) => l.product.id === 'wyze-sense-hub')).toBe(false)
  })

  it('computes totals and savings from unit prices', () => {
    const lines = selectLines(catalog, createInitialState(catalog))
    const totals = selectTotals(catalog, lines)

    // 27.98 + 2×34.98 + 2×29.99 + 0 + 2×20.98 + 9.99
    expect(totals.total).toBe(209.87)
    expect(totals.compareTotal).toBe(260.79)
    expect(totals.savings).toBe(50.92)
  })
})

describe('persistence', () => {
  it('restores exactly what was saved', () => {
    let state = createInitialState(catalog)
    state = reducer(state, { type: 'selectVariant', productId: 'wyze-cam-pan-v3', variantId: 'black' })
    state = reducer(state, { type: 'setQuantity', productId: 'wyze-cam-pan-v3', variantId: 'black', quantity: 3 })

    expect(saveSystem(state)).toBe(true)
    expect(loadSystem(catalog)).toEqual(state)
  })

  it('drops products and variants that no longer exist', () => {
    localStorage.setItem(
      'bundle-builder:saved-system',
      JSON.stringify({
        version: 1,
        savedAt: '',
        quantities: { 'wyze-cam-v4:white': 2, 'retired-product': 4, 'wyze-cam-v4:red': 1 },
        activeVariants: { 'wyze-cam-v4': 'red' },
      }),
    )

    const restored = loadSystem(catalog)
    expect(restored?.quantities).toEqual({ 'wyze-cam-v4:white': 2 })
    expect(restored?.activeVariants['wyze-cam-v4']).toBe('white')
  })

  it('ignores corrupted data', () => {
    localStorage.setItem('bundle-builder:saved-system', '{not json')
    expect(loadSystem(catalog)).toBeNull()
  })
})
