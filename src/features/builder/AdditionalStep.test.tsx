import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import App from '../../App'

test('navigates through the three collapsed sections and hands off focus at each step', () => {
  render(<App />)

  const plan = screen.getByRole('button', { name: 'Choose your plan' })
  const sensors = screen.getByRole('button', { name: 'Choose your sensors' })
  const protection = screen.getByRole('button', { name: 'Add extra protection' })
  const sensorsSection = within(screen.getByRole('region', { name: 'Choose your sensors' }))
  const protectionSection = within(screen.getByRole('region', { name: 'Add extra protection' }))

  for (const step of [plan, sensors, protection]) {
    expect(step).toHaveAttribute('aria-expanded', 'false')
  }
  expect(plan).toHaveAccessibleDescription('1 selected')
  expect(sensors).toHaveAccessibleDescription('2 selected')
  expect(protection).toHaveAccessibleDescription('1 selected')

  fireEvent.click(screen.getByRole('button', { name: 'Next: Choose your plan' }))
  expect(plan).toHaveFocus()
  expect(screen.getByText('Cam Unlimited')).toBeVisible()

  fireEvent.click(screen.getByRole('button', { name: 'Next: Choose your sensors' }))
  expect(plan).toHaveAttribute('aria-expanded', 'false')
  expect(sensors).toHaveFocus()
  expect(sensorsSection.getByText('Wyze Sense Motion Sensor')).toBeVisible()
  expect(sensorsSection.getByText('Required')).toBeVisible()

  fireEvent.click(screen.getByRole('button', { name: 'Next: Add extra protection' }))
  expect(sensors).toHaveAttribute('aria-expanded', 'false')
  expect(protection).toHaveFocus()
  expect(protectionSection.getByText('Wyze MicroSD Card (256GB)')).toBeVisible()

  fireEvent.click(protection)
  expect(protection).toHaveAttribute('aria-expanded', 'false')
  expect(protectionSection.getByText('Wyze MicroSD Card (256GB)')).not.toBeVisible()
})
