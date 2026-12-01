import assert from 'node:assert/strict'
import test from 'node:test'
import {
  FAVORITES_STORAGE_KEY,
  parseFavoriteIds,
  readFavoriteIds,
  saveFavoriteIds,
} from './favorites.js'

test('loads only unique favorite IDs that still exist in the catalog', () => {
  assert.deepEqual(
    parseFavoriteIds('["duna","duna","removed"]', ['duna', 'interestelar']),
    ['duna'],
  )
})

test('rejects invalid stored favorite data', () => {
  assert.throws(() => parseFavoriteIds('{bad json', ['duna']), SyntaxError)
  assert.throws(() => parseFavoriteIds('{"id":"duna"}', ['duna']), /formato inválido/)
})

test('reads and saves favorites through browser-style storage', () => {
  const values = new Map()
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  }

  assert.deepEqual(readFavoriteIds(storage, ['duna']), [])
  saveFavoriteIds(storage, ['duna'])
  assert.equal(values.get(FAVORITES_STORAGE_KEY), '["duna"]')
  assert.deepEqual(readFavoriteIds(storage, ['duna']), ['duna'])
})
