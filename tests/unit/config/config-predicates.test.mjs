import assert from 'node:assert/strict'
import { afterEach, beforeEach, describe, test } from 'node:test'
import {
  getNavigatorLanguage,
  getPreferredLanguageKey,
  Models,
  ModelGroups,
  defaultApiModeIds,
  chatgptApiModelKeys,
  gptApiModelKeys,
  claudeApiModelKeys,
  mistralApiModelKeys,
  openRouterApiModelKeys,
  nvidiaNimApiModelKeys,
  aimlApiModelKeys,
  xaiApiModelKeys,
  isUsingAimlApiModel,
  isUsingAzureOpenAiApiModel,
  isUsingBingWebModel,
  isUsingChatGLMApiModel,
  isUsingChatgptWebModel,
  isUsingChatgptApiModel,
  isUsingClaudeApiModel,
  isUsingCustomModel,
  isUsingDeepSeekApiModel,
  isUsingNvidiaNimApiModel,
  isUsingGeminiWebModel,
  isUsingGithubThirdPartyApiModel,
  isUsingMoonshotApiModel,
  isUsingMistralApiModel,
  isUsingMoonshotWebModel,
  isUsingMultiModeModel,
  isUsingOllamaApiModel,
  isUsingOpenAiApiModel,
  isUsingGptCompletionApiModel,
  isUsingOpenRouterApiModel,
  isUsingXaiApiModel,
} from '../../../src/config/index.mjs'
import {
  LEGACY_MODEL_KEY_MIGRATIONS,
  canonicalizeModelKey,
  canonicalizeApiModes,
  canonicalizeSessionModelFields,
} from '../../../src/config/model-key-migrations.mjs'

const representativeChatgptApiModelNames = [
  'chatgptApi4oMini',
  'chatgptApi5_1',
  'chatgptApi5_2',
  'chatgptApi5_4',
  'chatgptApi5_4Mini',
  'chatgptApi5_4Nano',
  'chatgptApi5_5',
  'chatgptApi5_6',
  'chatgptApi5_6Sol',
  'chatgptApi5_6Terra',
  'chatgptApi5_6Luna',
  'chatgptApi6Sol',
  'chatgptApi6Luna',
  'chatgptApi6_1Sol',
  'chatgptApi6_1Terra',
  'chatgptApi6_2Astra',
  'chatgptApi6_2Sol',
  'chatgptApi6_3Astra',
]
const representativeGptCompletionApiModelNames = ['gptApiModelKeys-local-instruct']
const representativeClaudeApiModelNames = [
  'claudeOpus48Api',
  'claudeSonnet46Api',
  'claudeHaiku55Api',
]
const representativeOpenRouterApiModelNames = [
  'openRouter_anthropic_claude_sonnet4_6',
  'openRouter_openai_gpt_5_5',
]
const representativeAimlApiModelNames = ['aiml_claude_sonnet_4_6_20260218', 'aiml_openai_gpt_5_5']

const originalNavigatorDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'navigator')

const restoreNavigator = () => {
  if (originalNavigatorDescriptor) {
    Object.defineProperty(globalThis, 'navigator', originalNavigatorDescriptor)
  } else {
    delete globalThis.navigator
  }
}

const setNavigatorLanguage = (language) => {
  Object.defineProperty(globalThis, 'navigator', {
    value: { language },
    configurable: true,
  })
}

afterEach(() => {
  restoreNavigator()
})

test('GPT-6 defaults use GPT-6.1 Sol, Terra, and GPT-6 Luna', () => {
  assert.equal(defaultApiModeIds.includes('chatgptApi6_1Sol'), true)
  assert.equal(defaultApiModeIds.includes('chatgptApi6_1Terra'), true)
  assert.equal(defaultApiModeIds.includes('chatgptApi6Luna'), true)
  assert.equal(defaultApiModeIds.includes('chatgptApi6Sol'), false)
  assert.equal(defaultApiModeIds.includes('chatgptApi5_6Sol'), false)
  assert.equal(defaultApiModeIds.includes('chatgptApi5_6Luna'), false)
})

test('Claude defaults use Haiku 5.5 and keep Haiku 4.5 selectable', () => {
  assert.equal(defaultApiModeIds.includes('claudeHaiku55Api'), true)
  assert.equal(defaultApiModeIds.includes('claudeHaiku45Api'), false)
  assert.ok(claudeApiModelKeys.includes('claudeHaiku45Api'))
})

