import en from './en.js'
import ja from './ja.js'
import tr from './tr.js'

export const SUPPORTED_LOCALES = ['en', 'ja', 'tr']
export const DEFAULT_LOCALE = 'en'

// postMessage protocol for hosts embedding the app in an iframe:
//   parent -> iframe: { type: LANGUAGE_MESSAGE_TYPE, lang: 'ja' | 'en' | 'tr' }
//   iframe -> parent: { type: LANGUAGE_CHANGED_TYPE, lang: 'ja' | 'en' | 'tr' }
export const LANGUAGE_MESSAGE_TYPE = 'monika-chat:set-language'
export const LANGUAGE_CHANGED_TYPE = 'monika-chat:language-changed'

const LOCALES = { en, ja, tr }
const PARAM_NAMES = ['lang', 'locale', 'language', 'hl']

const LOCALE_ALIASES = {
  en: 'en',
  eng: 'en',
  english: 'en',
  ja: 'ja',
  jpn: 'ja',
  japanese: 'ja',
  tr: 'tr',
  tur: 'tr',
  turkish: 'tr',
  'türkçe': 'tr',
}

// 'ja-JP' / 'TR_tr' / 'English' -> 'ja' / 'tr' / 'en'; anything unsupported -> null.
export const normalizeLocale = (value) => {
  if (typeof value !== 'string') return null
  const base = value.trim().toLowerCase().split(/[-_]/)[0]
  return LOCALE_ALIASES[base] ?? null
}

const localeFromParams = (raw) => {
  try {
    const params = new URLSearchParams(raw)
    for (const name of PARAM_NAMES) {
      const found = normalizeLocale(params.get(name))
      if (found) return found
    }
  } catch { /* ignore: malformed params just mean no match */ }
  return null
}

const localeFromHash = (hash) => {
  const raw = (hash || '').replace(/^#/, '')
  if (!raw) return null
  if (raw.includes('=')) return localeFromParams(raw)
  try { return normalizeLocale(decodeURIComponent(raw)) } catch { return null }
}

// The app itself has no language picker and loads in English when visited
// directly. A language only kicks in when the page is embedded (iframe) or
// loaded with an explicit ?lang= / ?locale= / ?hl= (or #lang=) parameter:
//   1. URL parameter, so an embedding page can pin a language per iframe
//   2. in an iframe: the host page's <html lang>, if it is readable
//      (same-origin only; cross-origin access throws and is ignored)
//   3. in an iframe: the visitor's browser language
//   4. English
export const detectInitialLocale = () => {
  if (typeof window === 'undefined') return DEFAULT_LOCALE
  const fromUrl = localeFromParams(window.location.search) || localeFromHash(window.location.hash)
  if (fromUrl) return fromUrl
  if (window.self !== window.top) {
    try {
      const fromParent = normalizeLocale(window.parent?.document?.documentElement?.lang)
      if (fromParent) return fromParent
    } catch { /* cross-origin parent: fall through to the browser language */ }
    const langs = window.navigator?.languages?.length ? window.navigator.languages : [window.navigator?.language]
    for (const lang of langs || []) {
      const found = normalizeLocale(lang)
      if (found) return found
    }
  }
  return DEFAULT_LOCALE
}

let currentLocale = detectInitialLocale()

export const getCurrentLocale = () => currentLocale

export const setCurrentLocale = (value) => {
  const next = normalizeLocale(value)
  if (next) currentLocale = next
  return currentLocale
}

// Looks up `key` for `locale`, falling back to English, then to the key
// itself. With a numeric {count} variable, "<key>_one" / "<key>_other"
// plural forms win when present. {placeholders} are filled from `vars`.
export const translateFor = (locale, key, vars) => {
  const dict = LOCALES[normalizeLocale(locale) ?? DEFAULT_LOCALE] || en
  let template
  if (vars && typeof vars.count === 'number') {
    template = dict[`${key}_${vars.count === 1 ? 'one' : 'other'}`]
  }
  template ??= dict[key] ?? en[key] ?? key
  if (!vars) return template
  return template.replace(/\{(\w+)\}/g, (match, name) =>
    vars[name] === undefined ? match : String(vars[name]),
  )
}

// Imperative twin of the `t` from useI18n(), for helpers that run outside
// React (error handling, chat titles, the greeting). Reads the locale the
// I18nProvider last synced, so it stays correct after a postMessage switch.
export const translate = (key, vars) => translateFor(currentLocale, key, vars)
