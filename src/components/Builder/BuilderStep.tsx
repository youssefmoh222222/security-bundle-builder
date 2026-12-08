import clsx from 'clsx'
import type { Product, Step } from '../../types/catalog'
import { ProductCard } from '../ProductCard/ProductCard'
import { StepIcon } from './StepIcon'
import styles from './BuilderStep.module.css'

interface BuilderStepProps {
  step: Step
  position: number
  totalSteps: number
  products: Product[]
  selectedCount: number
  isOpen: boolean
  onToggle: () => void
  onNext: () => void
}

export function BuilderStep({
  step,
  position,
  totalSteps,
  products,
  selectedCount,
  isOpen,
  onToggle,
  onNext,
}: BuilderStepProps) {
  const headerId = `step-${step.id}-header`
  const panelId = `step-${step.id}-panel`

  return (
    <section className={clsx(styles.step, isOpen && styles.open)} aria-labelledby={headerId}>
      <h2 className={styles.heading}>
        <button
          type="button"
          id={headerId}
          className={styles.trigger}
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
        >
          <span className={styles.eyebrow}>
            Step {position} of {totalSteps}
          </span>
          <span className={styles.row}>
            <span className={styles.icon}>
              <StepIcon name={step.icon} />
            </span>
            <span className={styles.title}>{step.title}</span>
            <span className={styles.state}>
              {selectedCount > 0 && <span className={styles.count}>{selectedCount} selected</span>}
              <Caret />
            </span>
          </span>
        </button>
      </h2>

      <div id={panelId} className={styles.collapse} role="region" aria-labelledby={headerId} inert={!isOpen}>
        <div className={styles.collapseInner}>
          <div className={styles.body}>
            <div className={styles.grid}>
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
            <button type="button" className={styles.next} onClick={onNext}>
              {step.nextLabel}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

function Caret() {
  return (
    <svg className={styles.caret} width="11" height="8" viewBox="0 0 11 8" aria-hidden="true">
      <path d="M5.5 7.5 0.5 0.5h10z" fill="currentColor" />
    </svg>
  )
}
