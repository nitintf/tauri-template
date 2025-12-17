import { ReactNode, useEffect } from 'react'

import { useSettingsStore } from '@/features/settings/store'

interface ThemeProviderProps {
  children: ReactNode
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const { settings } = useSettingsStore()

  // Apply theme to document root
  useEffect(() => {
    const root = document.documentElement

    // Remove all theme classes first
    root.classList.remove('light', 'dark')

    if (settings.theme === 'system') {
      // Use system preference
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')
        .matches
        ? 'dark'
        : 'light'
      root.classList.add(systemTheme)
    } else {
      // Use selected theme
      root.classList.add(settings.theme)
    }
  }, [settings.theme])

  // Listen for system theme changes when using 'system' theme
  useEffect(() => {
    if (settings.theme !== 'system') return

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = (e: MediaQueryListEvent) => {
      const root = document.documentElement
      root.classList.remove('light', 'dark')
      root.classList.add(e.matches ? 'dark' : 'light')
    }

    mediaQuery.addEventListener('change', handleChange)
    return () => mediaQuery.removeEventListener('change', handleChange)
  }, [settings.theme])

  return <>{children}</>
}
