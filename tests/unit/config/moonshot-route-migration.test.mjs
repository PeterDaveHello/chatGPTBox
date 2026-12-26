import assert from 'node:assert/strict'
import { test } from 'node:test'
import { defaultApiModeIds, getUserConfig } from '../../../src/config/index.mjs'
import { initSession } from '../../../src/services/init-session.mjs'
import { resolveOpenAICompatibleRequest } from '../../../src/services/apis/provider-registry.mjs'
import { isApiModeSelected } from '../../../src/utils/model-name-convert.mjs'

const proxy = {
  groupName: 'customApiModelKeys',
  itemName: 'customModel',
  isCustom: true,
  customName: 'proxy',
  active: true,
  providerId: 'moonshot',
  customUrl: 'https://proxy.example/v1/chat/completions',
  apiKey: 'proxy-key',
}
const direct = {
  groupName: 'moonshotApiModelKeys',
  itemName: 'moonshot_v1_8k',
  active: true,
  apiKey: 'direct-key',
}
function load(rows, options = {}) {
  globalThis.__TEST_BROWSER_SHIM__.replaceStorage({
    configSchemaVersion: 2,
    knownApiModeDefaultIds: defaultApiModeIds,
    activeApiModes: [],
    customApiModes: rows,
    apiMode: rows[0],
    ...options,
  })
  return getUserConfig()
}

test('a stale Moonshot item cannot claim another provider’s key', async () => {
  const other = {
    ...direct,
    groupName: 'openRouterApiModelKeys',
    providerId: 'openrouter',
    apiKey: 'router-key',
  }
  const config = await load([other, direct])
  assert.equal(config.providerSecrets.moonshot, 'direct-key')
  assert.equal(config.providerSecrets.openrouter, 'router-key')
  assert.equal(config.apiMode.groupName, other.groupName)
})

test('unbound proxy keys never enter new conversations', async () => {
  const config = await load([{ ...proxy, customUrl: '' }, direct])
  for (const apiMode of [config.apiMode, config.customApiModes[0]]) {
    assert.doesNotMatch(JSON.stringify(initSession({ apiMode })), /proxy-key/)
    assert.equal(resolveOpenAICompatibleRequest(config, { apiMode }), null)
  }
})

test('proxy recovery respects pending IDs and the saved conversation URL', async () => {
  const work = {
    ...proxy,
    providerId: 'proxy',
    customName: 'work',
    customUrl: 'https://work.example/v1/chat/completions',
    apiKey: 'work-key',
  }
  const config = await load([proxy, work])
  const row = config.customApiModes[0]
  assert.notEqual(row.providerId, 'proxy')
  assert.equal(config.providerSecrets.proxy, 'work-key')
  assert.equal(config.providerSecrets[row.providerId], 'proxy-key')
  assert.ok(isApiModeSelected(row, { apiMode: proxy }, { sessionCompat: true }))
  assert.equal(
    resolveOpenAICompatibleRequest(config, { apiMode: proxy }).requestUrl,
    proxy.customUrl,
  )
  const old = { ...proxy, customUrl: 'https://other.example/v1/chat/completions' }
  assert.equal(resolveOpenAICompatibleRequest(config, { apiMode: old }), null)
})

test('recovery cannot enable a disabled endpoint or overwrite another account', async () => {
  const a = {
    id: 'a',
    name: 'A',
    baseUrl: 'https://proxy.example',
    chatCompletionsPath: '/v1/chat/completions',
    enabled: false,
  }
  const disabled = await load([proxy], { customOpenAIProviders: [a] })
  assert.equal(disabled.customOpenAIProviders.length, 1)
  assert.equal(resolveOpenAICompatibleRequest(disabled, { apiMode: disabled.apiMode }), null)
  const providers = ['a', 'b'].map((id) => ({
    id,
    name: id,
    chatCompletionsUrl: proxy.customUrl,
    enabled: true,
  }))
  const config = await load([proxy], {
    customOpenAIProviders: providers,
    providerSecrets: { b: proxy.apiKey },
  })
  assert.equal(config.apiMode.providerId, 'b')
  assert.ok(!config.providerSecrets.a)
  assert.equal(config.providerSecrets.b, proxy.apiKey)
})

test('the saved proxy and its selection reuse the same enabled account', async () => {
  const providers = ['a', 'b', 'c'].map((id) => ({
    id,
    name: id,
    chatCompletionsUrl: proxy.customUrl,
    enabled: id !== 'a',
  }))
  for (const apiKey of ['', proxy.apiKey]) {
    const row = { ...proxy, apiKey }
    const config = await load([row], {
      customOpenAIProviders: providers,
      providerSecrets: { a: apiKey, b: apiKey, c: apiKey },
    })
    for (const state of [config, await getUserConfig()]) {
      assert.equal(state.customOpenAIProviders.length, providers.length)
      assert.equal(state.apiMode.providerId, 'b')
      assert.equal(state.customApiModes[0].providerId, 'b')
      assert.equal(resolveOpenAICompatibleRequest(state, { apiMode: state.apiMode }).apiKey, apiKey)
    }
  }
})

