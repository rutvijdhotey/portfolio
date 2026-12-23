'use client'

import { useSyncExternalStore } from 'react'
import { resolveTheme, nextTheme, THEME_STORAGE_KEY, type Theme } from '@/lib/theme'

function readClientTheme(): Theme {
  const attr = document.documentElement.dataset.theme
  if (attr === 'dark' || attr === 'light') return attr
  const stored = localStorage.getItem(THEME_STORAGE_KEY)
  const prefersLight = window.matchMedia('(prefers-color-scheme: light)').matches
  return resolveTheme(stored, prefersLight)
}

function subscribeTheme(onStoreChange: () => void): () => void {
  const observer = new MutationObserver(onStoreChange)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  })
  const media = window.matchMedia('(prefers-color-scheme: light)')
  media.addEventListener('change', onStoreChange)
  window.addEventListener('storage', onStoreChange)
  return () => {
    observer.disconnect()
    media.removeEventListener('change', onStoreChange)
    window.removeEventListener('storage', onStoreChange)
  }
}

export default function ThemeToggle() {
  const theme = useSyncExternalStore<Theme | null>(
    subscribeTheme,
    readClientTheme,
    () => null,
  )

  function flip() {
    if (!theme) return
    const next = nextTheme(theme)
    document.documentElement.dataset.theme = next
    try { localStorage.setItem(THEME_STORAGE_KEY, next) } catch {}
  }

  // Render a placeholder until the client knows the theme, so the label is
  // never wrong and the layout does not shift when it resolves.
  if (!theme) return <span className="theme-toggle" aria-hidden="true" />

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={flip}
      aria-label={`Switch to ${nextTheme(theme)} theme`}
    >
      {theme === 'dark' ? 'Light' : 'Dark'}
    </button>
  )
}
