import assert from 'node:assert/strict'
import { test, } from 'node:test'
import {
  afterPriceFilter,
  aircompanyFilter,
  beforPriceFilter,
  bestTimeFlySort,
  maxPriceSort,
  minPriceSort,
  transferFilter,
} from '../app/js/flight-selection.js'

function segment(departure, arrival,) {
  return {
    departureDate: `2020-08-18T${departure}:00`,
    arrivalDate: `2020-08-18T${arrival}:00`,
  }
}

function ticket(id, amount, airlineCode, outbound, inbound,) {
  return {
    id,
    flight: {
      price: { total: { amount, }, },
      carrier: { airlineCode, },
      legs: [{ segments: outbound, }, { segments: inbound, },],
    },
  }
}

const direct = ticket('direct', '1000', 'SU', [segment('08:00', '09:00',),], [segment('14:00', '16:00',),],)
const outboundTransfer = ticket('outbound-transfer', '900', 'LO', [segment('08:00', '09:00',), segment('10:00', '12:00',),], [segment('14:00', '15:00',),],)
const inboundTransfer = ticket('inbound-transfer', '12000', 'SU', [segment('08:00', '08:30',),], [segment('14:00', '14:30',), segment('15:00', '15:30',),],)
const tickets = [direct, outboundTransfer, inboundTransfer,]

test('сортирует билеты по возрастанию цены', () => {
  assert.deepEqual(minPriceSort([...tickets,],), [outboundTransfer, direct, inboundTransfer,],)
},)

test('сортирует билеты по убыванию цены', () => {
  assert.deepEqual(maxPriceSort([...tickets,],), [inboundTransfer, direct, outboundTransfer,],)
},)

test('сортирует билеты по суммарному времени в пути туда и обратно для рейсов в пределах одного дня', () => {
  assert.deepEqual(bestTimeFlySort([...tickets,],), [inboundTransfer, direct, outboundTransfer,],)
},)

test('исключает билеты с ценой на нижней границе и ниже неё', () => {
  assert.deepEqual(afterPriceFilter(tickets, '1000',), [inboundTransfer,],)
},)

test('исключает билеты с ценой на верхней границе и выше неё', () => {
  assert.deepEqual(beforPriceFilter(tickets, '1000',), [outboundTransfer,],)
},)

test('выбирает билеты с одной пересадкой хотя бы в одном направлении', () => {
  assert.deepEqual(transferFilter(tickets, '1',), [outboundTransfer, inboundTransfer,],)
},)

test('выбирает билеты нужной авиакомпании и сохраняет их порядок', () => {
  assert.deepEqual(aircompanyFilter(tickets, 'SU',), [direct, inboundTransfer,],)
},)

test('возвращает пустой список, если у выбранной авиакомпании нет билетов', () => {
  assert.deepEqual(aircompanyFilter(tickets, 'AF',), [],)
},)
