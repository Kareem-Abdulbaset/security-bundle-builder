import styles from './QuantityStepper.module.css'

type QuantityStepperProps = {
  label: string
  quantity: number
  onChange?: (delta: number) => void
  appearance?: 'card' | 'review'
}

export function QuantityStepper({ label, quantity, onChange, appearance = 'card' }: QuantityStepperProps) {
  return (
    <div className={styles.stepper} data-appearance={appearance} role="group" aria-label={`${label} quantity`}>
      <button
        type="button"
        aria-label={`Decrease quantity for ${label}`}
        disabled={!onChange || quantity === 0}
        onClick={() => onChange?.(-1)}
      >
        −
      </button>
      <output aria-label={`Quantity for ${label}`}>{quantity}</output>
      <button
        type="button"
        aria-label={`Increase quantity for ${label}`}
        disabled={!onChange}
        onClick={() => onChange?.(1)}
      >
        +
      </button>
    </div>
  )
}
