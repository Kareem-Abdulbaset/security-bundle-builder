import { useLayoutEffect, useRef, useState } from 'react'
import { AdditionalStep } from './features/builder/AdditionalStep'
import { changeBundleQuantity, loadBundle, type AdditionalStepId, type QuantityTarget } from './features/builder/bundle'
import { CameraStep } from './features/cameras/CameraStep'
import { ReviewPanel } from './features/review/ReviewPanel'
import styles from './App.module.css'

const additionalSteps = [
  { id: 'plan', title: 'Choose your plan' },
  { id: 'sensors', title: 'Choose your sensors' },
  { id: 'protection', title: 'Add extra protection' },
] as const

type StepId = 'cameras' | AdditionalStepId

export default function App() {
  const [bundle, setBundle] = useState(loadBundle)
  const [openStep, setOpenStep] = useState<StepId | null>('cameras')
  const stepButtons = useRef<Partial<Record<AdditionalStepId, HTMLButtonElement | null>>>({})
  const pendingFocus = useRef<AdditionalStepId | null>(null)

  useLayoutEffect(() => {
    if (pendingFocus.current === openStep && pendingFocus.current !== null) {
      stepButtons.current[pendingFocus.current]?.focus()
      pendingFocus.current = null
    }
  }, [openStep])

  function toggleStep(stepId: StepId) {
    setOpenStep((current) => current === stepId ? null : stepId)
  }

  function advanceTo(stepId: AdditionalStepId) {
    pendingFocus.current = stepId
    setOpenStep(stepId)
  }

  function selectVariant(productId: string, variantId: string) {
    setBundle((current) => ({
      ...current,
      cameras: {
        ...current.cameras,
        [productId]: { ...current.cameras[productId], activeVariantId: variantId },
      },
    }))
  }

  function changeQuantity(target: QuantityTarget, delta: number) {
    setBundle((current) => changeBundleQuantity(current, target, delta))
  }

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Let’s get started!</h1>
      <div className={styles.builder}>
        <CameraStep
          isOpen={openStep === 'cameras'}
          selections={bundle.cameras}
          onToggle={() => toggleStep('cameras')}
          onNext={() => advanceTo(additionalSteps[0].id)}
          onVariantChange={selectVariant}
          onQuantityChange={(productId, variantId, delta) =>
            changeQuantity({ type: 'camera', productId, variantId }, delta)}
        />
        {additionalSteps.map((step, index) => {
          const nextStep = additionalSteps[index + 1]

          return (
            <AdditionalStep
              key={step.id}
              stepId={step.id}
              number={index + 2}
              title={step.title}
              isOpen={openStep === step.id}
              quantities={bundle.included}
              buttonRef={(button) => { stepButtons.current[step.id] = button }}
              onToggle={() => toggleStep(step.id)}
              next={nextStep && { title: nextStep.title, onNext: () => advanceTo(nextStep.id) }}
            />
          )
        })}
      </div>
      <ReviewPanel bundle={bundle} onQuantityChange={changeQuantity} />
    </main>
  )
}