test('keyless and distinct proxy accounts stay separate on a shared URL', async () => {
  const rows = ['', 'first', 'second'].map((apiKey, i) => ({
    ...proxy,
    apiKey,
    customName: 'team-' + i,
  }))
  const config = await load(rows, {
    customApiKey: 'unrelated',
    customOpenAIProviders: [
      { id: 'empty', name: 'Empty', enabled: true, chatCompletionsUrl: proxy.customUrl },
    ],
  })
  assert.equal(new Set(config.customApiModes.map((m) => m.providerId)).size, 3)
  for (const state of [config, await getUserConfig()]) {
    for (const [i, apiMode] of state.customApiModes.entries()) {
      const request = resolveOpenAICompatibleRequest(state, { apiMode })
      assert.equal(request.requestUrl, proxy.customUrl)
      assert.equal(request.apiKey, rows[i].apiKey)
      assert.equal(apiMode.apiKey, '')
    }
  }
})

test('group-less legacy Kimi rows retain only direct credentials', async () => {
  for (const [providerId, customUrl, expected] of [
    ['', '', 'direct-key'],
    [' Moonshot ', 'https://api.moonshot.cn/v1/chat/completions/', 'direct-key'],
    ['other', '', ''],
    ['moonshot', proxy.customUrl, ''],
  ]) {
    const row = { ...direct, groupName: undefined, providerId, customUrl }
    const config = await load([row])
    assert.equal(config.providerSecrets.moonshot || '', expected)
    assert.equal(config.apiMode.itemName, 'moonshot_k3')
    assert.equal(config.apiMode.groupName, direct.groupName)
  }
})

test('getUserConfig prefers the active Kimi key when retired presets converge', async () => {
  const legacyMode = (itemName, active, apiKey) => ({
    groupName: 'moonshotApiModelKeys',
    itemName,
    isCustom: false,
    customName: '',
    customUrl: '',
    apiKey,
    providerId: '',
    active,
  })

  for (const { providerSecrets, expectedKey } of [
    { providerSecrets: undefined, expectedKey: 'active-key' },
    { providerSecrets: { moonshot: '' }, expectedKey: 'active-key' },
    { providerSecrets: { moonshot: 123 }, expectedKey: 'active-key' },
    { providerSecrets: { moonshot: 'explicit-key' }, expectedKey: 'explicit-key' },
  ]) {
    globalThis.__TEST_BROWSER_SHIM__.replaceStorage({
      configSchemaVersion: 0,
      ...(providerSecrets ? { providerSecrets } : {}),
      customApiModes: [
        legacyMode('moonshot_v1_8k', false, 'inactive-key'),
        legacyMode('moonshot_kimi_latest', true, 'active-key'),
      ],
    })

    const config = await getUserConfig()
    const kimiModes = config.customApiModes.filter(
      (apiMode) =>
        apiMode.groupName === 'moonshotApiModelKeys' && apiMode.itemName === 'moonshot_k3',
    )

    assert.equal(config.providerSecrets.moonshot, expectedKey)
    assert.ok(kimiModes.some((mode) => mode.active))
    assert.ok(kimiModes.every((mode) => mode.apiKey === ''))
  }
})

test('conflicting Kimi routes never supply a shared Moonshot key', async () => {
  const direct = {
    groupName: 'moonshotApiModelKeys',
    itemName: 'moonshot_k2_5',
    active: true,
    apiKey: 'direct-key',
  }
  for (const route of [
    { providerId: 'team' },
    { customUrl: 'https://team.example/v1/chat/completions' },
  ]) {
    const other = {
      ...direct,
      ...route,
      itemName: 'moonshot_v1_8k',
      apiKey: 'team-key',
      isCustom: true,
      customName: 'team',
    }
    for (const includeDirect of [false, true]) {
      globalThis.__TEST_BROWSER_SHIM__.replaceStorage({
        configSchemaVersion: 2,
        knownApiModeDefaultIds: defaultApiModeIds,
        activeApiModes: [],
        customApiModes: [
          other,
          { ...other, itemName: 'moonshot_v1_32k', apiKey: 'second-key' },
          ...(includeDirect ? [direct] : []),
        ],
        apiMode: other,
      })
      for (let n = 0; n < 2; n++) {
        const config = await getUserConfig()
        assert.equal(config.providerSecrets.moonshot || '', includeDirect ? 'direct-key' : '')
        assert.ok(config.customApiModes.some((mode) => mode.customName === 'team'))
        for (const apiMode of [config.apiMode, config.customApiModes[0]]) {
          assert.equal(apiMode.apiKey, '')
          assert.doesNotMatch(JSON.stringify(initSession({ apiMode })), /team-key|second-key/)
        }
        assert.equal(
          resolveOpenAICompatibleRequest(config, { apiMode: direct }).apiKey,
          includeDirect ? 'direct-key' : '',
        )
      }
    }
  }
})

