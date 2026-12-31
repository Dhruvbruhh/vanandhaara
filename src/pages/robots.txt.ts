import type { APIRoute } from 'astro'
import { prototype } from '../lib/content'
export const GET: APIRoute = ({ site }) =>
  new Response(prototype ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\nSitemap: ${new URL('sitemap-index.xml', site)}\n`)
