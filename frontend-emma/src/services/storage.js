// The only file in the app that talks to localStorage directly.
// If we add a real backend later, the rest of the app does not need to change.
// Stored data is always parsed as JSON and never inserted into the page as HTML.

const PREFIX = 'tekbazaar:'

export function readStore(key, fallback) {
  try {
    const raw = window.localStorage.getItem(PREFIX + key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function writeStore(key, value) {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function removeStore(key) {
  try {
    window.localStorage.removeItem(PREFIX + key)
  } catch {
    // Storage is unavailable, so there is nothing to remove.
  }
}

// On the first visit, copy the sample data into storage.
// After that, always read the saved copy so edits are kept.
export function seedIfEmpty(key, seedValue) {
  const existing = readStore(key, null)
  if (existing !== null) return existing
  writeStore(key, seedValue)
  return seedValue
}

// Wipes everything TekBazaar has saved so the demo starts fresh.
export function resetDemoData() {
  try {
    const keysToRemove = []
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i)
      if (key && key.startsWith(PREFIX)) keysToRemove.push(key)
    }
    keysToRemove.forEach((key) => window.localStorage.removeItem(key))
  } catch {
    // Storage is unavailable, so there is nothing to reset.
  }
}