test('AI/ML defaults expose one current AI/ML preset', () => {
  const aimlDefaults = defaultApiModeIds.filter((modelName) => aimlApiModelKeys.includes(modelName))
  assert.deepEqual(aimlDefaults, ['aiml_openai_gpt_6_1_sol'])
  assert.equal(isUsingAimlApiModel({ modelName: aimlDefaults[0] }), true)
  assert.equal(Models[aimlDefaults[0]].value, 'openai/gpt-6.1-sol')
})

test('getNavigatorLanguage returns zh-Hant for zh-TW style locales', () => {
  setNavigatorLanguage('zh-TW')
  assert.equal(getNavigatorLanguage(), 'zh-Hant')
})

test('legacy model key migration targets remain valid model presets', () => {
  for (const [legacyModelKey, targetModelKey] of Object.entries(LEGACY_MODEL_KEY_MIGRATIONS)) {
    assert.equal(Object.hasOwn(Models, legacyModelKey), false, legacyModelKey)
    assert.equal(
      Object.values(ModelGroups).some((group) => group.value.includes(legacyModelKey)),
      false,
      legacyModelKey,
    )
    assert.ok(targetModelKey in Models, `${legacyModelKey} target ${targetModelKey} must exist`)
    assert.equal(canonicalizeModelKey(legacyModelKey), targetModelKey)
  }
})

test('retired built-ins migrate to live presets in the expected group', () => {
  const cases = [
    ['chatgptPlus4Mobile', 'chatgptWebModelKeys', 'auto'],
    ['chatgptFree4oMini', 'chatgptWebModelKeys', 'auto'],
    ['gptApiInstruct', 'chatgptApiModelKeys', 'gpt-5.6-terra'],
    ['chatgptApi5_3Latest', 'chatgptApiModelKeys', 'chat-latest'],
    ['chatgptApi5', 'chatgptApiModelKeys', 'gpt-5.6-sol'],
    ['chatgptApi4_1_nano', 'chatgptApiModelKeys', 'gpt-5.6-luna'],
    ['claudeOpus41Api', 'claudeApiModelKeys', 'claude-opus-4-8'],
    ['claudeSonnet45Api', 'claudeApiModelKeys', 'claude-sonnet-4-6'],
    ['deepseek_chat', 'deepSeekApiModelKeys', 'deepseek-v4-flash'],
    ['deepseek_reasoner', 'deepSeekApiModelKeys', 'deepseek-v4-flash'],
  ]
  for (const [modelName, groupName, value] of cases) {
    const session = canonicalizeSessionModelFields({ modelName, apiMode: { itemName: modelName } })
    assert.equal(session.apiMode.groupName, groupName)
    assert.equal(session.apiMode.itemName, session.modelName)
    assert.ok(ModelGroups[groupName].value.includes(session.modelName))
    assert.equal(Models[session.modelName].value, value)
    assert.equal(canonicalizeSessionModelFields(session), session)
  }
})

test('converging presets keep active state and separate distinct names or credentials', () => {
  const groupName = 'chatgptApiModelKeys'
  const current = { groupName, itemName: 'chatgptApiChatLatest', active: false }
  const legacy = { groupName, itemName: 'chatgptApi5_1Latest', active: true }
  const custom = { ...legacy, isCustom: true, customName: 'proxy-model' }
  const rows = canonicalizeApiModes([current, legacy, { ...legacy, apiKey: 'separate' }, custom])
  assert.deepEqual(rows, [
    { ...current, active: true },
    { ...current, active: true, apiKey: 'separate' },
    { ...custom, itemName: 'custom' },
  ])
  assert.deepEqual(canonicalizeApiModes(rows), rows)
  const duplicate = { ...custom, itemName: 'chatgptApi5_2Latest' }
  const other = { ...duplicate, customName: 'other' }
  assert.deepEqual(canonicalizeApiModes([custom, duplicate, other, custom]), [
    rows[2],
    { ...other, itemName: 'custom' },
    rows[2],
  ])
})

