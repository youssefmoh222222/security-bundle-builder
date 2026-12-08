import clsx from 'clsx'
import type { Variant } from '../../types/catalog'
import styles from './VariantPicker.module.css'

interface VariantPickerProps {
  productId: string
  productName: string
  variants: Variant[]
  activeId: string
  onSelect: (variantId: string) => void
}

export function VariantPicker({ productId, productName, variants, activeId, onSelect }: VariantPickerProps) {
  return (
    <fieldset className={styles.picker}>
      <legend className="visually-hidden">{productName} colour</legend>
      {variants.map((variant) => {
        const checked = variant.id === activeId
        return (
          <label key={variant.id} className={clsx(styles.chip, checked && styles.active)}>
            <input
              type="radio"
              className="visually-hidden"
              name={`variant-${productId}`}
              value={variant.id}
              checked={checked}
              onChange={() => onSelect(variant.id)}
            />
            <img className={styles.swatch} src={variant.image} alt="" width={18} height={18} />
            <span>{variant.label}</span>
          </label>
        )
      })}
    </fieldset>
  )
}
