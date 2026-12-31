# Vanandhaara redesign prototype

A design prototype for [Vanandhaara](https://vanandhaara.com/), a homestay in Kutta, South Coorg.
It is not the official website. It asks search engines to stay away and says so on every page.

## Run it

```
npm install
npm run dev      # local copy at http://localhost:4321
npm test         # enquiry rules and content checks
npm run build    # type check, then static files in dist/
```

Needs Node 22.12 or newer. There are no secrets.

## Change the content

Nothing about the house is written in a component. Edit these files instead.

| To change | Edit |
|---|---|
| Phone, email, social links | `src/content/settings/contact.json` |
| Prices | `src/content/settings/pricing.json` |
| Guest limits, sold-out dates | `src/content/settings/booking.json` |
| A room | `src/content/rooms/<room>.json` (a new file makes a new page) |
| Which sections a page has, and their order | `src/content/pages/<page>.json` |
| Photos | `src/content/media.json` and `src/assets/photos` |
| Menu, search titles | `src/content/settings/navigation.json`, `seo.json` |

`{rate}`, `{rooms}`, `{guests}` and `{hosts}` inside any text are filled from the settings.
`src/content.config.ts` checks every file at build time. A mistake stops the build and names the file.
To move to a CMS, replace the loaders in that file. Pages and components stay as they are.

## How an enquiry works

The house takes direct bookings only, with no online payment, so this site does the same.
The form checks the details, then opens WhatsApp or an email with the message filled in. The guest presses send.
Nothing is stored and there is no server. Every step says that an enquiry is not a confirmed booking.

## Going live

Set `PUBLIC_SITE_MODE=live` and `PUBLIC_SITE_URL`. That removes the ribbon and the "Owner to confirm" tags,
hides the unfinished sixth room, allows search engines and adds hotel data for them. First settle the open questions with the owner.

## Documents

- Sourced facts: `research/facts.json`
- [Asset manifest](docs/VANANDHAARA_ASSET_MANIFEST.md)
- [Design system](docs/VANANDHAARA_DESIGN_SYSTEM.md)
