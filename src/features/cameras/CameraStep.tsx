import { NextStepButton } from '../../components/NextStepButton'
import { CameraCard } from './CameraCard'
import { cameras, type CameraSelections } from './cameras'
import styles from './CameraStep.module.css'

type CameraStepProps = {
  isOpen: boolean
  selections: CameraSelections
  onToggle: () => void
  onNext: () => void
  onVariantChange: (productId: string, variantId: string) => void
  onQuantityChange: (productId: string, variantId: string, delta: number) => void
}

export function CameraStep({ isOpen, selections, onToggle, onNext, onVariantChange, onQuantityChange }: CameraStepProps) {
  const selectedCount = Object.values(selections).filter(({ quantities }) =>
    Object.values(quantities).some((quantity) => quantity > 0),
  ).length

  return (
    <section className={styles.step} aria-labelledby="cameras-heading" data-open={isOpen}>
      <p className={styles.stepNumber}>Step 1 of 4</p>
      <h2 className={styles.heading}>
        <button type="button" className={styles.toggle} aria-expanded={isOpen} aria-controls="cameras-panel" aria-labelledby="cameras-heading" aria-describedby="cameras-count" onClick={onToggle}>
          <svg className={styles.cameraIcon} width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <rect x="4" y="2" width="20" height="20" rx="2.5" />
            <circle cx="14" cy="11" r="4.4" />
            <path d="M14 17.4h.01M10 22v4m8-4v4M3.5 26h21" />
          </svg>
          <span id="cameras-heading">Choose your cameras</span>
          <span className={styles.status}>
            <span id="cameras-count" className={styles.count} aria-live="polite">{selectedCount} selected</span>
            <span className={styles.caret} aria-hidden="true" />
          </span>
        </button>
      </h2>
      <div className={styles.panel} id="cameras-panel" hidden={!isOpen}>
        <div className={styles.grid}>
          {cameras.map((product) => (
            <CameraCard
              key={product.id}
              product={product}
              selection={selections[product.id]}
              onVariantChange={(variantId) => onVariantChange(product.id, variantId)}
              onQuantityChange={(variantId, delta) => onQuantityChange(product.id, variantId, delta)}
            />
          ))}
        </div>
        <NextStepButton title="Choose your plan" onNext={onNext} />
      </div>
    </section>
  )
}
