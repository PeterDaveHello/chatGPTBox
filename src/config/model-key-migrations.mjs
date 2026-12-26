export const LEGACY_MODEL_KEY_MIGRATIONS = {
  chatgptFree4oMini: 'chatgptFree35',
  chatgptPlus4: 'chatgptFree35',
  chatgptPlus4Browsing: 'chatgptFree35',
  chatgptPlus4Mobile: 'chatgptFree35',
  chatgptFree35Mobile: 'chatgptFree35',
  chatgptFree4o: 'chatgptFree35',

  gptApiDavinci: 'chatgptApi5_6Terra',
  gptApiInstruct: 'chatgptApi5_6Terra',

  chatgptApi5Latest: 'chatgptApiChatLatest',
  chatgptApi5_1Latest: 'chatgptApiChatLatest',
  chatgptApi5_2Latest: 'chatgptApiChatLatest',
  chatgptApi5_3Latest: 'chatgptApiChatLatest',
  chatgptApi5: 'chatgptApi5_6Sol',
  chatgptApi4_1_nano: 'chatgptApi5_6Luna',
  chatgptApi35: 'chatgptApi4oMini',
  chatgptApi35_16k: 'chatgptApi4oMini',
  chatgptApi35_1106: 'chatgptApi4oMini',
  chatgptApi35_0125: 'chatgptApi4oMini',
  chatgptApi4oLatest: 'chatgptApiChatLatest',
  chatgptApi4_8k: 'chatgptApi4_1',
  chatgptApi4_8k_0613: 'chatgptApi4_1',
  chatgptApi4_32k: 'chatgptApi4o_128k',
  chatgptApi4_32k_0613: 'chatgptApi4o_128k',
  chatgptApi4_128k: 'chatgptApi4o_128k',
  chatgptApi4_128k_preview: 'chatgptApi4o_128k',
  chatgptApi4_128k_1106_preview: 'chatgptApi4o_128k',
  chatgptApi4_128k_0125_preview: 'chatgptApi4o_128k',

  claudeOpus41Api: 'claudeOpus48Api',
  claudeSonnet45Api: 'claudeSonnet46Api',
  claude12Api: 'claudeHaiku45Api',
  claude2Api: 'claudeSonnet46Api',
  claude21Api: 'claudeSonnet46Api',
  claude3HaikuApi: 'claudeHaiku45Api',
  claude35HaikuApi: 'claudeHaiku45Api',
  claude3SonnetApi: 'claudeSonnet46Api',
  claude35SonnetApi: 'claudeSonnet46Api',
  claude37SonnetApi: 'claudeSonnet46Api',
  claudeSonnet4Api: 'claudeSonnet46Api',
  claude3OpusApi: 'claudeOpus48Api',
  claudeOpus4Api: 'claudeOpus48Api',

  deepseek_chat: 'deepseek_v4_flash',
  deepseek_reasoner: 'deepseek_v4_flash',
  chatglmTurbo: 'chatglm45Air',
  chatglm4: 'chatglm4Long',
  chatglmEmohaa: 'chatglm5',
  chatglmCharGLM3: 'chatglm5',

  moonshot_k2: 'moonshot_k2_5',

  openRouter_anthropic_claude_sonnet4: 'openRouter_anthropic_claude_sonnet4_6',
  openRouter_anthropic_claude_3_7_sonnet: 'openRouter_anthropic_claude_sonnet4_6',
  openRouter_deepseek_deepseek_chat_v3_0324_free: 'openRouter_deepseek_v4_flash',

  aiml_anthropic_claude_opus_4: 'aiml_claude_opus_4_8',
  aiml_anthropic_claude_sonnet_4: 'aiml_claude_sonnet_4_6_20260218',
  aiml_claude_3_7_sonnet_20250219: 'aiml_claude_sonnet_4_6_20260218',
  aiml_google_gemini_2_5_pro_preview_05_06: 'aiml_google_gemini_2_5_pro',
  aiml_google_gemini_2_5_flash_preview: 'aiml_google_gemini_2_5_flash',
  aiml_openai_o3_2025_04_16: 'aiml_openai_gpt_5_5',
  aiml_openai_gpt_4_1_2025_04_14: 'aiml_openai_gpt_5_1',
  aiml_deepseek_deepseek_chat: 'aiml_deepseek_v4_flash',
  aiml_moonshot_kimi_k2_preview: 'aiml_moonshot_kimi_k2_5',
}

