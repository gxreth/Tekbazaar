// Shows a number as a Ghana cedi price, for example 35 becomes "GHS 35.00".
export function formatPrice(amount) {
  return `GHS ${Number(amount).toFixed(2)}`
}

// Builds the text shown next to a price, for example "GHS 35.00 per plate".
// A unit of "from" is shown in front of the price: "From GHS 150.00".
export function formatPriceWithUnit(amount, unit) {
  const price = formatPrice(amount)
  if (!unit) return price
  if (unit === 'from') return `From ${price}`
  return `${price} ${unit}`
}