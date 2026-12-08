import { formatPrice } from '../../lib/format'
import styles from './ReviewPanel.module.css'

interface LinePriceProps {
  price: number
  compareAt?: number
  suffix?: string
}

export function LinePrice({ price, compareAt, suffix = '' }: LinePriceProps) {
  const discounted = compareAt !== undefined && compareAt > price

  return (
    <span className={styles.linePrice}>
      {discounted && (
        <s className={styles.lineCompare}>
          <span className="visually-hidden">Was </span>
          {formatPrice(compareAt)}
          {suffix}
        </s>
      )}
      <span className={styles.lineTotal}>
        {discounted && <span className="visually-hidden">Now </span>}
        {price === 0 ? 'FREE' : `${formatPrice(price)}${suffix}`}
      </span>
    </span>
  )
}
