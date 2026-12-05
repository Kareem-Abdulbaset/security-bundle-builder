import catalog from '../../data/cameras.json'

type CameraVariant = {
  id: string
  label?: string
  image: string
  thumbnail?: string
  initialQuantity?: number
}

export type CameraProduct = {
  id: string
  name: string
  description: string
  detailsOnNewLine?: boolean
  detailsUrl: string
  priceCents: number
  compareAtCents?: number
  bundlePriceCents?: number
  bundleCompareAtCents?: number
  discountLabel?: string
  variants: CameraVariant[]
}

export type CameraSelection = {
  activeVariantId?: string
  quantities: Record<string, number>
}

export type CameraSelections = Record<string, CameraSelection>

export const cameras: CameraProduct[] = catalog

export function createInitialSelections(): CameraSelections {
  return Object.fromEntries(
    cameras.map(({ id, variants }) => [id, {
      activeVariantId: variants.find((variant) => (variant.initialQuantity ?? 0) > 0)?.id,
      quantities: Object.fromEntries(variants.map((variant) => [variant.id, variant.initialQuantity ?? 0])),
    }]),
  )
}

export function cameraImage(fileName: string) {
  return `${import.meta.env.BASE_URL}images/cameras/${fileName}`
}
