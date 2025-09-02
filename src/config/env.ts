interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL: string
  readonly VITE_SUPABASE_ANON_KEY: string
  readonly VITE_GOOGLE_MAPS_API_KEY: string
  readonly VITE_RESEND_API_KEY: string
  readonly VITE_APP_NAME: string
  readonly VITE_APP_VERSION: string
  readonly VITE_DEV_MODE: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

class EnvConfig {
  static get supabaseUrl(): string {
    return import.meta.env.VITE_SUPABASE_URL || ''
  }

  static get supabaseAnonKey(): string {
    return import.meta.env.VITE_SUPABASE_ANON_KEY || ''
  }

  static get googleMapsApiKey(): string {
    return import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'AIzaSyA5X9eJe3Ih4Yfo4txSQzScZmVZpoO8mf8'
  }

  static get resendApiKey(): string {
    return import.meta.env.VITE_RESEND_API_KEY || ''
  }

  static get appName(): string {
    return import.meta.env.VITE_APP_NAME || 'Arsenal Sell Admin'
  }

  static get appVersion(): string {
    return import.meta.env.VITE_APP_VERSION || '1.0.0'
  }

  static get isDev(): boolean {
    return import.meta.env.VITE_DEV_MODE === 'true' || import.meta.env.DEV
  }

  static validate(): void {
    const required = [
      'VITE_SUPABASE_URL',
      'VITE_SUPABASE_ANON_KEY',
    ]

    const missing = required.filter(key => !import.meta.env[key as keyof ImportMetaEnv])
    
    if (missing.length > 0) {
      throw new Error(`Missing required environment variables: ${missing.join(', ')}`)
    }
  }
}

export default EnvConfig