/*
 * Manage interaction with localStorage
 *
 */

import { EDITION_YEAR } from './utils.js'

const OPENED_KEY = `opened-doors-${EDITION_YEAR}`
const LEGACY_KEY = 'opened-doors' // 2025 edition, no year in the key

export function removeLegacyData () {
  localStorage.removeItem(LEGACY_KEY)
}

export function saveOpenedDoors (openedDoors) {
  const data = JSON.stringify(openedDoors)
  localStorage.setItem(OPENED_KEY, data)
}

export function loadOpenedDoors () {
  const data = localStorage.getItem(OPENED_KEY)
  if (!data) return {}

  try {
    const parsed = JSON.parse(data)
    const isObject =
      parsed && typeof parsed === 'object' && !Array.isArray(parsed)
    return isObject ? parsed : {}
  } catch {
    return {}
  }
}
