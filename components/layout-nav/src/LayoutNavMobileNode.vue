<template>
	<li class="vvc-layout-nav-mobile-node">
		<div class="vvc-layout-nav-mobile-row">
			<Link
				:href="item.path"
				class="vvc-layout-nav-mobile-link"
				:class="{ 'is-active': isActive }"
				data-vike="false"
				@click="emit('navigate')"
			>
				{{ item.title }}
			</Link>

			<button
				v-if="hasChildren"
				type="button"
				class="vvc-layout-nav-mobile-toggle"
				:class="{ 'is-open': isOpen }"
				:aria-expanded="isOpen"
				aria-label="Toggle section"
				@click="isOpen = !isOpen"
			>
				<svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
					<path
						d="M4.75 6.5 8 9.75l3.25-3.25"
						stroke="currentColor"
						stroke-width="1.6"
						stroke-linecap="round"
						stroke-linejoin="round"
					/>
				</svg>
			</button>
		</div>

		<Transition name="vvc-layout-nav-mobile-children">
			<ul v-if="hasChildren && isOpen" class="vvc-layout-nav-mobile-children">
				<LayoutNavMobileNode
					v-for="child in item.children"
					:key="child.matchPath ?? child.path"
					:item="child"
					:current-path="currentPath"
					@navigate="emit('navigate')"
				/>
			</ul>
		</Transition>
	</li>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue'
import { Link } from '@vike-vue-content/components/link'
import type { LayoutNavItem } from './types'

defineOptions({
	name: 'LayoutNavMobileNode',
})

const props = defineProps<{
	item: LayoutNavItem
	currentPath: string
}>()

const emit = defineEmits<{
	navigate: []
}>()

function isPathActive(path: string, currentPath: string): boolean {
	return currentPath === path || currentPath.startsWith(`${path}/`)
}

function branchHasActiveItem(item: LayoutNavItem, currentPath: string): boolean {
	const matchPath = item.matchPath ?? item.path

	if (isPathActive(matchPath, currentPath)) {
		return true
	}

	return item.children?.some((child) => branchHasActiveItem(child, currentPath)) ?? false
}

const hasChildren = computed(() => Boolean(props.item.children?.length))
const matchPath = computed(() => props.item.matchPath ?? props.item.path)
const isActive = computed(() => isPathActive(matchPath.value, props.currentPath))
const hasActiveChild = computed(() => (
	props.item.children?.some((child) => branchHasActiveItem(child, props.currentPath)) ?? false
))
const isOpen = ref(isActive.value || hasActiveChild.value)

watch([isActive, hasActiveChild], ([active, activeChild]) => {
	if (active || activeChild) {
		isOpen.value = true
	}
})
</script>

<style>
.vvc-layout-nav-mobile-node {
	list-style: none;
}

.vvc-layout-nav-mobile-row {
	display: grid;
	grid-template-columns: minmax(0, 1fr) auto;
	gap: 0.375rem;
	align-items: center;
}

.vvc-layout-nav-mobile-link,
.vvc-layout-nav-mobile-toggle {
	border-radius: calc(var(--radius, 0.25rem) + 0.125rem);
	transition: background-color 0.18s ease, color 0.18s ease, transform 0.18s ease;
}

.vvc-layout-nav-mobile-link {
	display: flex;
	align-items: center;
	min-height: 2.75rem;
	padding: 0.625rem 0.875rem;
	color: var(--color-text-muted, #64748b);
	text-decoration: none;
}

.vvc-layout-nav-mobile-link:hover {
	background-color: var(--color-surface-elevated, #f1f5f9);
	color: var(--color-text, #0f172a);
}

.vvc-layout-nav-mobile-link.is-active {
	background-color: color-mix(in srgb, var(--color-primary, #3b82f6) 12%, var(--color-bg, #fff));
	box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--color-primary, #3b82f6) 24%, transparent);
	color: var(--color-primary, #3b82f6);
	font-weight: 600;
}

.vvc-layout-nav-mobile-toggle {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	width: 2.75rem;
	height: 2.75rem;
	background: none;
	border: none;
	color: var(--color-text-dimmed, #94a3b8);
	cursor: pointer;
}

.vvc-layout-nav-mobile-toggle:hover {
	background-color: var(--color-surface-elevated, #f1f5f9);
	color: var(--color-text, #0f172a);
}

.vvc-layout-nav-mobile-toggle.is-open svg {
	transform: rotate(180deg);
}

.vvc-layout-nav-mobile-children {
	margin: 0.25rem 0 0;
	padding: 0.125rem 0 0.125rem 0.875rem;
	list-style: none;
	border-left: 1px solid var(--color-border, #e2e8f0);
}

.vvc-layout-nav-mobile-children .vvc-layout-nav-mobile-node + .vvc-layout-nav-mobile-node {
	margin-top: 0.25rem;
}

.vvc-layout-nav-mobile-children-enter-active,
.vvc-layout-nav-mobile-children-leave-active {
	transition: opacity 0.18s ease, transform 0.18s ease;
}

.vvc-layout-nav-mobile-children-enter-from,
.vvc-layout-nav-mobile-children-leave-to {
	opacity: 0;
	transform: translateY(-4px);
}
</style>
