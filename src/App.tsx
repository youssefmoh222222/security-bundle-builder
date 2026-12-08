import { useRef, useState } from 'react'
import { Builder } from './components/Builder/Builder'
import { CheckoutDialog } from './components/CheckoutDialog/CheckoutDialog'
import { ReviewPanel } from './components/Review/ReviewPanel'
import { useSystem } from './state/useSystem'
import styles from './App.module.css'

export default function App() {
  const { lines, totals } = useSystem()
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const reviewHeadingRef = useRef<HTMLHeadingElement>(null)

  const focusReview = () => {
    const heading = reviewHeadingRef.current
    heading?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    heading?.focus({ preventScroll: true })
  }

  return (
    <main className={styles.page}>
      <h1 className={styles.heading}>Let’s get started!</h1>
      <div className={styles.layout}>
        <Builder onFinish={focusReview} />
        <div className={styles.review}>
          <ReviewPanel headingRef={reviewHeadingRef} onCheckout={() => setCheckoutOpen(true)} />
        </div>
      </div>
      <CheckoutDialog
        open={checkoutOpen}
        total={totals.total}
        itemCount={lines.reduce((n, l) => n + l.quantity, 0)}
        onClose={() => setCheckoutOpen(false)}
      />
    </main>
  )
}
