const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

export function formatPrice(cents: number, billingPeriod?: string) {
  const amount = currency.format(cents / 100)
  return billingPeriod ? `${amount}/${billingPeriod}` : amount
}
