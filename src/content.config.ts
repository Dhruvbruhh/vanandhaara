import { defineCollection, reference } from 'astro:content'
import { file, glob } from 'astro/loaders'
import { z } from 'astro/zod'

// To move to a CMS, swap a collection's loader. The schemas and everything that reads them stay.

/** Ids from research/facts.json that back this entry. */
const facts = z.array(z.string()).default([])
/** Set while the owner has not confirmed something. Shown in prototype mode only. */
const toConfirm = z.string().optional()
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const link = z.object({ label: z.string(), href: z.string() })
const theme = z.enum(['dusk', 'night', 'morning', 'day', 'ochre'])

const one = <S extends z.ZodType>(name: string, schema: S) =>
  defineCollection({ loader: glob({ pattern: `${name}.json`, base: './src/content/settings' }), schema })
/** Entries come back sorted by id, so each one carries its place in the list. */
const list = <S extends z.ZodRawShape>(name: string, schema: z.ZodObject<S>) =>
  defineCollection({ loader: file(`src/content/${name}.json`), schema: schema.extend({ order: z.number() }) })

const base = { theme: theme.default('morning'), ridge: z.boolean().default(false), anchor: z.string().optional(), title: z.string().optional(), text: z.array(z.string()).default([]) }
const frames = z.array(z.object({ media: reference('media'), title: z.string(), text: z.string().optional() })).min(2)
const section = z.discriminatedUnion('type', [
  z.object({ ...base, type: z.literal('hero'), title: z.string(), media: reference('media'), dateBar: z.boolean().default(false) }),
  z.object({ ...base, type: z.literal('heading'), title: z.string() }),
  z.object({ ...base, type: z.literal('photo'), media: reference('media') }),
  z.object({ ...base, type: z.literal('evening'), frames }),
  z.object({ ...base, type: z.literal('seasons'), title: z.string(), frames }),
  z.object({ ...base, type: z.literal('prints'), title: z.string(), photos: z.array(reference('media')).min(3), hint: z.string() }),
  z.object({ ...base, type: z.literal('split'), media: reference('media'), side: z.enum(['left', 'right']).default('right'), link: link.optional() }),
  z.object({ ...base, type: z.literal('roomIndex') }),
  z.object({ ...base, type: z.literal('roomList') }),
  z.object({ ...base, type: z.literal('distances') }),
  z.object({ ...base, type: z.literal('activities'), place: z.enum(['house', 'nearby']) }),
  z.object({ ...base, type: z.literal('rates') }),
  z.object({ ...base, type: z.literal('amenities') }),
  z.object({ ...base, type: z.literal('reviews'), only: z.array(reference('testimonials')).optional() }),
  z.object({ ...base, type: z.literal('faqs'), topics: z.array(z.string()).optional() }),
  z.object({ ...base, type: z.literal('wall'), title: z.string() }),
  z.object({ ...base, type: z.literal('gallery') }),
  z.object({ ...base, type: z.literal('map'), media: reference('media') }),
  z.object({ ...base, type: z.literal('contact') }),
  z.object({ ...base, type: z.literal('enquiry'), soldOutNote: z.string() })
])

export const collections = {
  brand: one('brand', z.object({ name: z.string(), kind: z.string(), place: z.string(), tagline: z.string(), hosts: z.string(), footer: z.string(), facts })),
  contact: one('contact', z.object({
    phone: z.string(), phoneLabel: z.string(), whatsapp: z.string().regex(/^\d{10,15}$/), email: z.email(),
    address: z.object({ locality: z.string(), region: z.string(), country: z.string(), countryCode: z.string().length(2) }),
    geo: z.object({ lat: z.number(), lng: z.number() }), mapQuery: z.string(),
    social: z.array(link), facts, toConfirm
  })),
  pricing: one('pricing', z.object({
    currency: z.string().length(3), locale: z.string(), fromRate: z.number().positive(), adultsInRate: z.number().int(),
    peakMonths: z.array(z.number().int().min(1).max(12)),
    lines: z.array(z.object({ label: z.string(), value: z.string(), facts, toConfirm }))
  })),
  booking: one('booking', z.object({
    rooms: z.number().int(), maxGuests: z.number().int(), maxAdultsPerRoom: z.number().int(), maxPeoplePerRoom: z.number().int(), childUnder: z.number().int(),
    timeZone: z.string(), maxNights: z.number().int(),
    soldOut: z.array(z.object({ from: isoDate, to: isoDate })),
    promise: z.string(), facts, toConfirm
  })),
  navigation: one('navigation', z.object({ main: z.array(link), action: link, footer: z.array(link) })),
  seo: one('seo', z.object({ titleSuffix: z.string(), description: z.string(), image: reference('media'), language: z.string() })),
  media: defineCollection({
    loader: file('src/content/media.json'),
    schema: ({ image }) => z.object({
      file: image().optional(), category: z.string(), alt: z.string(), focus: z.string(), published: z.boolean(),
      sourceUrl: z.url(), sourcePage: z.url(), sourceTitle: z.string(), quality: z.string(), rights: z.string(), credit: z.string(),
      // Set on free library photos. The licence asks for the credit to be shown next to the photo.
      licence: z.object({ name: z.string(), url: z.url() }).optional(),
      // Where a library photo was taken, so nobody takes it for the house.
      taken: z.string().optional(),
      // The part of the photo that stands before the sky, as a see-through picture of the same shape.
      front: image().optional(),
      clip: z.string().regex(/^\/clips\/[\w-]+\.mp4$/).optional(),
      // Outline of the water in the photo, in percent, for the ripple.
      water: z.string().optional()
    }).refine((m) => !m.published || m.file, 'A published photo needs a file').refine((m) => !m.licence || m.taken, 'A library photo must say where it was taken')
  }),
  rooms: defineCollection({
    loader: glob({ pattern: '*.json', base: './src/content/rooms' }),
    schema: z.object({ order: z.number(), name: z.string(), line: z.string(), text: z.array(z.string()), photos: z.array(reference('media')), facts, toConfirm })
  }),
  roomBasics: list('roomBasics', z.object({ text: z.string(), facts })),
  amenities: list('amenities', z.object({ name: z.string(), detail: z.string().optional(), facts })),
  activities: list('activities', z.object({
    name: z.string(), place: z.enum(['house', 'nearby']), text: z.string().optional(), minutes: z.number().optional(), km: z.number().optional(), seasonal: z.boolean().default(false), media: reference('media'), facts, toConfirm
  })),
  faqs: list('faqs', z.object({ topic: z.string(), question: z.string(), answer: z.string(), facts, toConfirm })),
  testimonials: list('testimonials', z.object({ quote: z.string(), name: z.string(), source: z.string(), date: z.string().optional(), url: z.url(), linked: z.boolean().default(false) })),
  ratings: list('ratings', z.object({ site: z.string(), score: z.number(), outOf: z.number(), count: z.number().int(), checked: isoDate, url: z.url(), facts })),
  gallery: list('gallery', z.object({ label: z.string(), categories: z.array(z.string()) })),
  pages: defineCollection({
    loader: glob({ pattern: '*.json', base: './src/content/pages' }),
    schema: z.object({ title: z.string(), description: z.string(), image: reference('media').optional(), sections: z.array(section) })
  })
}
