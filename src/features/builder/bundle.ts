import catalog from '../../data/included-items.json'
import { cameras, cameraImage, createInitialSelections, type CameraSelections } from '../cameras/cameras'

const storageKey = 'bundle-builder.system.v1'

export type AdditionalStepId = keyof typeof catalog

export type IncludedItem = {
  id: string
  name: string
  quantity: number
  priceCents: number
  compareAtCents?: number
  billingPeriod?: string
  required?: boolean
  image?: string
}

export const includedItems: Record<AdditionalStepId, IncludedItem[]> = catalog

export type Bundle = {
  cameras: CameraSelections
  included: Record<string, number>
}

export type QuantityTarget =
  | { type: 'camera'; productId: string; variantId: string }
  | { type: 'included'; itemId: string }

export type ReviewLine = {
  id: string
  name: string
  image?: string
  variant?: string
  quantity: number
  priceCents: number
  compareAtCents?: number
  billingPeriod?: string
  required?: boolean
  target?: QuantityTarget
}

const allIncludedItems = Object.values(includedItems).flat()
const editableIncludedItems = allIncludedItems.filter((item) => !item.required && !item.billingPeriod)

export function createInitialBundle(): Bundle {
  return {
    cameras: createInitialSelections(),
    included: Object.fromEntries(allIncludedItems.map((item) => [item.id, item.quantity])),
  }
}

function asObject(value: unknown): Record<string, unknown> | undefined {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? value as Record<string, unknown>
    : undefined
}

function validQuantity(value: unknown, fallback: number) {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : fallback
}

export function loadBundle(): Bundle {
  const initial = createInitialBundle()

  try {
    const serialized = localStorage.getItem(storageKey)
    if (!serialized) return initial

    const saved = asObject(JSON.parse(serialized) as unknown)
    const savedCameras = asObject(saved?.cameras)
    const savedIncluded = asObject(saved?.included)

    for (const product of cameras) {
      const selection = asObject(savedCameras?.[product.id])
      if (!selection) continue

      const initialSelection = initial.cameras[product.id]
      const quantities = asObject(selection.quantities)
      const active = product.variants.find((variant) => variant.id === selection.activeVariantId)
      initialSelection.activeVariantId = active?.id

      for (const variant of product.variants) {
        initialSelection.quantities[variant.id] = validQuantity(quantities?.[variant.id], initialSelection.quantities[variant.id])
      }
    }

    for (const item of editableIncludedItems) {
      initial.included[item.id] = validQuantity(savedIncluded?.[item.id], item.quantity)
    }
  } catch {
    return createInitialBundle()
  }

  return initial
}

export function saveBundle(bundle: Bundle) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(bundle))
    return true
  } catch {
    return false
  }
}

export function changeBundleQuantity(bundle: Bundle, target: QuantityTarget, delta: number): Bundle {
  if (target.type === 'included') {
    if (!editableIncludedItems.some((item) => item.id === target.itemId)) return bundle

    return {
      ...bundle,
      included: {
        ...bundle.included,
        [target.itemId]: Math.max(0, bundle.included[target.itemId] + delta),
      },
    }
  }

  const { productId, variantId } = target
  const selection = bundle.cameras[productId]
  return {
    ...bundle,
    cameras: {
      ...bundle.cameras,
      [productId]: {
        ...selection,
        quantities: {
          ...selection.quantities,
          [variantId]: Math.max(0, selection.quantities[variantId] + delta),
        },
      },
    },
  }
}

function cameraLines(bundle: Bundle): ReviewLine[] {
  return cameras.flatMap((product) => {
    const selectedVariants = product.variants.filter((variant) => bundle.cameras[product.id].quantities[variant.id] > 0)

    return selectedVariants.map((variant) => ({
      id: `${product.id}-${variant.id}`,
      name: product.name,
      image: cameraImage(variant.image),
      variant: selectedVariants.length > 1 || variant !== product.variants[0] ? variant.label : undefined,
      quantity: bundle.cameras[product.id].quantities[variant.id],
      priceCents: product.bundlePriceCents ?? product.priceCents,
      compareAtCents: product.bundleCompareAtCents ?? product.compareAtCents,
      target: { type: 'camera', productId: product.id, variantId: variant.id },
    }))
  })
}

function includedLines(step: AdditionalStepId, bundle: Bundle): ReviewLine[] {
  return includedItems[step].filter((item) => bundle.included[item.id] > 0).map((item) => ({
    ...item,
    quantity: bundle.included[item.id],
    image: item.image ? `${import.meta.env.BASE_URL}images/review/${item.image}` : undefined,
    target: item.required || item.billingPeriod ? undefined : { type: 'included', itemId: item.id },
  }))
}

export function reviewGroups(bundle: Bundle) {
  return [
    { label: 'Cameras', lines: cameraLines(bundle) },
    { label: 'Sensors', lines: includedLines('sensors', bundle) },
    { label: 'Accessories', lines: includedLines('protection', bundle) },
    { label: 'Plan', lines: includedLines('plan', bundle) },
  ].filter(({ lines }) => lines.length > 0)
}

export function reviewTotals(groups: ReturnType<typeof reviewGroups>) {
  let total = 0
  let compareAt = 0

  for (const { lines } of groups) {
    for (const line of lines) {
      total += line.quantity * line.priceCents
      compareAt += line.quantity * (line.compareAtCents ?? line.priceCents)
    }
  }

  return { total, compareAt, savings: compareAt - total }
}
