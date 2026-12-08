import { useState } from 'react'
import type { StepId } from '../../types/catalog'
import { selectStepCount } from '../../state/selectors'
import { useSystem } from '../../state/useSystem'
import { BuilderStep } from './BuilderStep'
import styles from './Builder.module.css'

interface BuilderProps {
  onFinish: () => void
}

export function Builder({ onFinish }: BuilderProps) {
  const { catalog, lines } = useSystem()
  const [openStep, setOpenStep] = useState<StepId | null>(catalog.steps[0]?.id ?? null)
  const { steps } = catalog

  const goToStep = (index: number) => {
    const target = steps[index]
    if (!target) {
      setOpenStep(null)
      onFinish()
      return
    }
    setOpenStep(target.id)
    // Wait for the previous panel to start collapsing before scrolling.
    requestAnimationFrame(() => {
      document.getElementById(`step-${target.id}-header`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    })
  }

  return (
    <div className={styles.builder}>
      {steps.map((step, index) => (
        <BuilderStep
          key={step.id}
          step={step}
          position={index + 1}
          totalSteps={steps.length}
          products={catalog.products.filter((p) => p.stepId === step.id)}
          selectedCount={selectStepCount(lines, step.id)}
          isOpen={openStep === step.id}
          onToggle={() => setOpenStep((current) => (current === step.id ? null : step.id))}
          onNext={() => goToStep(index + 1)}
        />
      ))}
    </div>
  )
}