test('merged custom rows retain every historical provider ID without mutating inputs', () => {
  const row = {
    itemName: 'customModel',
    groupName: 'customApiModelKeys',
    providerId: 'team',
    isCustom: true,
    customName: 'chat',
    legacyProviderIds: ['first'],
  }
  const old = { ...row, itemName: 'chatgptApi5', legacyProviderIds: ['first', 'old-team'] }
  const rows = canonicalizeApiModes([row, old])
  assert.deepEqual(rows, [{ ...row, legacyProviderIds: ['first', 'old-team'] }])
  assert.deepEqual(row.legacyProviderIds, ['first'])
  assert.deepEqual(canonicalizeApiModes(rows), rows)
})

test('custom session labels survive preset migration with or without a stored mode', () => {
  for (const apiMode of [
    null,
    { itemName: 'gptApiInstruct', isCustom: true, customName: 'local-v2' },
  ]) {
    const session = canonicalizeSessionModelFields({
      modelName: 'gptApiInstruct-local-v2',
      apiMode,
      aiName: 'Local',
    })
    assert.equal(session.modelName, 'gptApiModelKeys-local-v2')
    assert.equal(session.aiName, 'Local')
  }
  assert.equal(
    canonicalizeSessionModelFields({ modelName: 'gptApiInstruct', aiName: 'Instruct' }).aiName,
    '',
  )
})

test('a legacy group-as-item row and a renamed custom row share one picker entry', () => {
  const groupName = 'chatgptApiModelKeys'
  const group = {
    groupName,
    itemName: groupName,
    isCustom: true,
    customName: 'local-v2',
    active: true,
  }
  const old = { ...group, itemName: 'chatgptApi5' }
  const expected = [{ ...group, itemName: 'custom' }]
  assert.deepEqual(canonicalizeApiModes([group, old]), expected)
  assert.deepEqual(canonicalizeApiModes([old, group]), expected)
  const legacy = { ...group, groupName: 'aimlApiModelKeys', itemName: 'aimlApiModelKeys' }
  const session = canonicalizeSessionModelFields({ apiMode: legacy })
  assert.deepEqual(session.apiMode, { ...legacy, groupName: 'aimlModelKeys', itemName: 'custom' })
  assert.equal(canonicalizeSessionModelFields(session), session)
})

test('migrated model-only sessions drop the old display name', () => {
  const session = canonicalizeSessionModelFields({
    modelName: 'chatgptApi5',
    apiMode: null,
    aiName: 'OpenAI (GPT-5)',
  })
  assert.equal(session.aiName, '')
  const withMode = canonicalizeSessionModelFields({
    modelName: 'chatgptApi5',
    apiMode: { groupName: 'chatgptApiModelKeys', itemName: 'chatgptApi5' },
    aiName: 'OpenAI (GPT-5)',
  })
  assert.equal(withMode.aiName, '')
  const migratedModeOnly = canonicalizeSessionModelFields({
    apiMode: { groupName: 'chatgptApiModelKeys', itemName: 'chatgptApi5' },
    aiName: 'OpenAI (GPT-5)',
  })
  assert.equal(migratedModeOnly.aiName, '')
  const live = canonicalizeSessionModelFields({
    modelName: 'chatgptApi5',
    apiMode: withMode.apiMode,
    aiName: 'OpenAI (GPT-5.6 Sol)',
  })
  assert.equal(live.aiName, 'OpenAI (GPT-5.6 Sol)')
  assert.equal(session.modelName, 'chatgptApi5_6Sol')
})

test('a custom completions model keeps its endpoint and hyphenated name', () => {
  const apiMode = {
    groupName: 'gptApiModelKeys',
    itemName: 'gptApiInstruct',
    isCustom: true,
    customName: 'local-instruct-v2',
    active: false,
  }
  const session = canonicalizeSessionModelFields({
    modelName: 'gptApiInstruct-local-instruct-v2',
    apiMode,
  })
  assert.equal(session.modelName, 'gptApiModelKeys-local-instruct-v2')
  assert.deepEqual(session.apiMode, { ...apiMode, itemName: 'custom' })
  assert.equal(isUsingGptCompletionApiModel(session), true)
  assert.equal(canonicalizeSessionModelFields(session), session)
})

