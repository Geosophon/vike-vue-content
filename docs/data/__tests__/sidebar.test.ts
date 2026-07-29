import { describe, expect, it } from 'vitest'
import type { ContentNavigationItem } from '@vike-vue-content/shared/types'
import {
	resolveSidebarNavigation,
	findDeepestSidebarBranch,
	matchesNavigationScope,
	unwrapSidebarBranch,
} from '../sidebar'

function dir(
	path: string,
	title: string,
	children: ContentNavigationItem[],
	opts?: { header?: { enable?: boolean; label?: string }; navigation?: Record<string, unknown> },
): ContentNavigationItem {
	return {
		title,
		path,
		page: false,
		children,
		...(opts?.header ? { header: opts.header } : {}),
		...(opts?.navigation ? { navigation: opts.navigation } : {}),
	}
}

function page(path: string, title: string): ContentNavigationItem {
	return { title, path }
}

describe('matchesNavigationScope', () => {
	it('root path matches everything', () => {
		expect(matchesNavigationScope('/', '/anything')).toBe(true)
		expect(matchesNavigationScope('/', '/')).toBe(true)
	})

	it('exact path matches', () => {
		expect(matchesNavigationScope('/guide', '/guide')).toBe(true)
	})

	it('prefix path matches children', () => {
		expect(matchesNavigationScope('/guide', '/guide/routing')).toBe(true)
		expect(matchesNavigationScope('/guide', '/guide/routing/deep')).toBe(true)
	})

	it('non-matching paths', () => {
		expect(matchesNavigationScope('/guide', '/components')).toBe(false)
		expect(matchesNavigationScope('/guide', '/guides')).toBe(false)
	})
})

describe('unwrapSidebarBranch', () => {
	it('unwraps directory with children', () => {
		const item = dir('/guide', 'Guide', [page('/guide/routing', 'Routing')])
		expect(unwrapSidebarBranch(item)).toEqual(item.children)
	})

	it('wraps page item as array', () => {
		const item = page('/guide/routing', 'Routing')
		expect(unwrapSidebarBranch(item)).toEqual([item])
	})

	it('wraps directory without children as array', () => {
		const item: ContentNavigationItem = { title: 'Empty', path: '/empty', page: false }
		expect(unwrapSidebarBranch(item)).toEqual([item])
	})
})

describe('findDeepestSidebarBranch', () => {
	it('returns null when matching child is a leaf page (caller falls back)', () => {
		const item = dir('/guide', 'Guide', [
			page('/guide/routing', 'Routing'),
			page('/guide/frontmatter', 'Frontmatter'),
		])
		const result = findDeepestSidebarBranch(item, '/guide/routing')
		expect(result).toBeNull()
	})

	it('drills into child directory with header.enable', () => {
		const subDir = dir('/guide/advanced', 'Advanced', [
			page('/guide/advanced/topic1', 'Topic 1'),
		], { header: { enable: true } })

		const guide = dir('/guide', 'Guide', [
			page('/guide/routing', 'Routing'),
			subDir,
		], { header: { enable: true } })

		const result = findDeepestSidebarBranch(guide, '/guide/advanced/topic1')
		expect(result).toBe(subDir)
	})

	it('stops at directory without header.enable', () => {
		const subDir = dir('/guide/content-config', 'Configure', [
			page('/guide/content-config/directory-navigation', 'Dir Nav'),
			page('/guide/content-config/redirects', 'Redirects'),
		])

		const guide = dir('/guide', 'Guide', [
			page('/guide/routing', 'Routing'),
			subDir,
		], { header: { enable: true } })

		const result = findDeepestSidebarBranch(guide, '/guide/content-config/directory-navigation')
		expect(result).toBeNull()
	})

	it('stops at nested directory without header.enable (devlog scenario)', () => {
		const llmProvider = dir('/devlog/architecture/llm-provider', 'LLM Provider', [
			page('/devlog/architecture/llm-provider/architecture-debt', 'Architecture Debt'),
			page('/devlog/architecture/llm-provider/data-flow', 'Data Flow'),
		])

		const architecture = dir('/devlog/architecture', 'Architecture', [
			llmProvider,
			dir('/devlog/architecture/agent-loop', 'Agent Loop', [
				page('/devlog/architecture/agent-loop/index', 'Agent Loop Index'),
			]),
		])

		const devlog = dir('/devlog', 'Devlog', [
			page('/devlog/autonomous-agent', 'Autonomous Agent'),
			architecture,
		], { header: { enable: true } })

		const result = findDeepestSidebarBranch(devlog, '/devlog/architecture/llm-provider/architecture-debt')
		expect(result).toBeNull()
	})

	it('returns item itself when no children match the path', () => {
		const guide = dir('/guide', 'Guide', [
			page('/guide/routing', 'Routing'),
			page('/guide/frontmatter', 'Frontmatter'),
		], { header: { enable: true } })

		const result = findDeepestSidebarBranch(guide, '/components/button')
		expect(result).toBe(guide)
	})
})

