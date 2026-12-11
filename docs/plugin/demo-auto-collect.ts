import type { Plugin, ResolvedConfig } from 'vite'
import path from 'node:path'
import { glob } from 'tinyglobby'
import { getVikeConfig } from 'vike/plugin'

const VIRTUAL_DEMOS = '\0virtual:vvc-demos'
const VIRTUAL_SOURCES = '\0virtual:vvc-demo-sources'

interface DemoEntry {
  dir: string
  name: string
  path: string
}

export function demoAutoCollectPlugin(): Plugin {
  let config: ResolvedConfig
  let collected = false
  let collecting: Promise<void> | null = null
  let warned = false
  const demosByDir: Record<string, { name: string; path: string }[]> = {}
  const sourcesByDir: Record<string, { name: string; path: string }[]> = {}

  return {
    name: 'vike-vue-content-demo-auto-collect',
    configResolved(config_) {
      config = config_
    },
    /**
     * 注意：这里**不**把 `vike-vue-content/components/docs-page` 加进
     * `optimizeDeps.exclude`。实测（0.8.0 + 打包安装）排除后虽然能绕开预构建，
     * 但会让本包的 .vue 组件走源码编译，触发 `provide() can only be used inside setup()`
     * 一类新的问题，代价大于收益。issue #32 的根治方向见 devlog。
     */
    resolveId(id) {
      // 同时接受已带 `\0` 前缀的 id，避免优化/扫描路径重复请求时落到空实现
      if (id === 'virtual:vvc-demos' || id === VIRTUAL_DEMOS) return VIRTUAL_DEMOS
      if (id === 'virtual:vvc-demo-sources' || id === VIRTUAL_SOURCES) return VIRTUAL_SOURCES
    },
    async load(id) {
      if (id === VIRTUAL_DEMOS) {
        await collect()
        return generateDemoModule()
      }
      if (id === VIRTUAL_SOURCES) {
        await collect()
        return generateSourceModule()
      }
    },
  }

  /**
   * 只在扫描**成功后**才置位 `collected`。
   * 旧实现先置位再扫描：只要第一次 load 时 `getVikeConfig()` 还没就绪（依赖预构建
   * 扫描阶段就可能如此）或 glob 抛错，空注册表就会被永久缓存，后续所有请求都拿到
   * `{}`，而且一句日志都没有（issue #32 的“静默空白”）。
   */
  function collect(): Promise<void> {
    if (collected) return Promise.resolve()
    collecting ??= doCollect()
      .then(() => {
        collected = true
      })
      .finally(() => {
        collecting = null
      })
    return collecting
  }

  async function doCollect() {
    const root = config.root
    const vikeConfig = getVikeConfig()

    const demosDirSet = new Set<string>()
    for (const page of Object.values(vikeConfig.pages)) {
      const docs = page.config as Record<string, unknown> | undefined
      const docsConfig = docs?.docs as { demosDir?: string } | undefined
      const dir = docsConfig?.demosDir
      if (dir) demosDirSet.add(dir)
    }

    for (const dir of demosDirSet) {
      const absDir = path.isAbsolute(dir) ? dir : path.resolve(root, dir)

      const vueFiles = await glob(['**/*.vue'], { cwd: absDir, absolute: true })
      demosByDir[dir] = vueFiles.map((file) => ({
        name: path.relative(absDir, file).replace(/\\/g, '/'),
        path: file.split(path.sep).join('/'),
      }))

      const allFiles = await glob(['**/*'], { cwd: absDir, absolute: true })
      const filtered = allFiles.filter((file) => {
        const rel = path.relative(absDir, file)
        return !rel.startsWith('.') && !file.endsWith(path.sep)
      })
      sourcesByDir[dir] = filtered.map((file) => ({
        name: path.relative(absDir, file).replace(/\\/g, '/'),
        path: file.split(path.sep).join('/'),
      }))
    }

    if (demosDirSet.size === 0) {
      warn(
        '没有从页面配置里读到任何 docs.demosDir，:::demo 会全部渲染为空。'
        + '请确认 defineDocsPageConfig({ demosDir }) 写在页面 +config 里。',
      )
    }
  }

  /** 只在 dev 下告警，且只告一次，避免刷屏 */
  function warn(message: string) {
    if (warned) return
    warned = true
    config?.logger?.warn(`[vike-vue-content] ${message}`)
  }

  function generateDemoModule(): string {
    const entries: DemoEntry[] = []
    for (const [dir, demos] of Object.entries(demosByDir)) {
      for (const d of demos) {
        entries.push({ dir, name: d.name, path: d.path })
      }
    }

    if (entries.length === 0) return 'export const demosByDir = {};'

    const dirMap: Record<string, string[]> = {}
    for (const e of entries) {
      ;(dirMap[e.dir] ??= []).push(`'${e.name}': () => import('${e.path}')`)
    }

    const dirEntries = Object.entries(dirMap).map(
      ([dir, items]) => `'${dir}': {\n${items.join(',\n')}\n}`,
    )

    return `export const demosByDir = {\n${dirEntries.join(',\n')}\n}`
  }

  function generateSourceModule(): string {
    const entries: DemoEntry[] = []
    for (const [dir, sources] of Object.entries(sourcesByDir)) {
      for (const s of sources) {
        entries.push({ dir, name: s.name, path: s.path })
      }
    }

    if (entries.length === 0) return 'export const sourcesByDir = {};'

    const imports = entries.map((e, i) => `import Source_${i} from '${e.path}?raw'`).join('\n')

    const dirMap: Record<string, string[]> = {}
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i]
      ;(dirMap[e.dir] ??= []).push(`'${e.name}': Source_${i}`)
    }

    const dirEntries = Object.entries(dirMap).map(
      ([dir, items]) => `'${dir}': {\n${items.join(',\n')}\n}`,
    )

    return `${imports}\n\nexport const sourcesByDir = {\n${dirEntries.join(',\n')}\n}`
  }
}
