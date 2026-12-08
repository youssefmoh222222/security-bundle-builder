import { useEffect, useState, type Ref } from 'react'
import { formatPrice } from '../../lib/format'
import { useSystem } from '../../state/useSystem'
import { LinePrice } from './LinePrice'
import { PlanLine, ReviewLine } from './ReviewLine'
import styles from './ReviewPanel.module.css'

type SaveStatus = 'idle' | 'saved' | 'failed'

interface ReviewPanelProps {
  onCheckout: () => void
  headingRef?: Ref<HTMLHeadingElement>
}

export function ReviewPanel({ onCheckout, headingRef }: ReviewPanelProps) {
  const { catalog, lines, totals, save } = useSystem()
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')

  useEffect(() => {
    if (saveStatus === 'idle') return
    const timer = window.setTimeout(() => setSaveStatus('idle'), 4000)
    return () => window.clearTimeout(timer)
  }, [saveStatus])

  const groups = catalog.reviewGroups
    .map((group) => ({ ...group, lines: lines.filter((l) => l.product.group === group.id) }))
    .filter((group) => group.lines.length > 0)

  const isEmpty = lines.length === 0
  const { shipping, guarantee } = catalog

  return (
    <aside className={styles.panel} aria-labelledby="review-title">
      <div className={styles.layout}>
        <div className={styles.items}>
          <p className={styles.eyebrow}>Review</p>
          <h2 id="review-title" ref={headingRef} tabIndex={-1} className={styles.title}>
            Your security system
          </h2>
          <p className={styles.subtitle}>
            Review your personalized protection system designed to keep what matters most safe.
          </p>

          {isEmpty ? (
            <p className={styles.empty}>Nothing here yet — add a camera to start building your system.</p>
          ) : (
            groups.map((group) => (
              <section key={group.id} className={styles.group} aria-label={group.label}>
                <h3 className={styles.groupLabel}>{group.label}</h3>
                <ul className={styles.lines}>
                  {group.lines.map((line) =>
                    line.product.billing === 'monthly' ? (
                      <PlanLine key={line.key} line={line} />
                    ) : (
                      <ReviewLine key={line.key} line={line} />
                    ),
                  )}
                </ul>
              </section>
            ))
          )}

          <div className={styles.shipping}>
            <span className={styles.thumb}>
              <img src={shipping.icon} alt="" width={30} height={24} />
            </span>
            <span className={styles.lineName}>{shipping.label}</span>
            <LinePrice price={shipping.price} compareAt={shipping.compareAtPrice} />
          </div>
        </div>

        <div className={styles.summary}>
          <div className={styles.guarantee}>
            <img
              className={styles.badge}
              src={guarantee.image}
              alt="100% Wyze satisfaction guarantee"
              width={77}
              height={77}
            />
            <div className={styles.guaranteeCopy}>
              <p className={styles.guaranteeTitle}>{guarantee.title}</p>
              <p className={styles.guaranteeBody}>{guarantee.body}</p>
            </div>
          </div>

          <div className={styles.totals}>
            <p className={styles.financing}>as low as {formatPrice(totals.monthlyPayment)}/mo</p>
            <p className={styles.totalRow}>
              {totals.compareTotal > totals.total && (
                <s className={styles.totalCompare}>
                  <span className="visually-hidden">Was </span>
                  {formatPrice(totals.compareTotal)}
                </s>
              )}
              <span className={styles.total}>
                <span className="visually-hidden">Total </span>
                {formatPrice(totals.total)}
              </span>
            </p>
          </div>

          {totals.savings > 0 && (
            <p className={styles.savings}>
              Congrats! You’re saving {formatPrice(totals.savings)} on your security bundle!
            </p>
          )}

          <button type="button" className={styles.checkout} onClick={onCheckout} disabled={isEmpty}>
            Checkout
          </button>

          <button type="button" className={styles.saveLink} onClick={() => setSaveStatus(save() ? 'saved' : 'failed')}>
            Save my system for later
          </button>
          <p className={styles.saveStatus} role="status">
            {saveStatus === 'saved' && 'Saved — your system will be here when you come back.'}
            {saveStatus === 'failed' && 'We couldn’t save your system in this browser.'}
          </p>
        </div>
      </div>
    </aside>
  )
}
