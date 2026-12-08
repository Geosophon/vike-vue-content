import {
	configureContentPlugins,
	getContentIndex,
	parseDemoSources,
} from '@vike-vue-content/query'
import type { DocsPageData } from '@vike-vue-content/shared/types'
import path from 'node:path'
import type { PageContextServer } from 'vike/types'
import { sourcesByDir } from 'virtual:vvc-demo-sources'

import { resolveDocsPageOptions } from '../config/options'
import { getDocsRouteBaseFromRouteParams } from '../route'
import { buildHeaderNav } from '../header-nav'
import {
	mapContentEntryPath,
	mapNavigationItem,
	mapNavigationTree,
	resolveNavigationItems,
	toCollectionPath,
} from '../utils/paths'
import { resolveSidebarNavigation } from './sidebar'

export type { DocsPageData } from '@vike-vue-content/shared/types'
export { buildHeaderNav, buildHeaderNavItem, resolveHeaderNav } from '../header-nav'

export async function data(pageContext: PageContextServer): Promise<DocsPageData> {
	const docsBase = getDocsRouteBaseFromRouteParams(pageContext.routeParams)
	const options = resolveServerDocsOptions(readDocsConfig(pageContext.config), docsBase)
	const plugins = readContentPlugins(pageContext.config)
	const requestedPath = pageContext.routeParams.path ?? options.base
	const collectionPath = toCollectionPath(requestedPath, options)

	configureContentPlugins(plugins)
	const index = await getContentIndex(options.contentDir)

	const page = index.getByPath(collectionPath) ?? null
	const navigation = index.getNavigationTree(options.collection)
	const [prevRaw, nextRaw] = index.getSurroundings(options.collection, collectionPath)
	const title = page?.title ?? options.title

	const mappedNavigation = mapNavigationTree(navigation, options)
	const resolvedNavigation = resolveNavigationItems(mappedNavigation, requestedPath)
	const headerNav = buildHeaderNav(mappedNavigation)
	const sidebarNavigation = resolveSidebarNavigation(resolvedNavigation, requestedPath)

	// Parse demo sources through the same Comark pipeline
	const dirSources = sourcesByDir[options.demosDir] ?? {}
	const parsedSources = Object.keys(dirSources).length > 0
		? await parseDemoSources(dirSources)
		: {}

	return {
		docsBase: options.base,
		demosDir: options.demosDir,
		title,
		page: page ? mapContentEntryPath(page, options) : null,
		navigation: sidebarNavigation,
		headerNav,
		prev: mapNavigationItem(prevRaw, options),
		next: mapNavigationItem(nextRaw, options),
		requestedPath,
		parsedSources,
	}
}

export default data

function resolveServerDocsOptions(value: unknown, docsBase: string) {
	const options = resolveDocsPageOptions(value, 'pageContext.config.docs', docsBase)
	return {
		...options,
		contentDir: path.isAbsolute(options.contentDir)
			? options.contentDir
			: path.join(process.cwd(), options.contentDir),
	}
}

function readDocsConfig(config: PageContextServer['config']): unknown {
	return (config as { docs?: unknown }).docs
}

function readContentPlugins(config: PageContextServer['config']): unknown[] {
	const content = (config as { content?: { plugins?: unknown[] } }).content
	return content?.plugins ?? []
}
