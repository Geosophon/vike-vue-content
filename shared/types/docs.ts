import type { ComarkTree } from 'comark'
import type { ContentEntry, ContentNavigationItem } from './content'

export type DocsPageOptions = {
	collection?: string
	contentDir?: string
	demosDir?: string
	title?: string
	searchIndex?: boolean
	lang?: string
}

export type ResolvedDocsPageOptions = {
	base: string
	collection: string
	collectionBase: string
	contentDir: string
	demosDir: string
	title: string
	searchIndex: boolean
}

export type DocsHeaderNavItem = {
	title: string
	path: string
	matchPath: string
	children?: DocsHeaderNavItem[]
}

export type DocsPageData = {
	docsBase: string
	demosDir: string
	title: string
	page: ContentEntry | null
	navigation: ContentNavigationItem[]
	headerNav: DocsHeaderNavItem[]
	prev: ContentNavigationItem | null
	next: ContentNavigationItem | null
	requestedPath: string
	parsedSources?: Record<string, ComarkTree>
}
