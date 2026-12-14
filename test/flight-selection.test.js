import assert from 'node:assert/strict'
import { test } from 'node:test'
import { selectFlights } from '../app/js/flight-selection.js'
import { readFlightFilters } from '../app/js/form.js'

function segment(departure, arrival) {
  return {
    departureDate: `2020-08-18T${departure}:00`,
    arrivalDate: `2020-08-18T${arrival}:00`,
  }
}

function ticket(id, amount, airlineCode, outbound, inbound, durations = [60, 120]) {
  return {
    id,
    flight: {
      price: { total: { amount } },
      carrier: { airlineCode },
      legs: [
        { duration: durations[0], segments: outbound },
        { duration: durations[1], segments: inbound },
      ],
    },
  }
}

const direct = ticket('direct', '1000', 'SU', [segment('08:00', '09:00')], [segment('14:00', '16:00')])
const outboundTransfer = ticket('outbound-transfer', '900', 'LO', [segment('08:00', '09:00'), segment('10:00', '12:00')], [segment('14:00', '15:00')], [240, 60])
const inboundTransfer = ticket('inbound-transfer', '12000', 'SU', [segment('08:00', '08:30')], [segment('14:00', '14:30'), segment('15:00', '15:30')], [30, 90])
const tickets = [direct, outboundTransfer, inboundTransfer]

test('сортирует билеты по возрастанию цены', () => {
  assert.deepEqual(selectFlights(tickets, { sort: 'priceAsc' }), [outboundTransfer, direct, inboundTransfer])
})

test('сортирует билеты по убыванию цены', () => {
  assert.deepEqual(selectFlights(tickets, { sort: 'priceDesc' }), [inboundTransfer, direct, outboundTransfer])
})

test('сортирует билеты по суммарному времени в пути туда и обратно для рейсов в пределах одного дня', () => {
  assert.deepEqual(selectFlights(tickets, { sort: 'bestTime' }), [inboundTransfer, direct, outboundTransfer])
})

test('исключает билеты с ценой на нижней границе и ниже неё', () => {
  assert.deepEqual(selectFlights(tickets, { afterPrice: '1000' }), [inboundTransfer])
})

test('исключает билеты с ценой на верхней границе и выше неё', () => {
  assert.deepEqual(selectFlights(tickets, { beforePrice: '1000' }), [outboundTransfer])
})

test('выбирает билеты с одной пересадкой хотя бы в одном направлении', () => {
  assert.deepEqual(selectFlights(tickets, { transferCounts: [1] }), [outboundTransfer, inboundTransfer])
})

test('выбирает билеты нужной авиакомпании и сохраняет их порядок', () => {
  assert.deepEqual(selectFlights(tickets, { airlineCodes: ['SU'] }), [direct, inboundTransfer])
})

test('возвращает пустой список, если у выбранной авиакомпании нет билетов', () => {
  assert.deepEqual(selectFlights(tickets, { airlineCodes: ['AF'] }), [])
})

test('применяет фильтры вместе и сохраняет исходный порядок билетов', () => {
  const flights = Object.freeze([...tickets])
  const filters = {
    sort: 'priceAsc',
    transferCounts: [1],
    afterPrice: '500',
    beforePrice: '15000',
    airlineCodes: ['SU'],
  }
  assert.deepEqual(selectFlights(flights, filters), [inboundTransfer])
  assert.deepEqual(selectFlights(flights, {}), tickets)
})

test('сохраняет порядок билетов с одинаковой ценой при сортировке в обе стороны', () => {
  const samePrice = { ...direct, id: 'same-price' }
  const flights = [direct, outboundTransfer, samePrice]
  assert.deepEqual(selectFlights(flights, { sort: 'priceAsc' }), [outboundTransfer, direct, samePrice])
  assert.deepEqual(selectFlights(flights, { sort: 'priceDesc' }), [direct, samePrice, outboundTransfer])
})

test('учитывает оба выбранных значения пересадок и обе авиакомпании из формы', (t) => {
  const fields = new FormData()
  fields.append('transfer', '1')
  fields.append('transfer', '0')
  fields.append('aircompany', 'LO')
  fields.append('aircompany', 'SU')
  function mockFormData() {
    return fields
  }
  t.mock.method(globalThis, 'FormData', mockFormData)

  const segments = Array.from({ length: 3 }, () => segment('08:00', '09:00'))
  const twoTransfers = ticket('two-transfers', '900', 'SU', segments, segments)
  const otherAirline = ticket('other-airline', '900', 'AF', [segments[0]], [segments[0]])

  assert.deepEqual(
    selectFlights([...tickets, twoTransfers, otherAirline], readFlightFilters({})),
    tickets,
  )
})

test('сортирует ночной рейс по длительности обоих направлений из данных', () => {
  const overnight = {
    departureDate: '2020-12-31T23:45:00',
    arrivalDate: '2021-01-01T00:45:00',
  }
  const shortFlight = ticket('night', '1000', 'SU', [overnight], [segment('14:00', '14:45')], [60, 45])
  assert.deepEqual(selectFlights([direct, shortFlight], { sort: 'bestTime' }), [shortFlight, direct])
})
