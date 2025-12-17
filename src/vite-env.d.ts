/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string
  readonly VITE_API_TIMEOUT?: string
  readonly VITE_ENABLE_ANALYTICS?: string
  readonly VITE_ENABLE_DEBUG?: string
  readonly VITE_APP_NAME?: string
  readonly VITE_APP_ENV?: 'development' | 'staging' | 'production'
  readonly VITE_LOG_LEVEL?: 'error' | 'warn' | 'info' | 'debug'
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
