import { useEffect, useRef } from 'react'
import { formatPrice } from '../../lib/format'
import styles from './CheckoutDialog.module.css'

interface CheckoutDialogProps {
  open: boolean
  total: number
  itemCount: number
  onClose: () => void
}

export function CheckoutDialog({ open, total, itemCount, onClose }: CheckoutDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby="checkout-title"
      onClose={onClose}
      onClick={(event) => {
        // Clicking the backdrop lands on the <dialog> element itself.
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className={styles.content}>
        <h2 id="checkout-title" className={styles.title}>
          You’re all set
        </h2>
        <p className={styles.body}>
          {itemCount} {itemCount === 1 ? 'item' : 'items'} · {formatPrice(total)}. Payment isn’t hooked up in this
          prototype, so nothing has been charged.
        </p>
        <button type="button" className={styles.button} onClick={onClose} autoFocus>
          Back to my system
        </button>
      </div>
    </dialog>
  )
}
