import type { Ref } from 'react'
import { NextStepButton, type NextStepButtonProps } from '../../components/NextStepButton'
import { formatPrice } from '../../lib/formatPrice'
import { includedItems, type AdditionalStepId } from './bundle'
import styles from './AdditionalStep.module.css'

type AdditionalStepProps = {
  stepId: AdditionalStepId
  number: number
  title: string
  isOpen: boolean
  quantities: Record<string, number>
  buttonRef: Ref<HTMLButtonElement>
  onToggle: () => void
  next?: NextStepButtonProps
}

const icons = {
  plan: <path d="M14 2.5 24 6v7.1c0 5.1-4.4 9.4-10 12.4-5.6-3-10-7.3-10-12.4V6l10-3.5Z" />,
  sensors: <>
    <rect x="8" y="2.5" width="12" height="8" rx="1.3" />
    <path d="M11.5 6.5h.01m5 0h.01m-7.7 8a8 8 0 0 0 10.4 0M5 19a13 13 0 0 0 18 0M1.5 23a18.5 18.5 0 0 0 25 0" />
  </>,
  protection: <>
    <path d="m10.5 6.5 3.5-3.5 3.5 3.5" />
    {[9, 15, 21].map((y) => (
      <g key={y}>
        <rect x="5" y={y} width="4" height="3" rx="1.3" />
        <rect x="12" y={y} width="4" height="3" rx="1.3" />
        <rect x="19" y={y} width="4" height="3" rx="1.3" />
      </g>
    ))}
  </>,
}

export function AdditionalStep({ stepId, number, title, isOpen, quantities, buttonRef, onToggle, next }: AdditionalStepProps) {
  const items = includedItems[stepId].filter((item) => quantities[item.id] > 0)
  const titleId = `${stepId}-title`
  const statusId = `${stepId}-status`
  const panelId = `${stepId}-panel`

  return (
    <section className={styles.step} aria-labelledby={titleId} data-open={isOpen}>
      <p className={styles.number}>Step {number} of 4</p>
      <h2 className={styles.heading}>
        <button
          ref={buttonRef}
          type="button"
          className={styles.toggle}
          aria-expanded={isOpen}
          aria-controls={panelId}
          aria-labelledby={titleId}
          aria-describedby={statusId}
          onClick={onToggle}
        >
          <svg className={styles.icon} viewBox="0 0 28 28" width="28" height="28" aria-hidden="true">
            {icons[stepId]}
          </svg>
          <span id={titleId}>{title}</span>
          <span className={styles.status}>
            <span className={styles.count} id={statusId}>{items.length} selected</span>
            <span className={styles.caret} aria-hidden="true" />
          </span>
        </button>
      </h2>
      <div className={styles.panel} id={panelId} hidden={!isOpen}>
        {items.length === 0 && <p className={styles.empty}>No items selected.</p>}
        <ul className={styles.items}>
          {items.map((item) => (
            <li key={item.id} className={styles.item}>
              <div>
                <strong>{item.name}</strong>
                {item.required && <span className={styles.required}>Required</span>}
              </div>
              <span className={styles.quantity} aria-label={`Quantity ${quantities[item.id]}`}>×{quantities[item.id]}</span>
              <div className={styles.price}>
                {item.compareAtCents !== undefined && <del>{formatPrice(item.compareAtCents * quantities[item.id], item.billingPeriod)}</del>}
                <span>{item.priceCents === 0 ? 'Free' : formatPrice(item.priceCents * quantities[item.id], item.billingPeriod)}</span>
              </div>
            </li>
          ))}
        </ul>
        {next && <NextStepButton {...next} />}
      </div>
    </section>
  )
}