const MODEL_KEY_GROUP_OVERRIDES = {
  chatgptFree35: 'chatgptWebModelKeys',

  chatgptApi5_6Terra: 'chatgptApiModelKeys',
  chatgptApi5_6Sol: 'chatgptApiModelKeys',
  chatgptApi5_6Luna: 'chatgptApiModelKeys',
  deepseek_v4_flash: 'deepSeekApiModelKeys',

  chatgptApi4oMini: 'chatgptApiModelKeys',
  chatgptApiChatLatest: 'chatgptApiModelKeys',
  chatgptApi4_1: 'chatgptApiModelKeys',
  chatgptApi4o_128k: 'chatgptApiModelKeys',

  claudeHaiku45Api: 'claudeApiModelKeys',
  claudeSonnet46Api: 'claudeApiModelKeys',
  claudeOpus48Api: 'claudeApiModelKeys',

  chatglm45Air: 'chatglmApiModelKeys',
  chatglm4Long: 'chatglmApiModelKeys',
  chatglm5: 'chatglmApiModelKeys',

  moonshot_k2_5: 'moonshotApiModelKeys',

  openRouter_anthropic_claude_sonnet4_6: 'openRouterApiModelKeys',
  openRouter_deepseek_v4_flash: 'openRouterApiModelKeys',

  aiml_claude_opus_4_8: 'aimlModelKeys',
  aiml_claude_sonnet_4_6_20260218: 'aimlModelKeys',
  aiml_google_gemini_2_5_pro: 'aimlModelKeys',
  aiml_google_gemini_2_5_flash: 'aimlModelKeys',
  aiml_openai_gpt_5_5: 'aimlModelKeys',
  aiml_openai_gpt_5_1: 'aimlModelKeys',
  aiml_deepseek_v4_flash: 'aimlModelKeys',
  aiml_moonshot_kimi_k2_5: 'aimlModelKeys',
}

function normalizeLegacyGroupName(groupName) {
  return groupName === 'aimlApiModelKeys' ? 'aimlModelKeys' : groupName
}

function isLegacyCompletionPreset(preset) {
  return preset === 'gptApiInstruct' || preset === 'gptApiDavinci'
}

export function canonicalizeModelKey(modelKey) {
  if (typeof modelKey !== 'string') return modelKey
  const [preset] = modelKey.split('-', 1)
  if (!Object.hasOwn(LEGACY_MODEL_KEY_MIGRATIONS, preset)) return modelKey
  const replacement = LEGACY_MODEL_KEY_MIGRATIONS[preset]
  if (preset === modelKey) return replacement

  // A suffix is a user-supplied wire ID. Keep its endpoint and full spelling.
  const group = isLegacyCompletionPreset(preset)
    ? 'gptApiModelKeys'
    : MODEL_KEY_GROUP_OVERRIDES[replacement]
  return group ? group + modelKey.slice(preset.length) : modelKey
}

export function getCanonicalModelKeyGroupName(modelKey, fallbackGroupName = '') {
  const canonicalModelKey = canonicalizeModelKey(modelKey)
  return MODEL_KEY_GROUP_OVERRIDES[canonicalModelKey] || normalizeLegacyGroupName(fallbackGroupName)
}

const customGroupPresets = {
  customApiModelKeys: 'customModel',
  ollamaApiModelKeys: 'ollamaModel',
  azureOpenAiApiModelKeys: 'azureOpenAi',
}

