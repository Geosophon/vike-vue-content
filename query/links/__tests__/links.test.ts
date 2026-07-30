import { describe, expect, it } from 'vitest'
import type { ComarkElement, ComarkTree } from 'comark'

import { MD_LINK_MARKER_ATTR, rewriteRelativeMarkdownLinks } from '../index'

function tree(...nodes: ComarkTree['nodes']): ComarkTree {
  return { nodes, frontmatter: {}, meta: {} }
}

function link(href: string): ComarkElement {
  return ['a', { href }, 'text']
}

function rewrite(href: string, relPath = 'docs/agent/index.md'): ComarkElement {
  const result = rewriteRelativeMarkdownLinks(tree(link(href)), relPath)
  return result.nodes[0] as ComarkElement
}

describe('rewriteRelativeMarkdownLinks', () => {
  it('rewrites sibling md link with ordering prefix', () => {
    const node = rewrite('./1.基础设置.md')
    expect(node[1].href).toBe('/docs/agent/基础设置')
    expect(node[1][MD_LINK_MARKER_ATTR]).toBe('')
  })

  it('resolves relative to the source file directory for leaf files', () => {
    const node = rewrite('./4.知识库设置.md', 'docs/agent/3.智能体设置.md')
    expect(node[1].href).toBe('/docs/agent/知识库设置')
  })

  it('resolves parent directory links', () => {
    const node = rewrite('../chat/2.会话设置.md', 'docs/agent/index.md')
    expect(node[1].href).toBe('/docs/chat/会话设置')
  })

  it('collapses index.md to the directory route', () => {
    const node = rewrite('./sub/index.md')
    expect(node[1].href).toBe('/docs/agent/sub')
  })

  it('keeps hash and query suffixes', () => {
    expect(rewrite('./1.基础设置.md#标题')[1].href).toBe('/docs/agent/基础设置#标题')
    expect(rewrite('./1.基础设置.md?tab=a#b')[1].href).toBe('/docs/agent/基础设置?tab=a#b')
  })

  it('rewrites bare filename links', () => {
    const node = rewrite('2.会话设置.md')
    expect(node[1].href).toBe('/docs/agent/会话设置')
  })

  it('walks nested nodes', () => {
    const nested: ComarkElement = ['p', {}, ['strong', {}, link('./1.基础设置.md')]]
    const result = rewriteRelativeMarkdownLinks(tree(nested), 'docs/agent/index.md')
    const a = ((result.nodes[0] as ComarkElement)[2] as ComarkElement)[2] as ComarkElement
    expect(a[1].href).toBe('/docs/agent/基础设置')
  })

  it.each([
    'https://example.com/a.md',
    '//example.com/a.md',
    'mailto:a@b.com',
    '#anchor',
    '/docs/absolute.md',
    './image.png',
    './no-extension',
  ])('leaves %s untouched', (href) => {
    const node = rewrite(href)
    expect(node[1].href).toBe(href)
    expect(MD_LINK_MARKER_ATTR in node[1]).toBe(false)
  })

  it('leaves links escaping the content root untouched', () => {
    const node = rewrite('../../../outside.md', 'docs/agent/index.md')
    expect(node[1].href).toBe('../../../outside.md')
  })

  it('does not mutate the original tree', () => {
    const original = tree(link('./1.基础设置.md'))
    rewriteRelativeMarkdownLinks(original, 'docs/agent/index.md')
    expect((original.nodes[0] as ComarkElement)[1].href).toBe('./1.基础设置.md')
  })
})
