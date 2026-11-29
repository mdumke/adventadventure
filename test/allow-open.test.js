import { describe, test } from 'node:test'
import assert from 'node:assert/strict'

import { allowOpen, EDITION_YEAR } from '../src/utils.js'

const NOVEMBER = 10 // Date months count from 0
const DECEMBER = 11
const NO_HASH = ''
const LABELS = Array.from({ length: 24 }, (_, i) => String(i + 1))

const openLabels = (now, hash = NO_HASH) =>
  LABELS.filter(label => allowOpen(label, now, hash))

describe('allowOpen', () => {
  test('keeps every door closed before December', () => {
    const lastMinuteOfNovember = new Date(EDITION_YEAR, NOVEMBER, 30, 23, 59)
    assert.deepEqual(openLabels(lastMinuteOfNovember), [])
  })

  test('opens doors 1 to N on December N', () => {
    for (let day = 1; day <= 24; day++) {
      const now = new Date(EDITION_YEAR, DECEMBER, day)
      assert.deepEqual(openLabels(now), LABELS.slice(0, day), `December ${day}`)
    }
  })

  test('opens every door from December 25', () => {
    const christmas = new Date(EDITION_YEAR, DECEMBER, 25)
    const newYearsEve = new Date(EDITION_YEAR, DECEMBER, 31, 23, 59)
    assert.deepEqual(openLabels(christmas), LABELS)
    assert.deepEqual(openLabels(newYearsEve), LABELS)
  })

  test('opens every door from the next year on', () => {
    const newYearsDay = new Date(EDITION_YEAR + 1, 0, 1)
    const novemberNextYear = new Date(EDITION_YEAR + 1, NOVEMBER, 30)
    assert.deepEqual(openLabels(newYearsDay), LABELS)
    assert.deepEqual(openLabels(novemberNextYear), LABELS)
  })

  test('keeps every door closed in an earlier year', () => {
    const christmasEveLastYear = new Date(EDITION_YEAR - 1, DECEMBER, 24)
    assert.deepEqual(openLabels(christmasEveLastYear), [])
  })

  test('opens every door with #unlock on any date', () => {
    const november = new Date(EDITION_YEAR, NOVEMBER, 1)
    const lastYear = new Date(EDITION_YEAR - 1, 0, 1)
    assert.deepEqual(openLabels(november, '#unlock'), LABELS)
    assert.deepEqual(openLabels(lastYear, '#unlock'), LABELS)
  })

  test('does not unlock for other hashes', () => {
    const november = new Date(EDITION_YEAR, NOVEMBER, 1)
    assert.deepEqual(openLabels(november, '#reset'), [])
  })
})
