import { getCurrentInstance, inject, ref, type ComputedRef } from 'vue'
import { contentParsedSourcesKey, contentComponentsKey, contentDemosKey, contentSourcesKey } from '@vike-vue-content/shared/symbols'
import type { MarkdownDocument } from 'comark'

const warned = new Set<string>()

function warnOnce (message: string) {
  if (warned.has(message)) return
  warned.add(message)
  console.warn(`[vike-vue-content] ${message}`)
}

export function useContentRenderer () {
  const empty = ref({}) as never

  const parsedSources: ComputedRef<Record<string, MarkdownDocument>> = inject(contentParsedSourcesKey, empty)
  const demos: ComputedRef<Record<string, any>> = inject(contentDemosKey, empty)
  const sources = inject(contentSourcesKey, null)
  const components: ComputedRef<Record<string, any>> = inject(contentComponentsKey, empty)

  // inject 的兜底值会让“没拿到 provider”和“注册表是空的”完全一样：都渲染成空预览。
  // 这里把它区分出来，否则 `:::demo` 空白时无从判断是数据问题还是上下文问题。
  if (demos === empty) {
    if (getCurrentInstance()) {
      warnOnce(
        '找不到 ContentRenderer 提供的 demo 注册表，`:::demo` 会渲染为空且没有其它报错。'
        + '常见原因：① 组件不在 <ContentRenderer> 子树里；'
        + '② 同时加载了两份 Vue（例如同一个包既被依赖预构建、又有一份走了源码），'
        + '此时 provide/inject 的 symbol 不共享。',
      )
    } else {
      warnOnce('useContentRenderer() 在 setup 之外被调用，inject 拿不到任何上下文。')
    }
  }

  return {
    parsedSources,
    demos,
    sources,
    components,
  }
}
