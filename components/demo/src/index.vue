<script lang="ts" setup>
import { type Component, computed, defineAsyncComponent, onMounted, ref } from 'vue'
import { MarkdownDocument } from '@comark/vue'
import type { ContentDemoLoader } from '@vike-vue-content/shared/types'
import CodeGroup from '@vike-vue-content/components/code-group'
import CodePreview from '@vike-vue-content/components/code-preview'
import { useContentRenderer } from '@vike-vue-content/composables/content-renderer'
import { props as dprops } from './ctx'

const props = defineProps(dprops)
const { demos, parsedSources, components } = useContentRenderer()

const previewKey = computed(() => props.preview.trim())

const ssrEnabled = computed(() => props.ssr !== false && props.ssr !== 'false')

const mounted = ref(false)
onMounted(() => {
	mounted.value = true
})

const asyncComponents = new Map<string, Component>()

const demoComponent = computed(() => {
	const raw = demos.value[previewKey.value]
	if (!raw) return undefined
	if (typeof raw === 'function' && !('render' in raw) && !('setup' in raw)) {
		let component = asyncComponents.get(previewKey.value)
		if (!component) {
			component = defineAsyncComponent(raw as ContentDemoLoader)
			asyncComponents.set(previewKey.value, component)
		}
		return component
	}
	return raw as Component
})

const previewVisible = computed(() => ssrEnabled.value || mounted.value)

const sourceKeys = computed(() => {
	if (props.source) return normalizeSourceKeys(props.source)
	if (previewKey.value && parsedSources.value[previewKey.value]) return [previewKey.value]
	return []
})

const getFilename = (path: string) => {
	const parts = path.split('/')
	return parts[parts.length - 1]
}


function normalizeSourceKeys(source: string | string[]): string[] {
	if (Array.isArray(source)) return source
	if (source.trim()) return [source.trim()]
	return []
}
</script>

<template>
	<CodePreview>
		<component v-if="demoComponent && previewVisible" :is="demoComponent" />

		<template #source v-if="parsedSources">
			<CodeGroup>
				<template v-for="key in sourceKeys" :key="key">
					<MarkdownDocument
						:value="parsedSources[key]"
						:components="components"
						:filename="getFilename(key)"
					/>
				</template>
			</CodeGroup>

		</template>
	</CodePreview>
</template>
