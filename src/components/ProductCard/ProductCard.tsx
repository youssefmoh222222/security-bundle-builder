import clsx from 'clsx'
import type { Product } from '../../types/catalog'
import { formatPrice, savingsPercent } from '../../lib/format'
import { maxQuantityOf } from '../../state/system'
import { quantityOf, selectProductQuantity } from '../../state/selectors'
import { useSystem } from '../../state/useSystem'
import { QuantityStepper } from '../QuantityStepper/QuantityStepper'
import { VariantPicker } from './VariantPicker'
import styles from './ProductCard.module.css'

export function ProductCard({ product }: { product: Product }) {
  const { state, lines, setQuantity, selectVariant } = useSystem()

  const activeVariant = product.variants?.find((v) => v.id === state.activeVariants[product.id])
  const isIncluded = Boolean(product.includedWith)
  const totalQuantity = selectProductQuantity(lines, product.id)
  const stepperValue = isIncluded ? totalQuantity : quantityOf(state, product.id, activeVariant?.id)
  const savings = savingsPercent(product.price, product.compareAtPrice)
  const itemLabel = activeVariant ? `${product.name}, ${activeVariant.label}` : product.name

  return (
    <article className={clsx(styles.card, totalQuantity > 0 && styles.selected)} aria-label={product.name}>
      {savings !== null && !isIncluded && <span className={styles.badge}>Save {savings}%</span>}

      <div className={styles.media}>
        <img src={product.image} alt="" loading="lazy" />
      </div>

      <div className={styles.body}>
        <h3 className={styles.title}>{product.name}</h3>
        <p className={styles.description}>
          {product.description}{' '}
          <a href={product.learnMoreUrl} target="_blank" rel="noreferrer" className={styles.learnMore}>
            Learn More<span className="visually-hidden"> about {product.name}</span>
          </a>
        </p>

        {product.variants && activeVariant && (
          <VariantPicker
            productId={product.id}
            productName={product.name}
            variants={product.variants}
            activeId={activeVariant.id}
            onSelect={(variantId) => selectVariant(product.id, variantId)}
          />
        )}

        <div className={styles.footer}>
          <QuantityStepper
            value={stepperValue}
            max={maxQuantityOf(product)}
            disabled={isIncluded}
            itemLabel={itemLabel}
            onChange={(next) => setQuantity(product.id, activeVariant?.id, next)}
          />
          <PriceStack product={product} />
        </div>
      </div>
    </article>
  )
}

function PriceStack({ product }: { product: Product }) {
  const suffix = product.billing === 'monthly' ? '/mo' : ''
  const hasDiscount = product.compareAtPrice !== undefined && product.compareAtPrice > product.price

  return (
    <div className={styles.prices}>
      {hasDiscount && (
        <s className={styles.compareAt}>
          <span className="visually-hidden">Was </span>
          {formatPrice(product.compareAtPrice!)}
          {suffix}
        </s>
      )}
      <span className={styles.price}>
        {hasDiscount && <span className="visually-hidden">Now </span>}
        {product.price === 0 ? 'FREE' : formatPrice(product.price)}
        {product.price > 0 && suffix}
      </span>
    </div>
  )
}
