---
title: LayoutNav
description: Header navigation component with nested menus and a mobile drawer.
---

# LayoutNav

A header navigation component for rendering the docs header tree.

```ts
import { LayoutNav } from 'vike-vue-content/components/layout-nav'
```

Internally it:

- renders a horizontal navigation bar with flyout children on desktop
- renders a menu button and drawer navigation on mobile
- uses `<Link>` so the site base prefix is handled automatically

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `items` | `LayoutNavItem[]` | auto from `pageContext.data.headerNav` | Header navigation items, with optional nested `children`. |
| `currentPath` | `string` | auto from `pageContext.urlPathname` (base-stripped) | Current path used to highlight the active item. |

`LayoutNavItem` has this shape:

```ts
type LayoutNavItem = {
  title: string
  path: string
  matchPath?: string
  children?: LayoutNavItem[]
}
```

## Usage

The simplest case — `LayoutNav` reads `headerNav` and derives `currentPath` internally:

```vue
<script setup>
import { LayoutNav } from 'vike-vue-content/components/layout-nav'
</script>

<template>
  <LayoutNav />
</template>
```

Pass `items` or `current-path` explicitly only when you need to override the defaults (e.g. a filtered nav or a custom path-matching strategy).

## When to use it

- you've marked top-level header sections in `.config.yml` via `header.enable`
- you want the built-in header navigation UI instead of writing your own dropdown or drawer
- you want desktop and mobile to share the same navigation data

## Behavior

- renders nothing when there are no items
- recursively renders nested children via `children`
- automatically closes the mobile drawer after navigation
- automatically strips the site base prefix from the current path for active-state matching

If you want a fully custom header UI, you can consume the same `pageContext.data.headerNav` data described in [Directory Config & Redirects](/en-US/guide/content-config).
