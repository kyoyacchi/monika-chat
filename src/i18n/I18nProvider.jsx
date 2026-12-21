import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  LANGUAGE_CHANGED_TYPE,
  LANGUAGE_MESSAGE_TYPE,
  getCurrentLocale,
  normalizeLocale,
  setCurrentLocale,
  translateFor,
} from './i18n.js'

const I18nContext = createContext(null)

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within I18nProvider')
  return ctx
}

// Holds the UI locale. There is deliberately no picker in the app itself:
// the embedding page drives the language through the ?lang= parameter or by
// posting { type: 'monika-chat:set-language', lang } to the iframe, and gets
// { type: 'monika-chat:language-changed', lang } back. The message only
// changes UI text, so no origin check is needed (the parent cannot be
// trusted with more than that either way).
export function I18nProvider({ children }) {
  const [locale, setLocaleState] = useState(() => getCurrentLocale())

  const setLocale = useCallback((value) => {
    const next = normalizeLocale(value)
    if (!next) return
    setCurrentLocale(next) // sync the imperative helpers before the re-render
    setLocaleState(next)
  }, [])

  useEffect(() => {
    document.documentElement.lang = locale
    document.title = translateFor(locale, 'app.title')
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: LANGUAGE_CHANGED_TYPE, lang: locale, locale }, '*')
      }
    } catch { /* detached frame: nothing to notify */ }
  }, [locale])

  useEffect(() => {
    const onMessage = (e) => {
      const d = e.data
      if (!d || typeof d !== 'object' || d.type !== LANGUAGE_MESSAGE_TYPE) return
      for (const candidate of [d.lang, d.locale, d.language]) {
        if (normalizeLocale(candidate)) { setLocale(candidate); return }
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [setLocale])

  const t = useCallback((key, vars) => translateFor(locale, key, vars), [locale])
  const value = useMemo(() => ({ locale, setLocale, t }), [locale, setLocale, t])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
