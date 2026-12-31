/** The only door between the pages and the content. Components never read files or collections themselves. */
import { getCollection, getEntry, type CollectionEntry, type CollectionKey } from 'astro:content'
import { PUBLIC_ENQUIRY_EMAIL, PUBLIC_SITE_MODE, PUBLIC_WHATSAPP_NUMBER } from 'astro:env/client'
import { money } from './money.ts'

export const prototype = PUBLIC_SITE_MODE === 'prototype'

type Data<K extends CollectionKey> = CollectionEntry<K>['data']
export type Item<K extends CollectionKey> = Data<K> & { id: string }
export type Section = Data<'pages'>['sections'][number]
export type SectionOf<T extends Section['type']> = Extract<Section, { type: T }>

const raw = async <K extends CollectionKey>(name: K): Promise<Data<K>> => {
  const [entry] = await getCollection(name)
  if (!entry) throw new Error(`Missing content: ${name}`)
  return entry.data as Data<K>
}

/** Copy can say {rate}, {rooms} or {guests}, so a changed setting changes every sentence that mentions it. */
let words: Promise<Record<string, string>> | undefined
const vocabulary = () => words ??= (async () => {
  const [pricing, booking, brand, contact] = await Promise.all([raw('pricing'), raw('booking'), raw('brand'), raw('contact')])
  return {
    rate: money(pricing.fromRate, pricing), rooms: String(booking.rooms), guests: String(booking.maxGuests), childUnder: String(booking.childUnder),
    name: brand.name, place: brand.place, hosts: brand.hosts, phone: contact.phoneLabel, email: contact.email
  }
})()

const fill = <T>(value: T, dict: Record<string, string>): T => {
  if (typeof value === 'string') return value.replace(/\{(\w+)\}/g, (_, key: string) => {
    if (!(key in dict)) throw new Error(`Unknown word {${key}} in content`)
    return dict[key]!
  }) as T
  if (Array.isArray(value)) return value.map((v) => fill(v, dict)) as T
  if (value && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fill(v, dict)])) as T
  }
  return value
}

export const one = async <K extends CollectionKey>(name: K) => fill(await raw(name), await vocabulary())
export const list = async <K extends CollectionKey>(name: K): Promise<Item<K>[]> => {
  const dict = await vocabulary()
  return (await getCollection(name)).map((e) => ({ ...fill(e.data, dict), id: e.id }) as Item<K>)
    .sort((a, b) => ('order' in a && 'order' in b ? Number(a.order) - Number(b.order) : 0))
}

export const contact = async () => {
  const c = await one('contact')
  return { ...c, whatsapp: PUBLIC_WHATSAPP_NUMBER || c.whatsapp, email: PUBLIC_ENQUIRY_EMAIL || c.email }
}

/** Rooms in the owner's order. A room still to be confirmed appears in the prototype only. */
export const rooms = async () => (await list('rooms')).filter((r) => prototype || !r.toConfirm)

export const photo = async (ref: { id: string }) => {
  const entry = await getEntry('media', ref.id)
  if (!entry?.data.published || !entry.data.file) throw new Error(`Photo "${ref.id}" is not in the published media list`)
  return { ...entry.data, file: entry.data.file, id: entry.id }
}
export const photos = async () => (await list('media')).filter((m) => m.published && m.file)