test('canonicalized legacy model keys still match their provider predicates', () => {
  const cases = [
    ['chatgptFree4o', isUsingChatgptWebModel],
    ['gptApiDavinci', isUsingChatgptApiModel],
    ['chatgptApi35', isUsingChatgptApiModel],
    ['chatgptApi4_128k_preview', isUsingChatgptApiModel],
    ['claude2Api', isUsingClaudeApiModel],
    ['claude3OpusApi', isUsingClaudeApiModel],
    ['chatglmTurbo', isUsingChatGLMApiModel],
    ['moonshot_k2', isUsingMoonshotApiModel],
    ['openRouter_deepseek_deepseek_chat_v3_0324_free', isUsingOpenRouterApiModel],
    ['aiml_openai_o3_2025_04_16', isUsingAimlApiModel],
  ]

  for (const [legacyModelKey, predicate] of cases) {
    const canonicalModelKey = canonicalizeModelKey(legacyModelKey)
    assert.equal(predicate({ modelName: canonicalModelKey }), true, legacyModelKey)
  }
})

test('getNavigatorLanguage resolves supported regional locales', () => {
  setNavigatorLanguage('en-US')
  assert.equal(getNavigatorLanguage(), 'en')
})

test('getNavigatorLanguage normalizes mixed-case zh-TW locale to zh-Hant', () => {
  setNavigatorLanguage('ZH-TW')
  assert.equal(getNavigatorLanguage(), 'zh-Hant')
})

test('getNavigatorLanguage keeps canonical zh-Hant locale', () => {
  setNavigatorLanguage('zh-Hant')
  assert.equal(getNavigatorLanguage(), 'zh-Hant')
})

test('isUsingChatgptApiModel matches representative chatgpt API keys', () => {
  for (const modelName of representativeChatgptApiModelNames) {
    assert.equal(isUsingChatgptApiModel({ modelName }), true)
  }
  assert.equal(isUsingChatgptApiModel({ modelName: 'customModel' }), false)
})

test('isUsingChatgptApiModel accepts exported chatgpt API model keys', () => {
  for (const modelName of chatgptApiModelKeys) {
    assert.equal(isUsingChatgptApiModel({ modelName }), true)
  }
})

test('isUsingOpenAiApiModel matches representative chat and completion API keys', () => {
  for (const modelName of representativeChatgptApiModelNames) {
    assert.equal(isUsingOpenAiApiModel({ modelName }), true)
  }
  for (const modelName of representativeGptCompletionApiModelNames) {
    assert.equal(isUsingOpenAiApiModel({ modelName }), true)
  }
  assert.equal(isUsingOpenAiApiModel({ modelName: 'customModel' }), false)
})

test('isUsingOpenAiApiModel accepts exported chat and completion API model groups', () => {
  for (const modelName of chatgptApiModelKeys) {
    assert.equal(isUsingOpenAiApiModel({ modelName }), true)
  }
  for (const modelName of gptApiModelKeys) {
    assert.equal(isUsingOpenAiApiModel({ modelName }), true)
  }
})

test('isUsingGptCompletionApiModel matches representative completion API keys', () => {
  for (const modelName of representativeGptCompletionApiModelNames) {
    assert.equal(isUsingGptCompletionApiModel({ modelName }), true)
  }
  assert.equal(isUsingGptCompletionApiModel({ modelName: 'chatgptApi4oMini' }), false)
})

test('GPT completion supports custom models without advertising retired presets', () => {
  assert.deepEqual(gptApiModelKeys, [])
  assert.equal(
    isUsingGptCompletionApiModel({
      apiMode: {
        groupName: 'gptApiModelKeys',
        itemName: 'custom',
        isCustom: true,
        customName: 'local-instruct',
      },
    }),
    true,
  )
})

test('isUsingCustomModel works with modelName and apiMode forms', () => {
  assert.equal(isUsingCustomModel({ modelName: 'customModel' }), true)

  const apiMode = {
    groupName: 'customApiModelKeys',
    itemName: 'customModel',
    isCustom: true,
    customName: 'my-custom-model',
    customUrl: '',
    apiKey: '',
    active: true,
  }
  assert.equal(isUsingCustomModel({ apiMode }), true)
})

