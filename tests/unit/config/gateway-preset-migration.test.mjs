import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ModelGroups, Models } from '../../../src/config/index.mjs'
import { canonicalizeSessionModelFields } from '../../../src/config/model-key-migrations.mjs'

test('retired gateway selections resolve to available models on the same service', () => {
  const cases = [
    ['openRouter_google_gemini_2_5_pro', 'openRouterApiModelKeys', 'google/gemini-3.1-pro-preview'],
    ['openRouter_google_gemini_2_5_flash', 'openRouterApiModelKeys', 'google/gemini-3.5-flash'],
    ['openRouter_openai_o3', 'openRouterApiModelKeys', 'openai/gpt-5.5'],
    ['openRouter_zai_glm_5_turbo', 'openRouterApiModelKeys', 'z-ai/glm-5.2'],
    ['aiml_openai_gpt_5', 'aimlModelKeys', 'openai/gpt-5-5'],
    ...[
      'nemotron_3_super',
      'deepseek_v4_flash',
      'deepseek_v4_pro',
      'glm_5_2',
      'inkling',
      'minimax_m3',
    ].map((name) => [
      'nvidiaNim_' + name,
      'nvidiaNimApiModelKeys',
      'nvidia/nemotron-3-ultra-550b-a55b',
    ]),
  ]
  for (const [modelName, groupName, value] of cases) {
    const migrated = canonicalizeSessionModelFields({ modelName, apiMode: { itemName: modelName } })
    assert.equal(Models[modelName], undefined)
    assert.equal(migrated.apiMode.groupName, groupName)
    assert.equal(migrated.apiMode.itemName, migrated.modelName)
    assert.ok(ModelGroups[groupName].value.includes(migrated.modelName))
    assert.equal(Models[migrated.modelName].value, value)
  }
})
