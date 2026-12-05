import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { beforeEach, expect, test, vi } from 'vitest'
import App from '../../App'

beforeEach(() => localStorage.clear())

test('matches the reference totals and synchronizes each camera variant in both directions', () => {
  render(<App />)
  const review = within(screen.getByRole('complementary', { name: 'Your security system' }))
  const camera = within(screen.getByRole('article', { name: 'Wyze Cam v4' }))

  expect(review.getByLabelText('Bundle total')).toHaveTextContent('$187.89')
  expect(review.getByLabelText('Total before savings')).toHaveTextContent('$238.81')
  expect(review.getByText(/saving \$50\.92/)).toBeVisible()
  expect(review.getByRole('button', { name: 'Decrease quantity for Wyze Sense Hub' })).toBeDisabled()
  expect(review.getByRole('button', { name: 'Increase quantity for Wyze Sense Hub' })).toBeDisabled()

  fireEvent.click(camera.getByRole('button', { name: 'Grey' }))
  fireEvent.click(camera.getByRole('button', { name: 'Increase quantity for Wyze Cam v4, Grey' }))
  expect(review.getByLabelText('Quantity for Wyze Cam v4, White')).toHaveTextContent('1')
  expect(review.getByLabelText('Quantity for Wyze Cam v4, Grey')).toHaveTextContent('1')
  expect(review.getByLabelText('Bundle total')).toHaveTextContent('$215.87')

  fireEvent.click(review.getByRole('button', { name: 'Increase quantity for Wyze Cam v4, Grey' }))
  expect(camera.getByLabelText('Quantity for Wyze Cam v4, Grey')).toHaveTextContent('2')
  fireEvent.click(review.getByRole('button', { name: 'Decrease quantity for Wyze Cam v4, White' }))
  expect(review.queryByLabelText('Quantity for Wyze Cam v4, White')).not.toBeInTheDocument()
  expect(camera.getByLabelText('Quantity for Wyze Cam v4, Grey')).toHaveTextContent('2')
  expect(screen.getByRole('button', { name: 'Choose your cameras' })).toHaveAccessibleDescription('2 selected')
})

test('restores the saved configuration including zero quantities and active colors', () => {
  const { unmount } = render(<App />)
  const review = within(screen.getByRole('complementary', { name: 'Your security system' }))
  const camera = within(screen.getByRole('article', { name: 'Wyze Cam v4' }))

  fireEvent.click(camera.getByRole('button', { name: 'Black' }))
  const decrease = review.getByRole('button', { name: 'Decrease quantity for Wyze MicroSD Card (256GB)' })
  fireEvent.click(decrease)
  fireEvent.click(decrease)
  expect(review.queryByRole('region', { name: 'Accessories' })).not.toBeInTheDocument()
  fireEvent.click(review.getByRole('button', { name: 'Increase quantity for Wyze Sense Motion Sensor' }))
  fireEvent.click(review.getByRole('button', { name: 'Save my system for later' }))
  expect(review.getByText('System Saved')).toBeVisible()

  fireEvent.click(review.getByRole('button', { name: 'Decrease quantity for Wyze Sense Motion Sensor' }))
  unmount()
  render(<App />)

  const restored = within(screen.getByRole('complementary', { name: 'Your security system' }))
  expect(restored.queryByRole('region', { name: 'Accessories' })).not.toBeInTheDocument()
  expect(restored.getByLabelText('Quantity for Wyze Sense Motion Sensor')).toHaveTextContent('3')
  expect(within(screen.getByRole('article', { name: 'Wyze Cam v4' })).getByRole('button', { name: 'Black' }))
    .toHaveAttribute('aria-pressed', 'true')
})

test('checkout leaves the review unchanged and the save toast dismisses automatically', () => {
  vi.useFakeTimers()

  try {
    render(<App />)
    const reviewPanel = screen.getByRole('complementary', { name: 'Your security system' })
    const review = within(reviewPanel)
    const beforeCheckout = reviewPanel.textContent

    fireEvent.click(review.getByRole('button', { name: 'Checkout' }))
    expect(reviewPanel.textContent).toBe(beforeCheckout)

    fireEvent.click(review.getByRole('button', { name: 'Save my system for later' }))
    expect(review.getByText('System Saved')).toBeVisible()
    act(() => vi.advanceTimersByTime(3000))
    expect(review.queryByText('System Saved')).not.toBeInTheDocument()
  } finally {
    vi.useRealTimers()
  }
})

test('falls back to the design defaults if the saved data is unreadable', () => {
  localStorage.setItem('bundle-builder.system.v1', '{invalid')
  render(<App />)

  expect(screen.getByLabelText('Bundle total')).toHaveTextContent('$187.89')
})