describe('resolveSidebarNavigation', () => {
	it('returns all items when no active root matches', () => {
		const items = [
			dir('/overview', 'Overview', [page('/overview/intro', 'Intro')], { header: { enable: true } }),
			dir('/guide', 'Guide', [page('/guide/routing', 'Routing')], { header: { enable: true } }),
		]
		const result = resolveSidebarNavigation(items, '/components/button')
		expect(result).toEqual(items)
	})

	it('returns all items when active root has no header.enable', () => {
		const items = [
			dir('/overview', 'Overview', [page('/overview/intro', 'Intro')], { header: { enable: true } }),
			dir('/guide', 'Guide', [page('/guide/routing', 'Routing')]),
		]
		const result = resolveSidebarNavigation(items, '/guide/routing')
		expect(result).toEqual(items)
	})

	it('unwraps to root children for flat pages', () => {
		const items = [
			dir('/guide', 'Guide', [
				page('/guide/routing', 'Routing'),
				page('/guide/frontmatter', 'Frontmatter'),
				page('/guide/markdown', 'Markdown'),
			], { header: { enable: true } }),
		]
		const result = resolveSidebarNavigation(items, '/guide/routing')
		expect(result).toHaveLength(3)
		expect(result[0].title).toBe('Routing')
		expect(result[1].title).toBe('Frontmatter')
		expect(result[2].title).toBe('Markdown')
	})

	it('drills into sub-directory with header.enable and unwraps', () => {
		const advanced = dir('/guide/advanced', 'Advanced', [
			page('/guide/advanced/topic1', 'Topic 1'),
			page('/guide/advanced/topic2', 'Topic 2'),
		], { header: { enable: true } })

		const items = [
			dir('/guide', 'Guide', [
				page('/guide/routing', 'Routing'),
				advanced,
			], { header: { enable: true } }),
		]

		const result = resolveSidebarNavigation(items, '/guide/advanced/topic1')
		expect(result).toHaveLength(2)
		expect(result[0].title).toBe('Topic 1')
		expect(result[1].title).toBe('Topic 2')
	})

	it('stays at root when sub-directory lacks header.enable (content-config scenario)', () => {
		const contentConfig = dir('/guide/content-config', 'Configure', [
			page('/guide/content-config/directory-navigation', 'Dir Nav'),
			page('/guide/content-config/header-navigation', 'Header Nav'),
			page('/guide/content-config/redirects', 'Redirects'),
		])

		const guide = dir('/guide', 'Guide', [
			page('/guide/routing', 'Routing'),
			page('/guide/frontmatter', 'Frontmatter'),
			page('/guide/markdown', 'Markdown'),
			contentConfig,
			page('/guide/theme', 'Theme'),
		], { header: { enable: true } })

		const items = [guide]

		const result = resolveSidebarNavigation(items, '/guide/content-config/directory-navigation')
		expect(result).toHaveLength(5)
		expect(result.map(i => i.title)).toEqual([
			'Routing', 'Frontmatter', 'Markdown', 'Configure', 'Theme',
		])
	})

	it('stays at root for deeply nested path without header.enable (devlog scenario)', () => {
		const llmProvider = dir('/devlog/architecture/llm-provider', 'LLM Provider', [
			page('/devlog/architecture/llm-provider/architecture-debt', 'Architecture Debt'),
			page('/devlog/architecture/llm-provider/data-flow', 'Data Flow'),
			page('/devlog/architecture/llm-provider/hermes-provider', 'Hermes Provider'),
		])

		const agentLoop = dir('/devlog/architecture/agent-loop', 'Agent Loop', [
			page('/devlog/architecture/agent-loop/index', 'Agent Loop Index'),
		])

		const architecture = dir('/devlog/architecture', 'Architecture', [
			llmProvider,
			agentLoop,
		])

		const devlog = dir('/devlog', 'Devlog', [
			page('/devlog/autonomous-agent', 'Autonomous Agent'),
			architecture,
		], { header: { enable: true } })

		const items = [devlog]

		// Click "Architecture Debt" deep inside architecture/llm-provider
		const result = resolveSidebarNavigation(items, '/devlog/architecture/llm-provider/architecture-debt')
		expect(result).toHaveLength(2)
		expect(result[0].title).toBe('Autonomous Agent')
		expect(result[1].title).toBe('Architecture')
	})

	it('stays at root for architecture directory level (no header.enable)', () => {
		const architecture = dir('/devlog/architecture', 'Architecture', [
			dir('/devlog/architecture/llm-provider', 'LLM Provider', [
				page('/devlog/architecture/llm-provider/index', 'LLM Index'),
			]),
		])

		const devlog = dir('/devlog', 'Devlog', [
			page('/devlog/autonomous-agent', 'Autonomous Agent'),
			architecture,
		], { header: { enable: true } })

		const result = resolveSidebarNavigation([devlog], '/devlog/architecture/index')
		expect(result).toHaveLength(2)
		expect(result.map(i => i.title)).toEqual(['Autonomous Agent', 'Architecture'])
	})

	it('handles multiple top-level items, picking the correct active root', () => {
		const overview = dir('/overview', 'Overview', [
			page('/overview/intro', 'Intro'),
			page('/overview/getting-started', 'Getting Started'),
		], { header: { enable: true } })

		const guide = dir('/guide', 'Guide', [
			page('/guide/routing', 'Routing'),
			page('/guide/frontmatter', 'Frontmatter'),
		], { header: { enable: true } })

		const components = dir('/components', 'Components', [
			page('/components/button', 'Button'),
		], { header: { enable: true } })

		const items = [overview, guide, components]

		const resultGuide = resolveSidebarNavigation(items, '/guide/routing')
		expect(resultGuide).toHaveLength(2)
		expect(resultGuide[0].title).toBe('Routing')

		const resultComp = resolveSidebarNavigation(items, '/components/button')
		expect(resultComp).toHaveLength(1)
		expect(resultComp[0].title).toBe('Button')
	})

	it('root path "/" matches everything', () => {
		const items = [
			dir('/', 'Root', [
				page('/intro', 'Intro'),
				page('/guide', 'Guide'),
			], { header: { enable: true } }),
		]
		const result = resolveSidebarNavigation(items, '/intro')
		expect(result).toHaveLength(2)
	})
})
