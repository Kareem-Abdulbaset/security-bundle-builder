import { QuantityStepper } from '../../components/QuantityStepper'
import { formatPrice } from '../../lib/formatPrice'
import { cameraImage, type CameraProduct, type CameraSelection } from './cameras'
import styles from './CameraCard.module.css'

type CameraCardProps = {
  product: CameraProduct
  selection: CameraSelection
  onVariantChange: (variantId: string) => void
  onQuantityChange: (variantId: string, delta: number) => void
}

export function CameraCard({ product, selection, onVariantChange, onQuantityChange }: CameraCardProps) {
  const activeVariant = product.variants.find(({ id }) => id === selection.activeVariantId) ?? product.variants[0]
  const quantity = selection.quantities[activeVariant.id]
  const isSelected = Object.values(selection.quantities).some((amount) => amount > 0)
  const quantityLabel = activeVariant.label ? `${product.name}, ${activeVariant.label}` : product.name

  return (
    <article className={styles.card} data-product={product.id} data-selected={isSelected} aria-labelledby={`${product.id}-title`}>
      <div className={styles.media}>
        {product.discountLabel && <span className={styles.badge}>{product.discountLabel}</span>}
        <img className={styles.productImage} src={cameraImage(activeVariant.image)} alt={quantityLabel} />
      </div>
      <div className={styles.details}>
        <h3 className={styles.name} id={`${product.id}-title`}>{product.name}</h3>
        <p className={styles.description}>
          {product.description}{product.detailsOnNewLine ? <br /> : ' '}
          <a href={product.detailsUrl} target="_blank" rel="noreferrer" aria-label={`Learn more about ${product.name}`}>
            Learn More
          </a>
        </p>
        {product.variants.length > 1 && (
          <div className={styles.variants} role="group" aria-label={`${product.name} colors`}>
            {product.variants.map((variant) => (
              <button
                key={variant.id}
                className={styles.variant}
                type="button"
                aria-pressed={variant.id === activeVariant.id}
                data-highlighted={variant.id === activeVariant.id && (selection.activeVariantId !== undefined || quantity > 0)}
                onClick={() => onVariantChange(variant.id)}
              >
                <img src={cameraImage(variant.thumbnail ?? variant.image)} alt="" width="20" height="20" />
                {variant.label}
              </button>
            ))}
          </div>
        )}
        <div className={styles.purchase}>
          <QuantityStepper label={quantityLabel} quantity={quantity} onChange={(delta) => onQuantityChange(activeVariant.id, delta)} />
          <div className={styles.prices}>
            {product.compareAtCents !== undefined && <del>{formatPrice(product.compareAtCents)}</del>}
            <span>{formatPrice(product.priceCents)}</span>
          </div>
        </div>
      </div>
    </article>
  )
}