export function canonicalizeApiMode(apiMode) {
  if (!apiMode || typeof apiMode !== 'object') return apiMode

  // Custom-provider requests take their wire ID and endpoint from the row.
  // A stale preset key must never move them onto a built-in provider.
  if (Object.hasOwn(customGroupPresets, apiMode.groupName)) {
    return Object.hasOwn(LEGACY_MODEL_KEY_MIGRATIONS, apiMode.itemName)
      ? { ...apiMode, itemName: customGroupPresets[apiMode.groupName] }
      : apiMode
  }

  // Older pickers used the group itself as the custom item name.
  if (apiMode.isCustom && apiMode.groupName && apiMode.itemName === apiMode.groupName) {
    return {
      ...apiMode,
      groupName: normalizeLegacyGroupName(apiMode.groupName),
      itemName: 'custom',
    }
  }

  if (apiMode.isCustom && Object.hasOwn(LEGACY_MODEL_KEY_MIGRATIONS, apiMode.itemName)) {
    const groupName = isLegacyCompletionPreset(apiMode.itemName)
      ? 'gptApiModelKeys'
      : getCanonicalModelKeyGroupName(apiMode.itemName, apiMode.groupName)
    return { ...apiMode, groupName, itemName: 'custom' }
  }

  const canonicalItemName = canonicalizeModelKey(apiMode.itemName)
  const canonicalGroupName = getCanonicalModelKeyGroupName(canonicalItemName, apiMode.groupName)
  const hasItemNameChange = canonicalItemName !== apiMode.itemName
  const hasGroupNameChange = canonicalGroupName !== apiMode.groupName

  if (!hasItemNameChange && !hasGroupNameChange) return apiMode

  return {
    ...apiMode,
    itemName: canonicalItemName,
    groupName: canonicalGroupName,
  }
}

// Compare the effective credentials after provider migration, but use the
// original keys to distinguish a collision from intentional duplicate rows.
export function canonicalizeApiModes(modes, originals = modes) {
  const migrated = modes.map(canonicalizeApiMode)
  const occurrences = new Map()
  const occupied = new Map()
  const duplicates = new Set()

  // Assign active rows first, then fill remaining slots with disabled copies.
  // Filter the original list afterwards so surviving rows never move.
  for (const active of [true, false]) {
    migrated.forEach((mode, index) => {
      if (!mode || (mode.active !== false) !== active) return
      const identity = JSON.stringify([
        mode.groupName,
        mode.itemName,
        Boolean(mode.isCustom),
        mode.customName || '',
        mode.customUrl || '',
        mode.providerId || '',
        mode.apiKey || '',
      ])
      // Pair the nth occurrence of each old key with the nth occurrence of
      // its replacement. Repeated copies of one key keep independent toggles.
      const source = JSON.stringify([identity, originals[index]?.itemName])
      const occurrence = occurrences.get(source) || 0
      occurrences.set(source, occurrence + 1)
      const slot = JSON.stringify([identity, occurrence])
      if (!occupied.has(slot)) {
        occupied.set(slot, index)
        return
      }
      duplicates.add(index)
      // Old sessions may still identify this account by a previous provider ID.
      if (Array.isArray(mode.legacyProviderIds) && mode.legacyProviderIds.length) {
        const owner = occupied.get(slot)
        const row = migrated[owner]
        const aliases = Array.isArray(row.legacyProviderIds) ? row.legacyProviderIds : []
        migrated[owner] = {
          ...row,
          legacyProviderIds: [...new Set([...aliases, ...mode.legacyProviderIds])],
        }
      }
    })
  }
  return migrated.filter((_, index) => !duplicates.has(index))
}

export function canonicalizeModelKeyArray(modelKeys) {
  if (!Array.isArray(modelKeys)) return modelKeys

  let changed = false
  const seen = new Set()
  const result = []

  for (const modelKey of modelKeys) {
    const canonicalModelKey = canonicalizeModelKey(modelKey)
    if (canonicalModelKey !== modelKey) changed = true
    if (seen.has(canonicalModelKey)) {
      changed = true
      continue
    }
    seen.add(canonicalModelKey)
    result.push(canonicalModelKey)
  }

  return changed ? result : modelKeys
}

export function canonicalizeSessionModelFields(session) {
  if (!session || typeof session !== 'object') return session

  const canonicalModelName = canonicalizeModelKey(session.modelName)
  const canonicalApiMode = canonicalizeApiMode(session.apiMode)

  if (canonicalModelName === session.modelName && canonicalApiMode === session.apiMode) {
    return session
  }

  const presetChanged = canonicalApiMode
    ? canonicalApiMode.itemName !== session.apiMode?.itemName
    : canonicalModelName !== session.modelName &&
      Object.hasOwn(LEGACY_MODEL_KEY_MIGRATIONS, session.modelName)
  return {
    ...session,
    modelName: canonicalModelName,
    apiMode: canonicalApiMode,
    ...(!canonicalApiMode?.isCustom &&
    !Object.hasOwn(customGroupPresets, canonicalApiMode?.groupName) &&
    presetChanged &&
    session.aiName
      ? { aiName: '' }
      : {}),
  }
}
