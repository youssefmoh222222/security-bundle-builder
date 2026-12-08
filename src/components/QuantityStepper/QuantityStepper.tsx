import clsx from 'clsx'
import styles from './QuantityStepper.module.css'

interface QuantityStepperProps {
  value: number
  onChange: (next: number) => void
  /** Used to build accessible button labels, e.g. "Wyze Cam v4, White". */
  itemLabel: string
  min?: number
  max?: number
  disabled?: boolean
  appearance?: 'card' | 'review'
}

export function QuantityStepper({
  value,
  onChange,
  itemLabel,
  min = 0,
  max = Number.POSITIVE_INFINITY,
  disabled = false,
  appearance = 'card',
}: QuantityStepperProps) {
  const canDecrease = !disabled && value > min
  const canIncrease = !disabled && value < max

  return (
    <div
      className={clsx(styles.stepper, styles[appearance], disabled && styles.locked)}
      role="group"
      aria-label={`Quantity for ${itemLabel}`}
    >
      <button
        type="button"
        className={styles.button}
        onClick={() => onChange(value - 1)}
        disabled={!canDecrease}
        aria-label={`Remove one ${itemLabel}`}
      >
        <MinusIcon />
      </button>
      <output className={styles.value}>{value}</output>
      <button
        type="button"
        className={styles.button}
        onClick={() => onChange(value + 1)}
        disabled={!canIncrease}
        aria-label={`Add one ${itemLabel}`}
      >
        <PlusIcon />
      </button>
    </div>
  )
}

function MinusIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
      <path d="M1 5h8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
      <path d="M1 5h8M5 1v8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}
