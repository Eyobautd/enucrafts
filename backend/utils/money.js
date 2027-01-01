export function toCents(amount) {
  return Math.round(Number(amount) * 100)
}

export function fromCents(cents) {
  return Number((cents / 100).toFixed(2))
}

export function split50(totalCents) {
  const deposit = Math.round(totalCents / 2)
  return { deposit, remaining: totalCents - deposit }
}
