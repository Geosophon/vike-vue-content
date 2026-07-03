<template>
	<li
		class="vvc-layout-nav-node"
		:class="{
			'vvc-layout-nav-node--nested': depth > 0,
			'vvc-layout-nav-node--branch': hasChildren,
		}"
	>
		<Link
			:href="item.path"
			class="vvc-layout-nav-link"
			:class="{ 'is-active': isActive, 'has-children': hasChildren }"
			data-vike="false"
		>
			{{ item.title }}
			<svg
				v-if="hasChildren"
				class="vvc-layout-nav-caret"
				viewBox="0 0 16 16"
				width="14"
				height="14"
				fill="none"
				aria-hidden="true"
			>
				<path
					d="M4.75 6.5 8 9.75l3.25-3.25"
					stroke="currentColor"
					stroke-width="1.6"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
			</svg>
		</Link>

		<div v-if="hasChildren" class="vvc-layout-nav-panel">
			<ul class="vvc-layout-nav-list">
				<LayoutNavNode
					v-for="child in item.children"
					:key="child.matchPath ?? child.path"
					:item="child"
					:current-path="currentPath"
					:depth="depth + 1"
				/>
			</ul>
		</div>
	</li>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { Link } from '@vike-vue-content/components/link'
import type { LayoutNavItem } from './types'

defineOptions({
	name: 'LayoutNavNode',
})

const props = defineProps<{
	item: LayoutNavItem
	currentPath: string
	depth?: number
}>()

const depth = computed(() => props.depth ?? 0)
const hasChildren = computed(() => Boolean(props.item.children?.length))
const matchPath = computed(() => props.item.matchPath ?? props.item.path)
const isActive = computed(() => (
	props.currentPath === matchPath.value
	|| props.currentPath.startsWith(`${matchPath.value}/`)
))
</script>

<style>
.vvc-layout-nav-node {
	position: relative;
	list-style: none;
	--vvc-layout-nav-radius: var(--radius, 0.25rem);
	--vvc-layout-nav-pill-radius: calc(var(--vvc-layout-nav-radius) + 999px);
}

.vvc-layout-nav-link {
	display: flex;
	align-items: center;
	gap: 0.35rem;
	min-height: 2.25rem;
	padding: 0.5rem 0.75rem;
	border-radius: var(--vvc-layout-nav-pill-radius);
	color: var(--color-text-muted, #64748b);
	text-decoration: none;
	white-space: nowrap;
	transition: color 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease;
}

.vvc-layout-nav-link.has-children {
	padding-right: 0.65rem;
}

.vvc-layout-nav-link:hover {
	color: var(--color-text, #0f172a);
	background-color: var(--color-surface-elevated, #f1f5f9);
}

.vvc-layout-nav-link.is-active {
	color: var(--color-primary, #3b82f6);
	background-color: color-mix(in srgb, var(--color-primary, #3b82f6) 12%, var(--color-bg, #fff));
	box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--color-primary, #3b82f6) 24%, transparent);
	font-weight: 600;
}

.vvc-layout-nav-link.is-active .vvc-layout-nav-caret {
	color: var(--color-primary, #3b82f6);
}

.vvc-layout-nav-caret {
	color: var(--color-text-dimmed, #94a3b8);
	flex: none;
	transition: transform 0.18s ease;
}

.vvc-layout-nav-panel {
	position: absolute;
	top: 100%;
	left: 0;
	z-index: 80;
	min-width: 14rem;
	padding-top: 0.45rem;
	opacity: 0;
	visibility: hidden;
	transform: translateY(6px);
	pointer-events: none;
	transition: opacity 0.18s ease, transform 0.18s ease, visibility 0.18s ease;
}

.vvc-layout-nav-list {
	margin: 0;
	padding: 0.35rem;
	list-style: none;
	border: 1px solid var(--color-border, #e2e8f0);
	border-radius: var(--vvc-layout-nav-radius);
	background-color: var(--color-bg, #fff);
	box-shadow: 0 12px 28px rgba(15, 23, 42, 0.12);
}

.vvc-layout-nav-node--nested > .vvc-layout-nav-panel {
	top: -0.35rem;
	left: 100%;
	padding-top: 0;
	padding-left: 0.45rem;
	transform: translateX(6px);
}

.vvc-layout-nav-node--nested > .vvc-layout-nav-link {
	min-height: 2.25rem;
	padding: 0.5rem 0.75rem;
	border-radius: var(--vvc-layout-nav-radius);
}

.vvc-layout-nav-node:hover > .vvc-layout-nav-panel,
.vvc-layout-nav-node:focus-within > .vvc-layout-nav-panel {
	opacity: 1;
	visibility: visible;
	pointer-events: auto;
	transform: translate(0, 0);
}

.vvc-layout-nav-node:hover > .vvc-layout-nav-link .vvc-layout-nav-caret,
.vvc-layout-nav-node:focus-within > .vvc-layout-nav-link .vvc-layout-nav-caret {
	transform: rotate(180deg);
}

.vvc-layout-nav-node--nested > .vvc-layout-nav-link .vvc-layout-nav-caret {
	transform: rotate(-90deg);
}

.vvc-layout-nav-node--nested:hover > .vvc-layout-nav-link .vvc-layout-nav-caret,
.vvc-layout-nav-node--nested:focus-within > .vvc-layout-nav-link .vvc-layout-nav-caret {
	transform: rotate(-90deg);
}
</style>
