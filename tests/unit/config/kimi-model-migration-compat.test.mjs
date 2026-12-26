import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  canonicalizeApiMode,
  canonicalizeModelKey,
  canonicalizeModelKeyArray,
  canonicalizeSessionModelFields,
} from '../../../src/config/model-key-migrations.mjs'
const legacyKeys = [
  'moonshot_k2',
  'moonshot_k2_5',
  'moonshot_kimi_latest',
  'moonshot_v1_8k',
  'moonshot_v1_32k',
  'moonshot_v1_128k',
]
const mode = (itemName, overrides = {}) => ({
  groupName: 'moonshotApiModelKeys',
  itemName,
  isCustom: false,
  customName: '',
  customUrl: '',
  apiKey: '',
  providerId: '',
  active: true,
  ...overrides,
})

test('direct Kimi selections and saved conversations migrate to K3', () => {
  assert.deepEqual(canonicalizeModelKeyArray(legacyKeys), ['moonshot_k3'])
  for (const key of legacyKeys) {
    const session = canonicalizeSessionModelFields({ modelName: key, apiMode: mode(key) })
    assert.equal(session.modelName, 'moonshot_k3')
    assert.deepEqual(session.apiMode, mode('moonshot_k3'))
  }
  for (const key of [
    'openRouter_moonshot_kimi_k2_5',
    'aiml_moonshot_kimi_k2_5',
    'moonshotWebFree',
  ]) {
    assert.equal(canonicalizeModelKey(key), key)
  }
})

test('only explicit custom modes retain their Kimi model names', () => {
  const custom = mode('moonshot_k2_5', { isCustom: true, customName: 'team' })
  const result = canonicalizeApiMode(custom)
  assert.equal(result.groupName, custom.groupName)
  assert.equal(result.customName, custom.customName)
  assert.equal(result.isCustom, true)
  for (const key of legacyKeys) {
    assert.deepEqual(
      canonicalizeApiMode(mode(key, { customName: 'a', providerId: 'moonshot' })),
      mode('moonshot_k3'),
    )
  }
})
