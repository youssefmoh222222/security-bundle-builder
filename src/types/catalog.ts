export type StepId = 'cameras' | 'plan' | 'sensors' | 'protection'
export type GroupId = 'cameras' | 'sensors' | 'accessories' | 'plan'
export type StepIconName = 'camera' | 'shield' | 'sensor' | 'grid'

export interface Step {
  id: StepId
  title: string
  icon: StepIconName
  nextLabel: string
}

export interface Variant {
  id: string
  label: string
  image: string
}

export interface Product {
  id: string
  stepId: StepId
  group: GroupId
  name: string
  /** Trailing part of the name rendered in the brand colour (used for plans). */
  nameAccent?: string
  description: string
  learnMoreUrl: string
  image: string
  price: number
  compareAtPrice?: number
  variants?: Variant[]
  billing?: 'monthly'
  maxQuantity?: number
  /** Added automatically (and locked at 1) when anything from this group is in the system. */
  includedWith?: GroupId
}

export interface ReviewGroup {
  id: GroupId
  label: string
}

export interface SelectionSeed {
  productId: string
  variantId?: string
  quantity: number
}

export interface Catalog {
  steps: Step[]
  reviewGroups: ReviewGroup[]
  products: Product[]
  shipping: { label: string; icon: string; price: number; compareAtPrice?: number }
  guarantee: { title: string; body: string; image: string }
  financing: { termMonths: number }
  initialSelection: SelectionSeed[]
}