test('a custom proxy claiming the Moonshot ID keeps its own endpoint and key', async () => {
  const proxy = {
    groupName: 'customApiModelKeys',
    itemName: 'customModel',
    providerId: 'moonshot',
    active: true,
    isCustom: true,
    customName: 'proxy',
    customUrl: 'https://proxy.example/v1/chat/completions',
    apiKey: 'proxy-key',
  }
  const direct = {
    groupName: 'moonshotApiModelKeys',
    itemName: 'moonshot_k2_5',
    isCustom: true,
    customName: 'team',
    active: true,
    apiKey: 'direct-key',
  }
  for (const customApiModes of [[proxy, direct], [direct, proxy], [direct]]) {
    globalThis.__TEST_BROWSER_SHIM__.replaceStorage({
      customModelApiUrl: 'https://default.example/v1/chat/completions',
      customApiModes,
      apiMode: proxy,
    })
    for (let n = 0; n < 2; n++) {
      const config = await getUserConfig()
      const request = resolveOpenAICompatibleRequest(config, { apiMode: config.apiMode })
      assert.equal(request.requestUrl, proxy.customUrl)
      assert.equal(request.apiKey, proxy.apiKey)
      assert.equal(config.apiMode.apiKey, '')
      assert.equal(config.providerSecrets.moonshot, direct.apiKey)
    }
  }
})

test('the official Moonshot endpoint retains the shared key during migration', async () => {
  const mode = {
    groupName: 'moonshotApiModelKeys',
    itemName: 'moonshot_v1_8k',
    providerId: 'moonshot',
    customUrl: 'https://api.moonshot.cn/v1/chat/completions/',
    apiKey: 'direct-key',
    active: true,
  }
  globalThis.__TEST_BROWSER_SHIM__.replaceStorage({ customApiModes: [mode], apiMode: mode })
  const config = await getUserConfig()
  const request = resolveOpenAICompatibleRequest(config, { apiMode: config.apiMode })
  assert.equal(request.apiKey, 'direct-key')
  assert.equal(request.requestUrl, mode.customUrl.slice(0, -1))
  assert.equal(config.apiMode.apiKey, '')
})

test('getUserConfig preserves custom-provider routing for retired Kimi modes', async () => {
  const customUrl = 'https://team-kimi.example/v1/chat/completions'
  const legacyMode = {
    groupName: 'customApiModelKeys',
    itemName: 'moonshot_v1_8k',
    isCustom: true,
    customName: 'team',
    customUrl,
    apiKey: 'team-key',
    providerId: 'team-kimi',
    active: true,
  }
  globalThis.__TEST_BROWSER_SHIM__.replaceStorage({
    configSchemaVersion: 0,
    providerSecrets: { moonshot: 'direct-key' },
    customOpenAIProviders: [
      {
        id: 'team-kimi',
        name: 'Team Kimi',
        baseUrl: '',
        chatCompletionsPath: '/v1/chat/completions',
        completionsPath: '/v1/completions',
        chatCompletionsUrl: customUrl,
        completionsUrl: '',
        enabled: true,
        allowLegacyResponseField: true,
      },
    ],
    customApiModes: [legacyMode],
    apiMode: legacyMode,
  })

  const config = await getUserConfig()
  const migratedMode = config.customApiModes.find((apiMode) => apiMode.customName === 'team')

  assert.equal(migratedMode.itemName, 'customModel')
  assert.equal(migratedMode.providerId, 'team-kimi')
  assert.equal(migratedMode.customUrl, customUrl)
  assert.equal(migratedMode.apiKey, '')
  assert.equal(config.providerSecrets['team-kimi'], 'team-key')
  assert.equal(config.apiMode.itemName, 'customModel')
  assert.equal(config.apiMode.providerId, 'team-kimi')

  const request = resolveOpenAICompatibleRequest(config, { apiMode: config.apiMode })
  assert.equal(request.providerId, 'team-kimi')
  assert.equal(request.requestUrl, customUrl)
  assert.equal(request.apiKey, 'team-key')
  assert.equal(config.providerSecrets.moonshot, 'direct-key')
})
