/**
 * helpers.js — All utility / pure functions
 *
 * WHY SEPARATE UTILITIES?
 * Pure functions (no side effects, same input = same output)
 * should be isolated from UI components. This makes them:
 * 1. Easy to test independently
 * 2. Reusable across components
 * 3. Easy to explain in interviews ("this function does one thing")
 */

// ─── Invoice ID Generator ─────────────────────────────────────
// Format: 2 uppercase letters + 4 digits (e.g. "RT3080")
// This matches the Frontend Mentor Invoice App spec.
export function generateInvoiceId() {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const l1 = letters[Math.floor(Math.random() * letters.length)]
  const l2 = letters[Math.floor(Math.random() * letters.length)]
  const nums = String(Math.floor(Math.random() * 10000)).padStart(4, '0')
  return `${l1}${l2}${nums}`
}

// ─── Date Formatting ──────────────────────────────────────────
// Formats ISO string "2026-04-01" → "1 Apr 2026"
export function formatDate(dateStr) {
  if (!dateStr) return '—'
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-GB', {
    day:   'numeric',
    month: 'short',
    year:  'numeric',
  })
}

// ─── Currency Formatting ──────────────────────────────────────
// Formats 1800.9 → "£ 1,800.90"
// WHY Intl.NumberFormat? It handles locale-specific formatting,
// thousand separators, and decimal places automatically.
export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-GB', {
    style:           'currency',
    currency:        'GBP',
    minimumFractionDigits: 2,
  }).format(amount || 0)
}

// ─── Payment Due Date Calculator ─────────────────────────────
// Given a creation date and payment terms (days), returns due date
export function calcPaymentDue(createdAt, paymentTerms) {
  const date = new Date(createdAt)
  date.setDate(date.getDate() + parseInt(paymentTerms, 10))
  return date.toISOString().split('T')[0]  // "YYYY-MM-DD"
}

// ─── Invoice Total Calculator ────────────────────────────────
// Sums all item totals (qty × price per item)
export function calcInvoiceTotal(items) {
  return items.reduce((sum, item) => {
    return sum + (parseFloat(item.quantity) || 0) * (parseFloat(item.price) || 0)
  }, 0)
}

// ─── Item Total ───────────────────────────────────────────────
export function calcItemTotal(qty, price) {
  return (parseFloat(qty) || 0) * (parseFloat(price) || 0)
}

// ─── LocalStorage Helpers ────────────────────────────────────
// WHY wrap localStorage?
// 1. localStorage can throw in private browsing mode
// 2. All storage access is in one place — easy to swap for
//    IndexedDB later without touching every component
// 3. JSON.parse/stringify errors are handled once, not everywhere
export function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (err) {
    console.warn('Could not save to localStorage:', err)
  }
}

export function loadFromStorage(key) {
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : null
  } catch (err) {
    console.warn('Could not load from localStorage:', err)
    return null
  }
}

// ─── Form Validation ─────────────────────────────────────────
// Returns an object of field errors, empty if all valid.
// WHY not validate inside the component?
// Keeping validation logic out of JSX makes it easier to extend,
// test, and reuse. The component just calls this and renders errors.
export function validateInvoice(data) {
  const errors = {}

  if (!data.senderAddress.street.trim())
    errors.senderStreet = "Required"
  if (!data.senderAddress.city.trim())
    errors.senderCity = "Required"
  if (!data.senderAddress.postCode.trim())
    errors.senderPostCode = "Required"
  if (!data.senderAddress.country.trim())
    errors.senderCountry = "Required"

  if (!data.clientName.trim())
    errors.clientName = "Required"
  if (!data.clientEmail.trim())
    errors.clientEmail = "Required"
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.clientEmail))
    errors.clientEmail = "Invalid email"

  if (!data.clientAddress.street.trim())
    errors.clientStreet = "Required"
  if (!data.clientAddress.city.trim())
    errors.clientCity = "Required"
  if (!data.clientAddress.postCode.trim())
    errors.clientPostCode = "Required"
  if (!data.clientAddress.country.trim())
    errors.clientCountry = "Required"

  if (!data.createdAt)
    errors.createdAt = "Required"
  if (!data.description.trim())
    errors.description = "Required"

  if (!data.items || data.items.length === 0)
    errors.items = "At least one item is required"
  else {
    data.items.forEach((item, i) => {
      if (!item.name.trim())
        errors[`item_${i}_name`] = "Required"
      if (!item.quantity || item.quantity <= 0)
        errors[`item_${i}_qty`] = "Invalid"
      if (!item.price || item.price < 0)
        errors[`item_${i}_price`] = "Invalid"
    })
  }

  return errors
}

// ─── Filter Invoices ─────────────────────────────────────────
export function filterInvoices(invoices, filter) {
  if (filter === 'all') return invoices
  return invoices.filter(inv => inv.status === filter)
}
