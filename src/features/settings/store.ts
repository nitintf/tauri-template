import { invoke } from '@tauri-apps/api/core'
import { create } from 'zustand'
import { combine } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'

import type { Settings } from '@/types/settings'

const defaultSettings: Settings = {
  theme: 'system',
  language: 'en',
  auto_save: true,
  auto_open: false,
}

const loadSettings = async (): Promise<Settings> => {
  try {
    const settings = await invoke<Settings>('get_settings')
    return settings
  } catch (error) {
    console.error('Failed to load settings:', error)
    return defaultSettings
  }
}

const saveSettings = async (settings: Settings): Promise<void> => {
  try {
    await invoke('update_settings', { settings })
  } catch (error) {
    console.error('Failed to save settings:', error)
  }
}

const saveSetting = async <K extends keyof Settings>(
  key: K,
  value: Settings[K]
): Promise<void> => {
  try {
    await invoke('update_setting', { key, value })
  } catch (error) {
    console.error(`Failed to save setting ${key}:`, error)
  }
}

export const useSettingsStore = create(
  immer(
    combine(
      {
        settings: defaultSettings,
        isLoading: true,
        isInitialized: false,
      },
      set => ({
        setLoading: (isLoading: boolean) => {
          set(state => {
            state.isLoading = isLoading
          })
        },

        initializeSettings: (loadedSettings: Settings) => {
          set(state => {
            state.settings = loadedSettings
            state.isInitialized = true
          })
        },

        // Update individual setting
        updateSetting: async <K extends keyof Settings>(
          key: K,
          value: Settings[K]
        ) => {
          set(state => {
            state.settings[key] = value
          })

          await saveSetting(key, value)
        },

        // Update all settings
        updateSettings: async (settings: Settings) => {
          set(state => {
            state.settings = settings
          })

          await saveSettings(settings)
        },
      })
    )
  )
)

// Initialize settings after store is created
let settingsLoadPromise: Promise<Settings> | null = null

const initializeSettings = async (): Promise<Settings> => {
  if (typeof window === 'undefined') {
    return defaultSettings
  }

  try {
    useSettingsStore.getState().setLoading(true)
    const settings = await loadSettings()
    useSettingsStore.getState().initializeSettings(settings)
    useSettingsStore.getState().setLoading(false)
    return settings
  } catch (error) {
    console.error('Failed to initialize settings:', error)
    useSettingsStore.getState().initializeSettings(defaultSettings)
    useSettingsStore.getState().setLoading(false)
    return defaultSettings
  }
}

/**
 * Wait for settings to be loaded before rendering the app
 * Call this in your main.tsx before rendering React
 */
export const waitForSettings = async (): Promise<Settings> => {
  if (!settingsLoadPromise) {
    settingsLoadPromise = initializeSettings()
  }
  return settingsLoadPromise
}
