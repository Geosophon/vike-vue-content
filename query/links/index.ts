import type { ComarkElement, ComarkNode, ComarkTree } from 'comark'

export const MD_LINK_MARKER_ATTR = 'data-vvc-md-link'

/**
 * 把正文中的相对 `.md` 链接（如 `./1.基础设置.md#hash`）改写成
 * collection 路由绝对路径（如 `/docs/agent/基础设置#hash`），
 * 并打上 MD_LINK_MARKER_ATTR 标记供 docs 层做 base 重映射。
 */
export function rewriteRelativeMarkdownLinks(tree: ComarkTree, relPath: string): ComarkTree {
  const baseSegments = toPosix(relPath).split('/').filter(Boolean).slice(0, -1)

  return {
    ...tree,
    nodes: tree.nodes.map((node) => rewriteNode(node, baseSegments)),
  }
}

function rewriteNode(node: ComarkNode, baseSegments: string[]): ComarkNode {
  if (typeof node === 'string' || !Array.isArray(node) || typeof node[0] !== 'string') {
    return node
  }

  const [tag, attributes, ...children] = node as ComarkElement
  const nextChildren = children.map((child) => rewriteNode(child, baseSegments))

  if (tag !== 'a' || typeof attributes?.href !== 'string') {
    return [tag, attributes, ...nextChildren]
  }

  const rewritten = resolveRelativeMarkdownHref(attributes.href, baseSegments)
  if (rewritten === null) {
    return [tag, attributes, ...nextChildren]
  }

  return [tag, { ...attributes, href: rewritten, [MD_LINK_MARKER_ATTR]: '' }, ...nextChildren]
}

/** 非相对 md 链接返回 null（保持原样）。 */
function resolveRelativeMarkdownHref(href: string, baseSegments: string[]): string | null {
  if (!href || href.startsWith('/') || href.startsWith('#') || href.startsWith('?')) {
    return null
  }
  // 带协议（http:、mailto: 等）或协议相对地址视为外链
  if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith('//')) {
    return null
  }

  const suffixIndex = href.search(/[#?]/)
  const pathPart = suffixIndex === -1 ? href : href.slice(0, suffixIndex)
  const suffix = suffixIndex === -1 ? '' : href.slice(suffixIndex)

  if (!/\.md$/i.test(pathPart)) {
    return null
  }

  const segments = [...baseSegments]
  for (const segment of safeDecodeURI(pathPart).split('/')) {
    if (!segment || segment === '.') {
      continue
    }
    if (segment === '..') {
      if (!segments.length) {
        // 越出 content 根目录，不改写
        return null
      }
      segments.pop()
      continue
    }
    segments.push(segment)
  }

  const routeSegments = segments
    .map((segment, index) => {
      const withoutExt = index === segments.length - 1
        ? segment.replace(/\.md$/i, '')
        : segment
      return withoutExt.replace(/^\d+\./, '')
    })
    .filter(Boolean)

  if (routeSegments[routeSegments.length - 1]?.toLowerCase() === 'index') {
    routeSegments.pop()
  }

  return `/${routeSegments.join('/')}${suffix}`
}

function safeDecodeURI(value: string): string {
  try {
    return decodeURI(value)
  } catch {
    return value
  }
}

function toPosix(value: string): string {
  return value.replace(/\\/g, '/')
}
