import type { ContentNavigationItem } from '@vike-vue-content/shared/types'

export function resolveSidebarNavigation(
	items: ContentNavigationItem[],
	requestedPath: string,
): ContentNavigationItem[] {
	const activeRoot = items.find((item) => matchesNavigationScope(item.path, requestedPath))
	if (!activeRoot) {
		return items
	}

	if (activeRoot.header?.enable !== true) {
		return items
	}

	return unwrapSidebarBranch(findDeepestSidebarBranch(activeRoot, requestedPath) ?? activeRoot)
}

export function matchesNavigationScope(itemPath: string, targetPath: string): boolean {
	if (itemPath === '/') {
		return true
	}

	return targetPath === itemPath || targetPath.startsWith(`${itemPath}/`)
}

export function findDeepestSidebarBranch(
	item: ContentNavigationItem,
	requestedPath: string,
): ContentNavigationItem | null {
	for (const child of item.children ?? []) {
		if (!matchesNavigationScope(child.path, requestedPath)) {
			continue
		}

		if (child.children?.length && child.header?.enable !== true) {
			return null
		}

		const descendant = findDeepestSidebarBranch(child, requestedPath)
		return descendant ?? (child.children?.length ? child : null)
	}

	return item.children?.length ? item : null
}

export function unwrapSidebarBranch(item: ContentNavigationItem): ContentNavigationItem[] {
	if (item.children?.length) {
		return item.children
	}

	return [item]
}
