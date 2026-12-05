import styles from './NextStepButton.module.css'

export type NextStepButtonProps = {
  title: string
  onNext: () => void
}

export function NextStepButton({ title, onNext }: NextStepButtonProps) {
  return (
    <div className={styles.actions}>
      <button type="button" className={styles.next} onClick={onNext}>Next: {title}</button>
    </div>
  )
}
