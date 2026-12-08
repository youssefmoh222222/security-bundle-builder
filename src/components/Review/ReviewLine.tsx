import { maxQuantityOf } from '../../state/system'
import type { SystemLine } from '../../state/selectors'
import { useSystem } from '../../state/useSystem'
import { QuantityStepper } from '../QuantityStepper/QuantityStepper'
import { LinePrice } from './LinePrice'
import styles from './ReviewPanel.module.css'

export function ReviewLine({ line }: { line: SystemLine }) {
  const { setQuantity } = useSystem()
  const { product, variant } = line
  const itemLabel = variant ? `${product.name}, ${variant.label}` : product.name

  return (
    <li className={styles.line}>
      <span className={styles.thumb}>
        <img src={product.image} alt="" loading="lazy" />
      </span>
      <span className={styles.lineName}>
        {product.name}
        {variant && <span className={styles.variantLabel}>{variant.label}</span>}
      </span>
      <QuantityStepper
        appearance="review"
        value={line.quantity}
        max={maxQuantityOf(product)}
        disabled={line.locked}
        itemLabel={itemLabel}
        onChange={(next) => setQuantity(product.id, variant?.id, next)}
      />
      <LinePrice compareAt={line.compareTotal} price={line.total} />
    </li>
  )
}

export function PlanLine({ line }: { line: SystemLine }) {
  const { product } = line
  const accent = product.nameAccent && product.name.endsWith(product.nameAccent) ? product.nameAccent : ''
  const lead = product.name.slice(0, product.name.length - accent.length).trimEnd()

  return (
    <li className={styles.planLine}>
      <img className={styles.planLogo} src={product.image} alt="" width={22} height={26} />
      <span className={styles.planName}>
        {lead} {accent && <span className={styles.planAccent}>{accent}</span>}
      </span>
      <LinePrice compareAt={line.compareTotal} price={line.total} suffix="/mo" />
    </li>
  )
}
