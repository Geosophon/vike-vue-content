import { describe, expect, it } from 'vitest'
import type { ComarkElement } from 'comark'
import { MD_LINK_MARKER_ATTR } from '@vike-vue-content/query'
import type { ContentEntry } from '@vike-vue-content/shared/types'

import { resolveDocsPageOptions } from '../../config/options'
import { mapContentEntryPath } from '../paths'

function makeEntry(body: unknown): ContentEntry {
  return {
    id: 'docs/agent/index.md',
    collection: 'docs',
    path: '/docs/agent',
    stem: 'docs/agent/index',
    title: 'Agent',
    body,
    rawbody: '',
    frontmatter: {},
    meta: {},
  }
}

describe('mapContentEntryPath', () => {
  const options = resolveDocsPageOptions({ collection: 'docs' }, 'test', '/guide')

  it('remaps marked md links from collection base to docs base and strips marker', () => {
    const body = {
      nodes: [
        ['p', {}, ['a', { href: '/docs/agent/基础设置#标题', [MD_LINK_MARKER_ATTR]: '' }, '基础设置']],
      ],
      frontmatter: {},
      meta: {},
    }
    const mapped = mapContentEntryPath(makeEntry(body), options)
    const a = ((mapped.body as { nodes: ComarkElement[] }).nodes[0][2]) as ComarkElement

    expect(mapped.path).toBe('/guide/agent')
    expect(a[1].href).toBe('/guide/agent/基础设置#标题')
    expect(MD_LINK_MARKER_ATTR in a[1]).toBe(false)
  })

  it('leaves unmarked links untouched', () => {
    const body = {
      nodes: [['a', { href: '/docs/manual' }, 'manual']],
      frontmatter: {},
      meta: {},
    }
    const mapped = mapContentEntryPath(makeEntry(body), options)
    const a = (mapped.body as { nodes: ComarkElement[] }).nodes[0]
    expect(a[1].href).toBe('/docs/manual')
  })

  it('does not mutate the cached entry body', () => {
    const body = {
      nodes: [['a', { href: '/docs/x', [MD_LINK_MARKER_ATTR]: '' }, 'x']],
      frontmatter: {},
      meta: {},
    }
    const entry = makeEntry(body)
    mapContentEntryPath(entry, options)
    const a = (entry.body as { nodes: ComarkElement[] }).nodes[0]
    expect(a[1].href).toBe('/docs/x')
    expect(MD_LINK_MARKER_ATTR in a[1]).toBe(true)
  })
})
