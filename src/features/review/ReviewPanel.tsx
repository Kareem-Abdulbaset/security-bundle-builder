import { useEffect, useState } from 'react'
import { QuantityStepper } from '../../components/QuantityStepper'
import display from '../../data/review.json'
import { formatPrice } from '../../lib/formatPrice'
import { reviewGroups, reviewTotals, saveBundle, type Bundle, type QuantityTarget, type ReviewLine } from '../builder/bundle'
import styles from './ReviewPanel.module.css'

type ReviewPanelProps = {
  bundle: Bundle
  onQuantityChange: (target: QuantityTarget, delta: number) => void
}

function Prices({ quantity, priceCents, compareAtCents, billingPeriod }: Pick<ReviewLine, 'quantity' | 'priceCents' | 'compareAtCents' | 'billingPeriod'>) {
  return (
    <div className={styles.prices}>
      {compareAtCents !== undefined && <del>{formatPrice(compareAtCents * quantity, billingPeriod)}</del>}
      <span>{priceCents === 0 ? 'Free' : formatPrice(priceCents * quantity, billingPeriod)}</span>
    </div>
  )
}

function ReviewItem({ line, onQuantityChange }: { line: ReviewLine; onQuantityChange: ReviewPanelProps['onQuantityChange'] }) {
  const { target, billingPeriod, name, variant, required, image } = line
  const quantityLabel = variant ? `${name}, ${variant}` : name

  if (billingPeriod) {
    const [prefix, ...planName] = name.split(' ')

    return (
      <li className={styles.plan}>
        <span className={styles.planName}>
          <svg width="21" height="24" viewBox="0 0 22 25" aria-hidden="true">
            <path d="M11 1.5 20.5 4v7.8c0 4.9-4 8.7-9.5 11.7-5.5-3-9.5-6.8-9.5-11.7V4L11 1.5Z" fill="#e1edff" stroke="#4680ed" />
            <text x="11" y="12.7" textAnchor="middle" fill="#366ad0" fontSize="4.7" fontWeight="600">WYZE</text>
          </svg>
          <span>{prefix} <strong>{planName.join(' ')}</strong></span>
        </span>
        <Prices {...line} />
      </li>
    )
  }

  return (
    <li className={styles.item}>
      {image && <span className={styles.thumbnail}><img src={image} alt="" width="40" height="40" /></span>}
      <span className={styles.itemName}>
        {name}
        {required && <span className={styles.itemDetail}>(Required)</span>}
        {variant && <span className={styles.variant}>{variant}</span>}
      </span>
      <div className={styles.controls}>
        <QuantityStepper
          label={quantityLabel}
          quantity={line.quantity}
          appearance="review"
          onChange={target ? (delta) => onQuantityChange(target, delta) : undefined}
        />
      </div>
      <Prices {...line} />
    </li>
  )
}

function GuaranteeBadge() {
  return (
    <div className={styles.guarantee} role="img" aria-label="100% Wyze satisfaction guarantee. Try worry-free for 30 days.">
      <svg viewBox="0 0 100 100" width="76" height="76" aria-hidden="true">
        <path d="M50 1c7 0 10 5 16 7 6 2 12 0 17 5s4 10 7 16c3 5 9 8 9 15 0 6-4 11-4 17s3 11-1 17-10 6-15 10-6 9-13 11-11-1-17-1-11 3-17 0c-6-3-8-9-13-12-5-3-11-3-14-9s0-11-1-17C3 54 0 50 1 44c1-7 7-10 9-15s1-12 6-17 11-3 17-5C39 6 43 1 50 1Z" fill="currentColor" />
        <defs><path id="guarantee-caption" d="M50 50m-39 0a39 39 0 1 1 78 0a39 39 0 1 1-78 0" /></defs>
        <circle cx="50" cy="50" r="33.5" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth=".5" strokeDasharray="1 2" />
        <text fill="#fff" fontSize="5.3" letterSpacing=".3"><textPath href="#guarantee-caption" startOffset="18%">Try worry-free for 30 days · Try worry-free for 30 days ·</textPath></text>
        <g fill="#fff" textAnchor="middle">
          <text x="50" y="36" fontSize="17" fontWeight="600">100%</text>
          <path d="M27 42h46" stroke="#fff" strokeWidth=".6" />
          <text x="50" y="53" fontSize="10">Wyze</text>
          <text x="50" y="64" fontSize="9.5">satisfaction</text>
          <text x="50" y="75" fontSize="9.5">guarantee</text>
        </g>
      </svg>
    </div>
  )
}

