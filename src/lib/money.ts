export const money = (amount: number, p: { currency: string; locale: string }) =>
  new Intl.NumberFormat(p.locale, { style: 'currency', currency: p.currency, maximumFractionDigits: 0 }).format(amount)
