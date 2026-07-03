import { usePageContext } from 'vike-vue/usePageContext'
import {
  defaultAppearance,
  defaultTheme,
  defineTheme,
  resolveThemeConfig
} from '@vike-vue-content/theme'
import type { Appearance, ThemeState, ThemesConfigValue } from '@vike-vue-content/theme'

export interface VikeThemeConfig {
  theme?: string
  themes?: ThemesConfigValue[]
  appearance?: Appearance
}

function fallbackDefaultState(): ThemeState {
  return {
    theme: defineTheme(defaultTheme),
    appearance: defaultAppearance
  }
}

export function resolveDefaultThemeState(config?: VikeThemeConfig | null): ThemeState {
  if (!config) {
    return fallbackDefaultState()
  }

  return {
    theme: resolveThemeConfig(config.theme, config.themes),
    appearance: config.appearance || defaultAppearance
  }
}

export function getDefaultThemeState(config?: VikeThemeConfig | null): ThemeState {
  if (config) {
    return resolveDefaultThemeState(config)
  }

  try {
    const pageContext = usePageContext()
    return resolveDefaultThemeState((pageContext?.config || {}) as VikeThemeConfig)
  } catch {
    return fallbackDefaultState()
  }
}
