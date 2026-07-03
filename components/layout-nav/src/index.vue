<template>
	<nav v-if="items.length" class="vvc-layout-nav" aria-label="Primary">
		<ul class="vvc-layout-nav-root">
			<LayoutNavNode
				v-for="item in items"
				:key="item.matchPath ?? item.path"
				:item="item"
				:current-path="currentPath"
			/>
		</ul>
	</nav>

	<div v-if="items.length" class="vvc-layout-nav-mobile">
		<button
			type="button"
			class="vvc-layout-nav-mobile-trigger"
			aria-label="Open navigation"
			:aria-expanded="isMobileOpen"
			@click="isMobileOpen = true"
		>
			<svg viewBox="0 0 16 16" width="18" height="18" fill="currentColor" aria-hidden="true">
				<path d="M2 3h12a1 1 0 0 1 0 2H2a1 1 0 1 1 0-2zm0 4h12a1 1 0 0 1 0 2H2a1 1 0 0 1 0-2zm0 4h12a1 1 0 0 1 0 2H2a1 1 0 0 1 0-2z" />
			</svg>
		</button>

		<Drawer v-model:open="isMobileOpen" direction="left" width="min(22rem, 86vw)">
			<div class="vvc-layout-nav-mobile-header">
				<span class="vvc-layout-nav-mobile-title">Menu</span>
				<button
					type="button"
					class="vvc-layout-nav-mobile-close"
					aria-label="Close navigation"
					@click="isMobileOpen = false"
				>
					<svg viewBox="0 0 16 16" width="20" height="20" fill="currentColor" aria-hidden="true">
						<path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z" />
					</svg>
				</button>
			</div>

			<nav class="vvc-layout-nav-mobile-panel" aria-label="Primary">
				<ul class="vvc-layout-nav-mobile-list">
					<LayoutNavMobileNode
						v-for="item in items"
						:key="item.matchPath ?? item.path"
						:item="item"
						:current-path="currentPath"
						@navigate="isMobileOpen = false"
					/>
				</ul>
			</nav>
		</Drawer>
	</div>
</template>

<script lang="ts" setup>
import { ref, watch } from 'vue'
import Drawer from '@vike-vue-content/components/drawer'
import LayoutNavNode from './LayoutNavNode.vue'
import LayoutNavMobileNode from './LayoutNavMobileNode.vue'
import { props as dprops } from './ctx'

const props = defineProps(dprops)
const isMobileOpen = ref(false)

watch(() => props.currentPath, () => {
	isMobileOpen.value = false
})
</script>

<style>
.vvc-layout-nav {
	min-width: 0;
	flex: 1;
}

.vvc-layout-nav-root {
	display: flex;
	align-items: center;
	gap: 0.25rem;
	min-width: 0;
	margin: 0;
	padding: 0;
	list-style: none;
}

.vvc-layout-nav-mobile {
	display: none;
}

.vvc-layout-nav-mobile-trigger,
.vvc-layout-nav-mobile-close {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	background: none;
	border: none;
	border-radius: calc(var(--radius, 0.25rem) + 0.125rem);
	color: var(--color-text-muted, #64748b);
	cursor: pointer;
	transition: background-color 0.18s ease, color 0.18s ease;
}

.vvc-layout-nav-mobile-trigger {
	padding: 0.5rem;
}

.vvc-layout-nav-mobile-trigger:hover,
.vvc-layout-nav-mobile-close:hover {
	background-color: var(--color-surface-elevated, #f1f5f9);
	color: var(--color-text, #0f172a);
}

.vvc-layout-nav-mobile-header {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 0.75rem;
	min-height: 3.5rem;
	padding: 0.875rem 1rem;
	border-bottom: 1px solid var(--color-border, #e2e8f0);
}

.vvc-layout-nav-mobile-title {
	font-size: 0.875rem;
	font-weight: 600;
	color: var(--color-text, #0f172a);
}

.vvc-layout-nav-mobile-close {
	padding: 0.25rem;
}

.vvc-layout-nav-mobile-panel {
	padding: 0.75rem;
}

.vvc-layout-nav-mobile-list {
	display: flex;
	flex-direction: column;
	gap: 0.25rem;
	margin: 0;
	padding: 0;
	list-style: none;
}

@media (max-width: 768px) {
	.vvc-layout-nav {
		display: none;
	}

	.vvc-layout-nav-mobile {
		display: flex;
		align-items: center;
	}
}
</style>
