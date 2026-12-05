import { fireEvent, render, screen, within } from '@testing-library/react'
import { expect, test } from 'vitest'
import App from '../../App'

test('keeps quantities independent by color and counts selected products once', () => {
  render(<App />)

  const card = within(screen.getByRole('article', { name: 'Wyze Cam v4' }))
  const step = screen.getByRole('button', { name: 'Choose your cameras' })
  const whiteQuantity = () => card.getByLabelText('Quantity for Wyze Cam v4, White')
  const greyQuantity = () => card.getByLabelText('Quantity for Wyze Cam v4, Grey')

  expect(whiteQuantity()).toHaveTextContent('1')
  expect(step).toHaveAccessibleDescription('2 selected')

  fireEvent.click(card.getByRole('button', { name: 'Grey' }))
  expect(greyQuantity()).toHaveTextContent('0')
  expect(card.getByRole('button', { name: 'Decrease quantity for Wyze Cam v4, Grey' })).toBeDisabled()
  expect(card.getByRole('img', { name: 'Wyze Cam v4, Grey' })).toBeVisible()

  fireEvent.click(card.getByRole('button', { name: 'Increase quantity for Wyze Cam v4, Grey' }))
  expect(greyQuantity()).toHaveTextContent('1')
  expect(step).toHaveAccessibleDescription('2 selected')

  fireEvent.click(card.getByRole('button', { name: 'White' }))
  expect(whiteQuantity()).toHaveTextContent('1')
  fireEvent.click(card.getByRole('button', { name: 'Decrease quantity for Wyze Cam v4, White' }))
  expect(screen.getByRole('article', { name: 'Wyze Cam v4' })).toHaveAttribute('data-selected', 'true')

  fireEvent.click(card.getByRole('button', { name: 'Grey' }))
  fireEvent.click(card.getByRole('button', { name: 'Decrease quantity for Wyze Cam v4, Grey' }))
  expect(step).toHaveAccessibleDescription('1 selected')
  expect(screen.getByRole('article', { name: 'Wyze Cam v4' })).toHaveAttribute('data-selected', 'false')
})

test('advances to the plan header and preserves the camera cart when reopened', () => {
  render(<App />)

  const cameraStep = screen.getByRole('button', { name: /choose your cameras/i })
  const planStep = screen.getByRole('button', { name: 'Choose your plan' })
  const doorbell = within(screen.getByRole('article', { name: 'Wyze Duo Cam Doorbell' }))
  expect(doorbell.queryByRole('group', { name: /colors/i })).not.toBeInTheDocument()
  fireEvent.click(doorbell.getByRole('button', { name: 'Increase quantity for Wyze Duo Cam Doorbell' }))

  fireEvent.click(screen.getByRole('button', { name: 'Next: Choose your plan' }))
  expect(cameraStep).toHaveAttribute('aria-expanded', 'false')
  expect(planStep).toHaveAttribute('aria-expanded', 'true')
  expect(planStep).toHaveFocus()

  fireEvent.click(cameraStep)
  expect(doorbell.getByLabelText('Quantity for Wyze Duo Cam Doorbell')).toHaveTextContent('1')
  expect(cameraStep).toHaveAccessibleDescription('3 selected')
})
