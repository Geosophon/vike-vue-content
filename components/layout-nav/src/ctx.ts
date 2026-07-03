import type { PropType } from 'vue'
import type { LayoutNavItem } from './types'

export const props = {
	items: {
		type: Array as PropType<LayoutNavItem[]>,
		default: () => []
	},
	currentPath: {
		type: String,
		default: ''
	}
}

export const emits = {}
