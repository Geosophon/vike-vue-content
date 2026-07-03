export interface LayoutNavItem {
	title: string
	path: string
	matchPath?: string
	children?: LayoutNavItem[]
}
