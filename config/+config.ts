import type { Config } from 'vike/types'
import type _ from 'vike-vue/config'

import type { ContentConfig, DocsPageOptions, DocsHeaderNavItem, HeaderNavOptions } from '@vike-vue-content/shared/types'
import { collectWorkspaceDocsRedirects } from '@vike-vue-content/docs/redirects'
import { docsRuntimeBasePlugin, demoAutoCollectPlugin } from '@vike-vue-content/docs/plugin'
import { defaultTheme } from '@vike-vue-content/theme'
import type { ThemesConfigValue } from '@vike-vue-content/theme'

const config = {
  name: 'vike-vue-content',
  require: {
    vike: '>=0.4.191',
  },
  redirects: collectWorkspaceDocsRedirects(),
  vite: {
    plugins: [docsRuntimeBasePlugin(), demoAutoCollectPlugin()],
    ssr: {
      noExternal: ['vike-vue-content'],
    },
  },
  onAfterRenderHtml: 'import:vike-vue-content/docs/search:onAfterRenderHtml',
  onCreatePageContext: 'import:vike-vue-content/docs/header-nav:onCreatePageContext',
  passToClient: ['_searchIndexMap', 'headerNav'],
  headHtmlBegin: 'import:vike-vue-content/theme/headHtmlBegin:headHtmlBegin',
  theme: defaultTheme.name,
  themes: defaultTheme,
  appearance: 'system',
  meta: {
    theme: {
      env: {
        config: true,
        server: true,
        client: true,
      },
    },
    themes: {
      env: {
        config: true,
        server: true,
        client: true,
      },
      cumulative: true,
    },
    appearance: {
      env: {
        config: true,
        server: true,
        client: true,
      },
    },
    content: {
      env: {
        config: true,
        server: true,
        client: true,
      },
    },
    headerNav: {
      env: {
        config: true,
        server: true,
      },
    },
    docs: {
      env: {
        config: true,
        server: true,
        client: true,
      },
      effect() {
        return {
          Page: 'import:vike-vue-content/components/docs-page:default',
          data: 'import:vike-vue-content/docs/data:data',
          title: 'import:vike-vue-content/docs/title:title',
        }
      },
    },
  },
} satisfies Config 

export default config

declare global {
  namespace Vike {
    interface Config {
      content?: ContentConfig
      docs?: DocsPageOptions
      headerNav?: HeaderNavOptions
      theme?: string
      themes?: ThemesConfigValue
      appearance?: 'light' | 'dark' | 'system'
    }
    interface ConfigResolved {
      content?: ContentConfig
      docs?: DocsPageOptions
      headerNav?: HeaderNavOptions
      themes?: ThemesConfigValue[]
    }
    interface PageContext {
      /** 由 docs 配置或 headerNav 注入的顶栏导航，`LayoutNav` 会优先读它 */
      headerNav?: DocsHeaderNavItem[]
    }
  }
}
