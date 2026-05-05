export function formatAmount(amountInCents: number, currency = 'ZAR'): string {
  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(amountInCents / 100);
}

export function formatAmountRaw(amountInCents: number): string {
  return (amountInCents / 100).toFixed(2);
}
