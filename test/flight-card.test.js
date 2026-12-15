import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderFlightCard } from '../app/js/flight-card.js'

const origin = { uid: 'SVO', caption: 'Шереметьево' }
const connection = { uid: 'AMS', caption: 'Схипхол' }
const destination = { uid: 'LCY', caption: 'Лондон-Сити' }

const firstSegment = {
  departureAirport: origin,
  departureCity: { caption: 'Москва' },
  departureDate: '2020-12-31T22:30:00',
  arrivalAirport: connection,
  arrivalCity: { caption: 'Амстердам' },
  arrivalDate: '2020-12-31T23:50:00',
}

const lastSegment = {
  departureAirport: connection,
  departureCity: { caption: 'Амстердам' },
  departureDate: '2021-01-01T00:15:00',
  arrivalAirport: destination,
  arrivalDate: '2021-01-01T01:10:00',
}

const inboundSegment = {
  departureAirport: destination,
  departureDate: '2021-01-02T10:00:00',
  arrivalAirport: origin,
  arrivalCity: { caption: 'Москва' },
  arrivalDate: '2021-01-02T15:00:00',
}

const ticket = {
  flight: {
    carrier: { airlineCode: 'SU', caption: 'Аэрофлот' },
    price: { total: { amount: '1000' } },
    legs: [
      { duration: 280, segments: [firstSegment, lastSegment] },
      { duration: 180, segments: [inboundSegment] },
    ],
  },
}

test('показывает конечный аэропорт и сохраняет название аэропорта при отсутствии города', () => {
  const html = renderFlightCard(ticket)
  assert.match(html, /body-ticket__right-header">Лондон-Сити<span>\(LCY\)/)
  assert.match(html, /body-ticket__left-header">Лондон-Сити<span>\(LCY\)/)
  assert.doesNotMatch(html, /Схипхол/)
  assert.match(html, /1 пересадка/)
  assert.match(html, /без пересадок/)
})

test('показывает местные даты, дни недели и длительность при смене года', () => {
  const completeTicket = structuredClone(ticket)
  completeTicket.flight.legs[1].segments[0].departureCity = { caption: 'Лондон' }
  const html = renderFlightCard(completeTicket)
  assert.match(html, /22:30<span>31 дек\. ЧТ/)
  assert.match(html, /01:10<span>01 янв\. ПТ/)
  assert.match(html, /4 ч 40 мин/)
  assert.match(html, /3 ч 0 мин/)
})