export function ReviewPanel({ bundle, onQuantityChange }: ReviewPanelProps) {
  const [saveNotice, setSaveNotice] = useState<{ success: boolean }>()
  const groups = reviewGroups(bundle)
  const totals = reviewTotals(groups)

  useEffect(() => {
    if (!saveNotice) return

    const timer = window.setTimeout(() => setSaveNotice(undefined), 3000)
    return () => window.clearTimeout(timer)
  }, [saveNotice])

  return (
    <aside className={styles.panel} aria-labelledby="review-heading">
      <p className={styles.kicker}>Review</p>
      <div className={styles.summary}>
        <header className={styles.header}>
          <h2 id="review-heading">Your security system</h2>
          <p>Review your personalized protection system designed to keep what matters most safe.</p>
        </header>
        {groups.map(({ label, lines }) => (
          <section className={styles.group} aria-label={label} key={label}>
            <h3>
              {label === 'Plan' && <span className={styles.planPrefix}>Home monitoring </span>}
              {label}
            </h3>
            <ul className={styles.items}>
              {lines.map((line) => <ReviewItem key={line.id} line={line} onQuantityChange={onQuantityChange} />)}
            </ul>
          </section>
        ))}
        <div className={styles.shipping}>
          <span className={styles.thumbnail}>
            <svg viewBox="0 0 28 28" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 5h14v15h-7m7-12h4l3.5 6.5V20h-2m-5 0h.5m-1-5.5h7M2 9h8M4 13h8m-7 4h2" />
              <circle cx="9.5" cy="20" r="2.5" /><circle cx="22" cy="20" r="2.5" />
            </svg>
          </span>
          <span>Fast Shipping</span>
          <Prices quantity={1} priceCents={0} compareAtCents={display.shippingCompareAtCents} />
        </div>
      </div>
      <div className={styles.actions}>
        <div className={styles.totals}>
          <div className={styles.assurance}>
            <GuaranteeBadge />
            <div className={styles.returns}>
              <h3>30-day hassle-free returns</h3>
              <p>If you’re not totally in love with the product, we will refund you 100%.</p>
            </div>
          </div>
          <div className={styles.amounts}>
            <span className={styles.financing}>
              {totals.total === display.financing.referenceTotalCents
                ? `as low as ${formatPrice(display.financing.monthlyCents, 'mo')}`
                : 'Financing available'}
            </span>
            <div className={styles.total} aria-live="polite">
              {totals.savings > 0 && <del aria-label="Total before savings">{formatPrice(totals.compareAt)}</del>}
              <output aria-label="Bundle total">{formatPrice(totals.total)}</output>
            </div>
          </div>
        </div>
        {totals.savings > 0 && (
          <p className={styles.savings}>Congrats! You’re saving {formatPrice(totals.savings)} on your security bundle!</p>
        )}
        <button className={styles.checkout} type="button">Checkout</button>
        <button
          className={styles.save}
          type="button"
          onClick={() => setSaveNotice({ success: saveBundle(bundle) })}
        >
          Save my system for later
        </button>
        <div className={styles.toastRegion} role="status" aria-atomic="true">
          {saveNotice && (
            <p className={styles.toast}>
              {saveNotice.success ? 'System Saved' : 'Your system could not be saved. Check your browser storage settings.'}
            </p>
          )}
        </div>
      </div>
    </aside>
  )
}
