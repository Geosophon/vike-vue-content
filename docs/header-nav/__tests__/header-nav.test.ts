import { describe, expect, it } from 'vitest'
import type { ContentNavigationItem } from '@vike-vue-content/shared/types'

import { buildHeaderNav, buildHeaderNavItem } from '../index'

function item(overrides: Partial<ContentNavigationItem> & { path: string }): ContentNavigationItem {
	return {
		title: overrides.path,
		...overrides,
	} as ContentNavigationItem
}

describe('buildHeaderNavItem', () => {
	it('只保留 header.enable === true 的目录', () => {
		const result = buildHeaderNav([
			item({ path: '/guide', header: { enable: true } }),
			item({ path: '/components', header: { enable: true } }),
			item({ path: '/about' }),
		])

		expect(result.map(entry => entry.path)).toEqual(['/guide', '/components'])
	})

	it('header.label 覆盖展示标题', () => {
		const result = buildHeaderNav([
			item({ path: '/guide', title: 'Guide', header: { enable: true, label: '指南' } }),
		])

		expect(result[0]?.title).toBe('指南')
		expect(result[0]?.matchPath).toBe('/guide')
	})

	it('navigation.hidden 的目录被整体剔除', () => {
		const result = buildHeaderNav([
			item({ path: '/guide', header: { enable: true }, navigation: { hidden: true } }),
		])

		expect(result).toEqual([])
	})

	it('navigation.flatten 的目录被剔除，但保留下级', () => {
		const result = buildHeaderNav([
			item({
				path: '/guide',
				header: { enable: true },
				navigation: { flatten: true },
				children: [
					item({ path: '/guide/intro', header: { enable: true } }),
				],
			}),
		])

		expect(result.map(entry => entry.path)).toEqual(['/guide/intro'])
	})

	it('父级没开 header.enable 时，开启的子级上浮到顶层', () => {
		const result = buildHeaderNav([
			item({
				path: '/guide',
				children: [
					item({ path: '/guide/advanced', header: { enable: true } }),
				],
			}),
		])

		expect(result).toHaveLength(1)
		expect(result[0]?.path).toBe('/guide/advanced')
	})

	it('开启的父级带开启的子级时，构建出 children 树', () => {
		const result = buildHeaderNav([
			item({
				path: '/guide',
				header: { enable: true },
				children: [
					item({ path: '/guide/advanced', header: { enable: true } }),
					item({ path: '/guide/plain' }),
				],
			}),
		])

		expect(result).toHaveLength(1)
		expect(result[0]?.children?.map(child => child.path)).toEqual(['/guide/advanced'])
	})

	it('没有 children 时不带多余的 children 字段', () => {
		const result = buildHeaderNavItem(item({ path: '/guide', header: { enable: true } }))

		expect(result[0]).not.toHaveProperty('children')
	})
})