test('isUsingMultiModeModel currently follows Bing web group behavior', () => {
  assert.equal(isUsingBingWebModel({ modelName: 'bingFree4' }), true)
  assert.equal(isUsingMultiModeModel({ modelName: 'bingFree4' }), true)
  assert.equal(isUsingBingWebModel({ modelName: 'chatgptFree35' }), false)
  assert.equal(isUsingMultiModeModel({ modelName: 'chatgptFree35' }), false)
})

// ── isUsing* predicate wrappers for remaining providers ──────────────

test('isUsingMoonshotWebModel detects moonshot web models', () => {
  assert.equal(isUsingMoonshotWebModel({ modelName: 'moonshotWebFree' }), true)
  assert.equal(isUsingMoonshotWebModel({ modelName: 'moonshotWebFreeK15' }), true)
  assert.equal(isUsingMoonshotWebModel({ modelName: 'chatgptFree35' }), false)
})

test('isUsingGeminiWebModel detects bard/gemini web models', () => {
  assert.equal(isUsingGeminiWebModel({ modelName: 'bardWebFree' }), true)
  assert.equal(isUsingGeminiWebModel({ modelName: 'chatgptFree35' }), false)
})

test('isUsingClaudeApiModel matches representative Claude API keys', () => {
  for (const modelName of representativeClaudeApiModelNames) {
    assert.equal(isUsingClaudeApiModel({ modelName }), true)
  }
  assert.equal(isUsingClaudeApiModel({ modelName: 'claude2WebFree' }), false)
})

test('isUsingClaudeApiModel accepts exported Claude API model keys', () => {
  for (const modelName of claudeApiModelKeys) {
    assert.equal(isUsingClaudeApiModel({ modelName }), true)
  }
})

test('isUsingMoonshotApiModel detects moonshot API models', () => {
  assert.equal(isUsingMoonshotApiModel({ modelName: 'moonshot_v1_8k' }), true)
  assert.equal(isUsingMoonshotApiModel({ modelName: 'moonshot_k2_5' }), true)
  assert.equal(isUsingMoonshotApiModel({ modelName: 'moonshotWebFree' }), false)
})

test('isUsingMistralApiModel accepts exported Mistral API model keys', () => {
  for (const modelName of mistralApiModelKeys) {
    assert.equal(isUsingMistralApiModel({ modelName }), true)
  }
  assert.equal(isUsingMistralApiModel({ modelName: 'chatgptApi4oMini' }), false)
})

test('isUsingDeepSeekApiModel detects DeepSeek models', () => {
  assert.equal(isUsingDeepSeekApiModel({ modelName: 'deepseek_v4_flash' }), true)
  assert.equal(isUsingDeepSeekApiModel({ modelName: 'deepseek_v4_pro' }), true)
  assert.equal(isUsingDeepSeekApiModel({ modelName: 'chatgptApi4oMini' }), false)
})

test('isUsingNvidiaNimApiModel accepts exported NVIDIA NIM API model keys', () => {
  for (const modelName of nvidiaNimApiModelKeys) {
    assert.equal(isUsingNvidiaNimApiModel({ modelName }), true)
  }
  assert.equal(isUsingNvidiaNimApiModel({ modelName: 'chatgptApi4oMini' }), false)
})

test('isUsingOpenRouterApiModel matches representative OpenRouter API keys', () => {
  for (const modelName of representativeOpenRouterApiModelNames) {
    assert.equal(isUsingOpenRouterApiModel({ modelName }), true)
  }
  assert.equal(isUsingOpenRouterApiModel({ modelName: 'chatgptApi4oMini' }), false)
})

test('isUsingOpenRouterApiModel accepts exported OpenRouter API model keys', () => {
  for (const modelName of openRouterApiModelKeys) {
    assert.equal(isUsingOpenRouterApiModel({ modelName }), true)
  }
})

test('isUsingXaiApiModel accepts exported xAI API model keys', () => {
  for (const modelName of xaiApiModelKeys) {
    assert.equal(isUsingXaiApiModel({ modelName }), true)
  }
  assert.equal(isUsingXaiApiModel({ modelName: 'chatgptApi4oMini' }), false)
})

test('isUsingAimlApiModel matches representative AI/ML API keys', () => {
  for (const modelName of representativeAimlApiModelNames) {
    assert.equal(isUsingAimlApiModel({ modelName }), true)
  }
  assert.equal(isUsingAimlApiModel({ modelName: 'chatgptApi4oMini' }), false)
})

