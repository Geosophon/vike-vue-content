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
const warnedKeys = new Set<string>()

function warnOnce(message: string) {
	if (warnedKeys.has(message)) return
	warnedKeys.add(message)
	console.warn(`[vike-vue-content] ${message}`)
}

const demoComponent = computed(() => {
	const key = previewKey.value
	const raw = demos.value[key]
	if (!raw) {
		const available = Object.keys(demos.value)
		warnOnce(
			`:::demo 找不到示例 “${key}”，预览区将保持空白。`
			+ (available.length
				? ` 当前注册表里有：${available.slice(0, 10).join('、')}${available.length > 10 ? ' …' : ''}。`
				: ' 当前注册表是空的，检查 docs.demosDir 配置与 demosDir 目录是否存在。'),
		)
		return undefined
	}
	if (typeof raw === 'function' && !('render' in raw) && !('setup' in raw)) {
		let component = asyncComponents.get(key)
		if (!component) {
			component = defineAsyncComponent({
				loader: raw as ContentDemoLoader,
				// 依赖预构建 / 依赖重新打包期间，动态 import 可能瞬时失败；
				// Vue 默认会把失败静默掉，这里重试并把错误打出来。
				onError(error, retry, fail, attempts) {
					if (attempts < 3) {
						retry()
						return
					}
					warnOnce(`:::demo 示例 “${key}” 加载失败：${String(error)}`)
					fail()
				},
			})
			asyncComponents.set(key, component)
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
