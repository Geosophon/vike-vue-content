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
</template>

<script lang="ts" setup>
import LayoutNavNode from './LayoutNavNode.vue'
import { props as dprops, emits } from './ctx'

const props = defineProps(dprops)
const emit = defineEmits(emits)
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

@media (max-width: 768px) {
	.vvc-layout-nav {
		display: none;
	}
}
</style>
