import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { check, clashes, mailUrl, messageText, nights, roomsNeeded, startingCost, today, whatsappUrl, type Enquiry } from '../src/lib/enquiry.ts'

const json = (n: string) => JSON.parse(readFileSync(new URL(`../src/content/settings/${n}.json`, import.meta.url), 'utf8'))
const rules = json('booking'), rate = json('pricing')
const now = '2027-02-01'
const good: Enquiry = { checkIn: '2027-02-10', checkOut: '2027-02-12', adults: 2, children: 0, rooms: 1, room: '', name: 'Asha', phone: '+91 98765 43210', email: '', message: '' }
const errors = (change: Partial<Enquiry>) => Object.keys(check({ ...good, ...change }, rules, now))

test('a complete enquiry passes', () => assert.deepEqual(errors({}), []))
test('dates', () => {
  assert.deepEqual(errors({ checkIn: '' }), ['checkIn'])
  assert.deepEqual(errors({ checkIn: '2027-01-31' }), ['checkIn'])
  assert.deepEqual(errors({ checkIn: now }), [])
  assert.deepEqual(errors({ checkOut: '2027-02-10' }), ['checkOut'])
  assert.deepEqual(errors({ checkIn: '2027-02-31' }), ['checkIn'])
  assert.deepEqual(errors({ checkOut: '2027-04-30' }), ['checkOut'])
  assert.equal(nights('2027-02-27', '2027-03-02'), 3)
})
test('room and house limits', () => {
  assert.deepEqual(errors({ adults: 4 }), ['rooms'])
  assert.deepEqual(errors({ adults: 3, children: 1 }), [])
  assert.deepEqual(errors({ adults: 2, children: 3 }), ['rooms'])
  assert.deepEqual(errors({ adults: 18, children: 4, rooms: 6 }), ['adults'])
  assert.deepEqual(errors({ adults: 0 }), ['adults'])
  assert.deepEqual(errors({ rooms: 7 }), ['rooms'])
  assert.deepEqual(errors({ adults: NaN, rooms: 1.5 }), ['adults', 'rooms'])
  assert.equal(roomsNeeded(15, 6, rules), 6)
  assert.equal(roomsNeeded(19, 0, rules), 0)
})
test('contact details', () => {
  assert.deepEqual(errors({ name: ' ', phone: '12345', email: 'a@b' }), ['name', 'phone', 'email'])
  assert.deepEqual(errors({ phone: 'call me 9876543210' }), ['phone'])
})
test('sold-out nights: leaving on the first sold-out day is fine', () => {
  assert.equal(clashes({ checkIn: '2026-12-23', checkOut: '2026-12-25' }, rules).length, 0)
  assert.equal(clashes({ checkIn: '2026-12-24', checkOut: '2026-12-26' }, rules).length, 1)
  assert.equal(clashes({ checkIn: '2027-01-17', checkOut: '2027-01-18' }, rules).length, 1)
  assert.equal(clashes({ checkIn: '2027-01-18', checkOut: '2027-01-19' }, rules).length, 0)
})
test('a price is shown only when every night has a published rate', () => {
  assert.equal(startingCost({ ...good, rooms: 2 }, rate), 2 * 2 * rate.fromRate)
  assert.equal(startingCost({ ...good, checkIn: '2027-03-31', checkOut: '2027-04-01' }, rate), rate.fromRate)
  assert.equal(startingCost({ ...good, checkIn: '2027-03-31', checkOut: '2027-04-02' }, rate), null)
})
test('today follows the house, not the visitor', () => assert.equal(today('Asia/Kolkata', new Date('2027-01-01T20:00:00Z')), '2027-01-02'))
test('messages keep every character the guest typed', () => {
  const text = messageText({ ...good, message: 'Vegan & nut-free? 100% #1\nThanks' }, 'Vanandhaara')
  assert.equal(new URL(whatsappUrl('919901928080', text)).searchParams.get('text'), text)
  assert.equal(decodeURIComponent(mailUrl('a@b.in', 'Hi & bye', text).split('body=')[1]!), text)
})
