import type { MarkdownDocument } from 'comark'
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

/**
 * `headerNav` 配置：让任意页面（不只 docs 页）获得「content 中
 * `header.enable: true` 的目录」这份顶栏数据。
 */
export type HeaderNavOptions = {
	/** content 下的集合名，默认 `docs` */
	collection?: string
	/** 内容根目录，默认 `content` */
	contentDir?: string
	/** 集合路径映射到的站点路由前缀，默认 `/docs` */
	base?: string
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
	parsedSources?: Record<string, MarkdownDocument>
}
