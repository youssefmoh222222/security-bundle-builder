import raw from './catalog.json'
import type { Catalog, Product } from '../types/catalog'

export const catalog = raw as Catalog

const productsById = new Map(catalog.products.map((p) => [p.id, p]))

export function getProduct(id: string): Product | undefined {
  return productsById.get(id)
}
