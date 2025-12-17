import { z } from 'zod'

import packageJson from '../../package.json'

/**
 * Environment variables schema
 * All environment variables should be prefixed with VITE_ to be exposed to the client
 * See: https://vitejs.dev/guide/env-and-mode.html
 */
const envSchema = z.object({
  // Feature Flags
  VITE_ENABLE_ANALYTICS: z
    .string()
    .optional()
    .transform(val => val === 'true'),
  VITE_ENABLE_DEBUG: z
    .string()
    .optional()
    .transform(val => val === 'true'),

  // App Configuration
  VITE_APP_NAME: z.string().optional(),
  VITE_APP_ENV: z.enum(['development', 'staging', 'production']).optional(),
})

/**
 * Validated environment variables
 */
type Env = z.infer<typeof envSchema>

/**
 * Package.json configuration
 */
const packageConfig = {
  name: packageJson.name,
  version: packageJson.version,
  description: (packageJson as { description?: string }).description || '',
}

/**
 * Parse and validate environment variables
 * Cached to avoid parsing multiple times
 */
let cachedEnv: Env | null = null

function parseEnv(): Env {
  if (cachedEnv) {
    return cachedEnv
  }

  try {
    // Get all VITE_ prefixed env vars
    const envVars: Record<string, string | undefined> = {}
    for (const key in import.meta.env) {
      if (key.startsWith('VITE_')) {
        envVars[key] = import.meta.env[key]
      }
    }

    cachedEnv = envSchema.parse(envVars)
    return cachedEnv
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('❌ Invalid environment variables:')
      error.issues.forEach((err: z.ZodIssue) => {
        console.error(`  - ${err.path.join('.')}: ${err.message}`)
      })
      throw new Error('Environment variable validation failed')
    }
    throw error
  }
}

// Parse environment variables once
const env = parseEnv()

/**
 * Application configuration
 * Combines package.json data with validated environment variables
 */
export const config = {
  // App metadata from package.json
  app: {
    name: packageConfig.name,
    version: packageConfig.version,
    description: packageConfig.description,
    // Override with env var if provided
    displayName: env.VITE_APP_NAME || packageConfig.name,
  },

  // Environment
  env: {
    mode: import.meta.env.MODE,
    isDev: import.meta.env.DEV,
    isProd: import.meta.env.PROD,
    env:
      env.VITE_APP_ENV || (import.meta.env.PROD ? 'production' : 'development'),
  },

  // Feature Flags
  features: {
    analytics: env.VITE_ENABLE_ANALYTICS || false,
    debug: env.VITE_ENABLE_DEBUG || import.meta.env.DEV,
  },
} as const

/**
 * Type-safe config export
 */
export type AppConfig = typeof config
