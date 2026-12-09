import { inject, ref, type ComputedRef } from 'vue'
import { contentParsedSourcesKey, contentComponentsKey, contentDemosKey, contentSourcesKey } from '@vike-vue-content/shared/symbols'
import type { MarkdownDocument } from 'comark'

export function useContentRenderer () {
  const empty = ref({}) as never

  const parsedSources: ComputedRef<Record<string, MarkdownDocument>> = inject(contentParsedSourcesKey, empty)
  const demos: ComputedRef<Record<string, any>> = inject(contentDemosKey, empty)
  const sources = inject(contentSourcesKey, null)
  const components: ComputedRef<Record<string, any>> = inject(contentComponentsKey, empty)
  
  return {
    parsedSources,
    demos,
    sources,
    components,
  }
}
