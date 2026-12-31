import { defineConfig, envField } from 'astro/config'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'

const host = process.env.PUBLIC_SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
  || 'http://localhost:4321'

export default defineConfig({
  site: host,
  trailingSlash: 'never',
  devToolbar: { enabled: false },
  build: { format: 'file' },
  integrations: [react(), sitemap()],
  env: {
    schema: {
      // "prototype" hides the site from search engines and shows what the owner still has to confirm.
      PUBLIC_SITE_MODE: envField.enum({ context: 'client', access: 'public', values: ['prototype', 'live'], default: 'prototype' }),
      // Optional overrides, so a test deployment need not message the real house.
      PUBLIC_WHATSAPP_NUMBER: envField.string({ context: 'client', access: 'public', optional: true }),
      PUBLIC_ENQUIRY_EMAIL: envField.string({ context: 'client', access: 'public', optional: true })
    }
  }
})
