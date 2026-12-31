/** Enquiry rules. No page code here, so they can be tested alone. Dates are YYYY-MM-DD, which compare as text. */
export interface Enquiry {
  checkIn: string; checkOut: string; adults: number; children: number; rooms: number; room: string
  name: string; phone: string; email: string; message: string
}
export interface Rules {
  rooms: number; maxGuests: number; maxAdultsPerRoom: number; maxPeoplePerRoom: number; childUnder: number; maxNights: number; timeZone: string
  soldOut: { from: string; to: string }[]
}
export interface Rate { fromRate: number; adultsInRate: number; peakMonths: number[] }
export type Errors = Partial<Record<keyof Enquiry, string>>

const DAY = 86_400_000
const at = (d: string) => Date.parse(`${d}T00:00:00Z`)
const realDate = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(at(d)) && new Date(at(d)).toISOString().startsWith(d)
export const addDays = (d: string, n: number) => new Date(at(d) + n * DAY).toISOString().slice(0, 10)
export const nights = (from: string, to: string) => realDate(from) && realDate(to) ? Math.round((at(to) - at(from)) / DAY) : 0
/** Today at the house, wherever the guest is. */
export const today = (timeZone: string, now = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
export const showDate = (d: string) => new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(at(d))
export const plural = (n: number, word: string, many = `${word}s`) => `${n} ${n === 1 ? word : many}`

/** Fewest rooms that hold this party, or 0 when the house cannot. */
export const roomsNeeded = (adults: number, children: number, r: Rules) => {
  const need = Math.max(Math.ceil(adults / r.maxAdultsPerRoom), Math.ceil((adults + children) / r.maxPeoplePerRoom), 1)
  return adults + children > r.maxGuests || need > r.rooms ? 0 : need
}

export function check(e: Enquiry, r: Rules, now = today(r.timeZone)): Errors {
  const errors: Errors = {}
  if (!realDate(e.checkIn)) errors.checkIn = 'Choose a check-in date.'
  else if (e.checkIn < now) errors.checkIn = 'Check-in is in the past. Choose today or later.'
  if (!realDate(e.checkOut)) errors.checkOut = 'Choose a check-out date.'
  else if (realDate(e.checkIn) && e.checkOut <= e.checkIn) errors.checkOut = 'Check-out must be after check-in.'
  else if (nights(e.checkIn, e.checkOut) > r.maxNights) errors.checkOut = `For stays over ${r.maxNights} nights, please call the house.`

  const whole = (n: number, min: number) => Number.isInteger(n) && n >= min
  if (!whole(e.adults, 1)) errors.adults = 'At least one adult has to stay.'
  if (!whole(e.children, 0)) errors.children = 'Enter 0 or more.'
  if (!whole(e.rooms, 1) || e.rooms > r.rooms) errors.rooms = `Choose 1 to ${r.rooms} rooms.`
  if (!errors.adults && !errors.children && !errors.rooms) {
    const need = roomsNeeded(e.adults, e.children, r)
    if (!need) errors.adults = `The house sleeps ${r.maxGuests} guests at most, with up to ${r.maxAdultsPerRoom} adults in a room.`
    else if (e.rooms < need) errors.rooms = `This party needs at least ${plural(need, 'room')}. A room holds ${r.maxAdultsPerRoom} adults and 1 child, or 2 adults and 2 children.`
    else if (e.rooms > e.adults) errors.rooms = 'Each room needs at least one adult.'
  }

  if (!e.name.trim()) errors.name = 'Tell the house who is asking.'
  const digits = e.phone.replace(/\D/g, '')
  if (!/^\+?[\d\s()-]+$/.test(e.phone.trim()) || digits.length < 10 || digits.length > 15) errors.phone = 'Enter a phone number with at least 10 digits.'
  if (e.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.email.trim())) errors.email = 'This email address looks incomplete.'
  return errors
}

/** Sold-out ranges this stay touches. `to` is the last sold-out night. */
export const clashes = (e: Pick<Enquiry, 'checkIn' | 'checkOut'>, r: Rules) =>
  nights(e.checkIn, e.checkOut) > 0 ? r.soldOut.filter((s) => e.checkIn <= s.to && e.checkOut > s.from) : []

/** Lowest possible room cost, or null when a night falls in a month with higher, unpublished rates. */
export function startingCost(e: Enquiry, rate: Rate): number | null {
  const n = nights(e.checkIn, e.checkOut)
  if (n < 1) return null
  for (let i = 0; i < n; i++) if (rate.peakMonths.includes(Number(addDays(e.checkIn, i).slice(5, 7)))) return null
  return n * e.rooms * rate.fromRate
}

export function summary(e: Enquiry): [string, string][] {
  const rows: [string, string][] = [
    ['Check-in', showDate(e.checkIn)], ['Check-out', showDate(e.checkOut)], ['Nights', String(nights(e.checkIn, e.checkOut))],
    ['Guests', plural(e.adults, 'adult') + (e.children ? `, ${plural(e.children, 'child', 'children')}` : '')],
    ['Rooms', String(e.rooms)], ['Room preference', e.room || 'No preference'], ['Name', e.name.trim()], ['Phone', e.phone.trim()]
  ]
  if (e.email.trim()) rows.push(['Email', e.email.trim()])
  if (e.message.trim()) rows.push(['Message', e.message.trim()])
  return rows
}
export const messageText = (e: Enquiry, house: string) => `Enquiry for ${house}\n\n${summary(e).map(([k, v]) => `${k}: ${v}`).join('\n')}\n\nPlease tell me if these dates are free and what the stay would cost.`
export const whatsappUrl = (number: string, text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`
export const mailUrl = (to: string, subject: string, text: string) => `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`
