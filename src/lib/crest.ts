/** Hill crest traced by hand from the owner's terrace photo, on a 1440 by 110 field. */
export const crest = '0 28 90 22 160 8 260 8 360 22 460 38 520 42 580 14 620 16 680 38 720 46 770 36 840 18 900 17 950 0 975 20 1030 32 1100 38 1120 48 1210 60 1320 68 1380 72 1440 98'
const n = crest.split(' ').map(Number)
const pct = (v: number, whole: number) => `${(v * 100 / whole).toFixed(2)}%`
/** The same crest as a clip-path. Moving --rise from 100% to -10% lets a picture climb up from behind the hills. */
export const cut = `polygon(${n.flatMap((x, i) => i % 2 ? [] : [`${pct(x, 1440)} calc(var(--rise) + ${pct(n[i + 1] ?? 0, 1100)})`]).join(',')},100% 101%,0 101%)`
