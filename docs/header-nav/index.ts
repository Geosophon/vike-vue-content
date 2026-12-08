import path from 'node:path'
import type { PageContextServer } from 'vike/types'

import { configureContentPlugins, getContentIndex } from '@vike-vue-content/query'
import type {
	ContentNavigationItem,
	DocsHeaderNavItem,
	HeaderNavOptions,
	ResolvedDocsPageOptions,
} from '@vike-vue-content/shared/types'

import { DEFAULT_DOCS_BASE, resolveDocsPageOptions } from '../config/options'
import { mapNavigationTree } from '../utils/paths'

/**
 * 把 content 里 `header.enable: true` 的目录展开成 `LayoutNav` 直接可用的树。
 *
 * 与 `docs/data` 里那份实现同源，区别是这里不依赖 docs 路由：
 * 任何页面只要配了 `headerNav`，就能拿到同一份顶栏数据。
 */
export function buildHeaderNav(
	items: ContentNavigationItem[],
): DocsHeaderNavItem[] {
	return items.flatMap(item => buildHeaderNavItem(item))
}

export function buildHeaderNavItem(
	item: ContentNavigationItem,
): DocsHeaderNavItem[] {
	const children = (item.children ?? []).flatMap(child => buildHeaderNavItem(child))

	if (item.navigation?.hidden === true || item.navigation?.flatten === true) {
		return children
	}

	if (item.header?.enable !== true) {
		return children
	}

	const entry: DocsHeaderNavItem = {
		title: item.header.label ?? item.title,
		path: item.path,
		matchPath: item.path,
	}

	if (children.length) {
		entry.children = children
	}

	return [entry]
}

const cache = new Map<string, DocsHeaderNavItem[]>()

export function clearHeaderNavCache(): void {
	cache.clear()
}

export function resolveHeaderNavOptions(
	value: unknown,
	definedAt = 'headerNav',
): ResolvedDocsPageOptions {
	const raw = (value ?? {}) as HeaderNavOptions
	const options = resolveDocsPageOptions(raw, definedAt, raw.base ?? DEFAULT_DOCS_BASE)
	return {
		...options,
		contentDir: path.isAbsolute(options.contentDir)
			? options.contentDir
			: path.join(process.cwd(), options.contentDir),
	}
}

export async function resolveHeaderNav(
	value: HeaderNavOptions = {},
	plugins: unknown[] = [],
): Promise<DocsHeaderNavItem[]> {
	const options = resolveHeaderNavOptions(value)
	const key = [options.contentDir, options.collection, options.base, plugins.length].join('\0')

	const cached = cache.get(key)
	if (cached) {
		return cached
	}

	if (plugins.length) {
		configureContentPlugins(plugins)
	}

	const index = await getContentIndex(options.contentDir)
	const navigation = mapNavigationTree(index.getNavigationTree(options.collection), options)
	const headerNav = buildHeaderNav(navigation)

	cache.set(key, headerNav)
	return headerNav
}

/**
 * 全局 hook：给「没有 docs 配置」的页面注入 headerNav。
 *
 * docs 页走 `docs/data` 那条既有链路（结果一样，没必要重复算一遍），
 * 这里只补上落地页、自定义页这类没有页面级 `data` 来源的页面。
 */
export async function onCreatePageContext(pageContext: PageContextServer): Promise<void> {
	const config = pageContext.config as {
		docs?: unknown
		headerNav?: HeaderNavOptions | null
		content?: { plugins?: unknown[] }
	}

	if (config.headerNav === undefined || config.headerNav === null) {
		return
	}

	if (config.docs !== undefined) {
		return
	}

	try {
		(pageContext as PageContextServer & { headerNav?: DocsHeaderNavItem[] }).headerNav
			= await resolveHeaderNav(config.headerNav, config.content?.plugins ?? [])
	}
	catch {
		// 顶栏数据取不到不该阻断页面渲染，LayoutNav 会退回空渲染
	}
}
