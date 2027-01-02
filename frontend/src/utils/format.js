// Shows a number as a Ghana cedi price, for example 1200 becomes "GH₵ 1,200.00".
export function formatPrice(amount) {
  const price = Number(amount).toLocaleString('en-GB', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

  return `GH₵ ${price}`
}
