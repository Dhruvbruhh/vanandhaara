/** After the shadcn/ui Calendar, which wraps React Day Picker. Here it wears the site's own colours and fills the form's two date fields. */
import { useEffect, useState } from 'react'
import { DayPicker, type DateRange } from 'react-day-picker'
import { today } from '../lib/enquiry'
import 'react-day-picker/style.css'
import './Calendar.css'

interface Props { from: string; to: string; timeZone: string; soldOut: { from: string; to: string }[]; maxNights: number; soldOutNote: string }
const local = (iso: string) => new Date(`${iso}T00:00:00`)
const iso = (d: Date) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
const input = (id: string) => document.getElementById(id) as HTMLInputElement

export default function Calendar({ from, to, timeZone, soldOut, maxNights, soldOutNote }: Props) {
  const [range, setRange] = useState<DateRange>()
  const [month, setMonth] = useState(() => local(today(timeZone)))
  const [wide, setWide] = useState(false)
  useEffect(() => {
    const form = input(from).form!
    const read = (e?: Event) => {
      const a = input(from).value, b = input(to).value
      setRange(a ? { from: local(a), to: b > a ? local(b) : undefined } : undefined)
      // Dates that came from the fields or the address bar turn the page to them. Clicks in the calendar do not.
      if (a && (!e || e.type === 'dates' || e.isTrusted)) setMonth(local(a))
    }
    const media = matchMedia('(min-width: 82rem)')
    const size = () => setWide(media.matches)
    read(); size()
    form.addEventListener('input', read); form.addEventListener('dates', read); media.addEventListener('change', size)
    return () => { form.removeEventListener('input', read); form.removeEventListener('dates', read); media.removeEventListener('change', size) }
  }, [])
  const choose = (next?: DateRange) => {
    const values = [next?.from ? iso(next.from) : '', next?.to ? iso(next.to) : '']
    ;[from, to].forEach((id, i) => { input(id).value = values[i]!; input(id).dispatchEvent(new Event('input', { bubbles: true })) })
  }
  const start = local(today(timeZone))
  return (
    <div className="calendar">
      <DayPicker mode="range" min={1} max={maxNights} weekStartsOn={1} numberOfMonths={wide ? 2 : 1} selected={range} onSelect={choose}
        month={month} onMonthChange={setMonth} startMonth={start} disabled={{ before: start }}
        modifiers={{ sold: soldOut.map((s) => ({ from: local(s.from), to: local(s.to) })) }} modifiersClassNames={{ sold: 'sold' }}
        labels={{ labelDayButton: (d, m) => `${d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}${m.sold ? ', sold out' : ''}${m.selected ? ', chosen' : ''}` }} />
      {soldOut.length > 0 && <p><s>12</s> {soldOutNote}</p>}
    </div>
  )
}
