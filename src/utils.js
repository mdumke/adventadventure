/*
 * Various helper functions
 *
 */

export const EDITION_YEAR = 2026

const DECEMBER = 11 // Date months count from 0

export const allowOpen = (doorLabel, now = new Date(), hash = location.hash) => {
  if (hash === '#unlock') return true

  const year = now.getFullYear()
  if (year > EDITION_YEAR) return true
  if (year < EDITION_YEAR || now.getMonth() !== DECEMBER) return false

  const maxDay = now.getDate()
  const day = parseInt(doorLabel, 10)

  return !isNaN(day) && day <= maxDay
}

export const debug = message => {
  const $debug = document.getElementById('debug')
  if ($debug) {
    const prevText = $debug.textContent
    if (prevText) {
      $debug.textContent = `${prevText}\n${message}`
    } else {
      $debug.textContent = message
    }
  } else {
    console.log('[Debug]', message)
  }
}