test('isUsingAimlApiModel accepts exported AI/ML model keys', () => {
  for (const modelName of aimlApiModelKeys) {
    assert.equal(isUsingAimlApiModel({ modelName }), true)
  }
})

test('aimlApiModelKeys does not expose duplicate picker entries', () => {
  const signatures = aimlApiModelKeys.map((modelName) => {
    const model = Models[modelName]
    return model.value + '\n' + model.desc
  })

  assert.equal(new Set(signatures).size, signatures.length)
})

test('isUsingChatGLMApiModel detects ChatGLM models', () => {
  assert.equal(isUsingChatGLMApiModel({ modelName: 'chatglm52' }), true)
  assert.equal(isUsingChatGLMApiModel({ modelName: 'chatglm47' }), true)
  assert.equal(isUsingChatGLMApiModel({ modelName: 'chatgptApi4oMini' }), false)
})

test('isUsingOllamaApiModel detects Ollama models', () => {
  assert.equal(isUsingOllamaApiModel({ modelName: 'ollamaModel' }), true)
  assert.equal(isUsingOllamaApiModel({ modelName: 'customModel' }), false)
})

test('isUsingAzureOpenAiApiModel detects Azure OpenAI models', () => {
  assert.equal(isUsingAzureOpenAiApiModel({ modelName: 'azureOpenAi' }), true)
  assert.equal(isUsingAzureOpenAiApiModel({ modelName: 'chatgptApi4oMini' }), false)
})

test('isUsingGithubThirdPartyApiModel detects waylaidwanderer models', () => {
  assert.equal(isUsingGithubThirdPartyApiModel({ modelName: 'waylaidwandererApi' }), true)
  assert.equal(isUsingGithubThirdPartyApiModel({ modelName: 'chatgptApi4oMini' }), false)
})

// ── getPreferredLanguageKey ──────────────────────────────────────────

describe('getPreferredLanguageKey', () => {
  beforeEach(() => {
    setNavigatorLanguage('en-US')
    globalThis.__TEST_BROWSER_SHIM__.clearStorage()
  })

  test('returns stored preferredLanguage', async () => {
    globalThis.__TEST_BROWSER_SHIM__.setStorage({ preferredLanguage: 'fr' })
    const key = await getPreferredLanguageKey()
    assert.equal(key, 'fr')
  })

  test('falls back to userLanguage when preference is auto', async () => {
    globalThis.__TEST_BROWSER_SHIM__.setStorage({ preferredLanguage: 'auto' })
    const key = await getPreferredLanguageKey()
    assert.equal(key, 'en')
  })

  test('uses the browser language when storage is empty', async () => {
    const key = await getPreferredLanguageKey()
    assert.equal(key, 'en')
  })
})

test('stale preset names cannot reroute custom providers to a built-in endpoint', () => {
  const mode = {
    groupName: 'customApiModelKeys',
    itemName: 'claudeOpus41Api',
    isCustom: true,
    customName: 'tenant-model',
    customUrl: 'https://proxy.example/v1/chat/completions',
    providerId: 'team',
  }
  const session = canonicalizeSessionModelFields({ apiMode: mode })
  assert.deepEqual(session.apiMode, { ...mode, itemName: 'customModel' })
  assert.equal(isUsingCustomModel(session), true)
  assert.equal(canonicalizeSessionModelFields(session), session)
})

test('stale preset keys never change an Ollama or Azure route', () => {
  for (const [groupName, itemName, check] of [
    ['ollamaApiModelKeys', 'ollamaModel', isUsingOllamaApiModel],
    ['azureOpenAiApiModelKeys', 'azureOpenAi', isUsingAzureOpenAiApiModel],
  ]) {
    const apiMode = {
      groupName,
      itemName: 'chatgptApi5',
      isCustom: true,
      customName: 'my-local-model',
    }
    const session = canonicalizeSessionModelFields({
      apiMode,
      modelName: groupName + '-my-local-model',
      aiName: 'Local',
    })
    assert.deepEqual(session.apiMode, { ...apiMode, itemName })
    assert.equal(session.aiName, 'Local')
    assert.equal(check(session), true)
    assert.equal(canonicalizeSessionModelFields(session), session)
  }
})
