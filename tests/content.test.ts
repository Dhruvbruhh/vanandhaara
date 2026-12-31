import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'

const root = join(import.meta.dirname, '..'), dir = join(root, 'src/content')
const files = readdirSync(dir, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.json'))
const read = (f: string) => JSON.parse(readFileSync(join(dir, f), 'utf8'))
const facts = JSON.parse(readFileSync(join(root, 'research/facts.json'), 'utf8')) as { id: string; url: string; status: string; confidence: string; note?: string }[]
const media = read('media.json') as { id: string; file?: string; published: boolean; clip?: string; rights: string; sourceUrl: string }[]
const walk = (v: unknown, see: (key: string, value: unknown, owner: any) => void): void => {
  if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { see(k, x, v); walk(x, see) }
}

test('every fact id used in content exists', () => {
  const known = new Set(facts.map((f) => f.id))
  assert.equal(known.size, facts.length, 'duplicate fact id')
  for (const f of files) walk(read(f), (k, v) => { if (k === 'facts') for (const id of v as string[]) assert.ok(known.has(id), `${f}: unknown fact "${id}"`) })
})
test('every fact has a source, and every conflict says why', () => {
  for (const f of facts) { assert.match(f.url, /^https:\/\//, f.id); assert.ok(f.confidence && f.status, f.id); if (f.status === 'conflict') assert.ok(f.note, f.id) }
})
test('every photo in use is published, on disk and has rights recorded', () => {
  const ok = new Map(media.filter((m) => m.published).map((m) => [m.id, m]))
  for (const m of ok.values()) { assert.ok(m.file && existsSync(join(dir, m.file)), m.id); assert.ok(m.rights && m.sourceUrl, m.id) }
  for (const f of files) walk(read(f), (k, v) => { for (const id of k === 'media' || k === 'image' ? [v] : k === 'photos' ? v as string[] : []) assert.ok(ok.has(id as string), `${f}: photo "${id}"`) })
})
test('every clip is on disk', () => {
  for (const m of media) if (m.clip) assert.ok(existsSync(join(root, 'public', m.clip)), m.id)
})
test('components hold no house facts', () => {
  const src = join(root, 'src')
  const code = readdirSync(src, { recursive: true, encoding: 'utf8' }).filter((f) => /\.(astro|tsx?)$/.test(f))
  for (const f of code) assert.doesNotMatch(readFileSync(join(src, f), 'utf8'), /6500|99019|gmail|Nagarahole|Bopanna|Kutta|₹/, f)
})
test('internal links point at pages that exist', () => {
  const pages = new Set(['/', ...readdirSync(join(dir, 'pages')).map((f) => `/${f.replace('.json', '')}`)])
  for (const f of files) walk(read(f), (k, v) => { if (k === 'href' && String(v).startsWith('/')) assert.ok(pages.has(String(v).split(/[?#]/)[0]!), `${f}: ${v}`) })
})
