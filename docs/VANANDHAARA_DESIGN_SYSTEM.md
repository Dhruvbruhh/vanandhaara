# Design system

## The idea

The page follows one stay: dusk on arrival, night, morning, day. Each part of the day is a colour theme.
People come here for the hour when the light goes, and the best photos already show it.

## Colour

Sampled from photos of the house. Tokens are in `src/styles/global.css`.

| Theme | Background | From | Text contrast | Quiet text | Button text |
|---|---|---|---|---|---|
| dusk | `#2f2c49` | evening sky over the terrace | 12.0 | 8.5 | 10.0 |
| night | `#101c31` | sky above the lit pool | 15.2 | 9.8 | 10.0 |
| morning | `#eef2f1` | mist | 13.3 | 6.3 | 7.3 |
| day | `#21402f` | coffee leaf | 10.4 | 7.2 | 10.0 |
| ochre | `#e0a63f` | painted wall | 7.7 | 5.4 | 7.3 |

Calculated with the WCAG formula. 4.5 is the usual minimum for text. Buttons use lamp glow `#f4bd8b` on dark and floor red `#9c321d` on light.

## Type

Gambarino for headings and Satoshi for text, both from Fontshare and served from the site itself.
Gambarino is tall and narrow, so a long headline can be large and still fit. It stays upright and calm beside the brush lettering of the logo.
It has one weight. Never set it bold: the browser would fake it. Size sets the order of headings.
Satoshi has no rupee sign. That one glyph comes from Anek Latin (`rupee.woff2`).

## Logo

The house's own logo, redrawn as vector from the 1440 px original on vanandhaara.com. Files are in `src/assets/brand`.

| File | Use |
|---|---|
| `logo.svg` | On light backgrounds. Colours as in the original |
| `logo-reversed.svg` | On dark backgrounds: lettering, birds and trademark sign light, circle faint |
| `lettering.svg` | Lettering and leaf only. The footer uses it as a window onto the terrace view |

The reversed version is ours. The client should approve it, or send their own if they have one.

## The one memorable thing

The line between sections is the real hill crest, traced from the terrace photo. The photo at the top fades into the page colour through its own sky.

## Layout

- Text sits on the left and lines stay short (`--measure`).
- Section shapes change with their content: full photo, split, list, price table, timeline.
- No cards with matching icons, no pill labels, no badges.

## Motion

The hill crest is the one shape that moves things. Photos climb up from behind it, and each evening photo rises over the last.

| Where | What it does | Made with |
|---|---|---|
| Home, top | The light drops once when the page opens | CSS |
| Home, evening | Three photos rise over each other along the hill line as you scroll | GSAP ScrollTrigger |
| Home, pool | The water, and only the water, ripples under the mouse | React Bits, Ripple Distortion (ogl) |
| Home and Things to do, distances | The road draws itself and each stop appears when the road gets there | GSAP ScrollTrigger |
| Side photos and the coffee months | Rise once along the hill line. Three have a silent clip with a pause button | GSAP, `Clip.astro` |
| About, posted pictures | A pile of prints to drag, tap or step through with the arrow keys | React Bits, Stack (motion) |
| Gallery, top | A tilted wall of drifting photos, with a button to hold it still | React Bits, Drift Wall |
| Room pages | Photos to swipe | Embla, the engine under the shadcn/ui Carousel |
| Enquiry form | Date range calendar that strikes out sold-out nights | React Day Picker, the engine under the shadcn/ui Calendar |
| Footer | The house name is a window onto the terrace view | CSS, after React Bits, Masked Heading |

- Copied component code is in `src/components/vendor`, with a note of what was changed.
- The ripple loads only where there is a mouse. Clips load only when they come on screen, and wait for a tap when data saving is on.
- Visitors who ask their device for less motion get still photos in normal page order.
- Lenis was left out because it takes over normal scrolling. 21st.dev could not be read by program.
- The photo outline for the ripple is the `water` value in `media.json`. A new pool photo needs a new outline, or none.

## Do not

- Add a colour that is not in a photo of the house.
- Write a price, phone number or room name in a component. A test fails if you do.
- Describe the house beyond what `research/facts.json` supports.
