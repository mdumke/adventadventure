import { after, before, beforeEach, describe, test } from 'node:test'
import assert from 'node:assert/strict'

import { assetLoader, STAGE_PACKAGE_THUMBNAILS } from '../src/asset-loader.js'

// Node has no Image: this one records each requested src and loads at once
let requested = []

class FakeImage {
  set src (value) {
    requested.push(value)
    queueMicrotask(() => this.onload())
  }
}

describe('preloadPackageThumbnails', () => {
  let reports = []

  before(() => {
    globalThis.Image = FakeImage
  })

  after(() => {
    delete globalThis.Image
  })

  beforeEach(() => {
    requested = []
    reports = []
    assetLoader.progressCallbacks = []
    assetLoader.registerProgressCallback('test', (...args) => reports.push(args))
  })

  test('reports done when there are no thumbnails to load', async () => {
    assetLoader._assetMapping = { doors: [], packages: {} }

    await assetLoader.preloadPackageThumbnails()

    assert.deepEqual(requested, [])
    assert.deepEqual(reports.at(-1), [STAGE_PACKAGE_THUMBNAILS, 100, true])
  })

  test('loads only the thumbnails of doors with a package', async () => {
    assetLoader._assetMapping = {
      doors: [
        { id: 'door-01', packageId: 'first' },
        { id: 'door-02' },
        { id: 'door-03', packageId: 'third' }
      ],
      packages: {
        first: { thumbnail: 'packages/first.webp' },
        third: { thumbnail: 'packages/third.webp' }
      }
    }

    await assetLoader.preloadPackageThumbnails()

    assert.deepEqual(requested, [
      'images/packages/first.webp',
      'images/packages/third.webp'
    ])
    assert.deepEqual(reports.at(-1), [STAGE_PACKAGE_THUMBNAILS, 100, true])
  })
})
