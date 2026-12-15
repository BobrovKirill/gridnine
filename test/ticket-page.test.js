import assert from 'node:assert/strict'
import { before, test } from 'node:test'

const page = {}
before(async () => {
  globalThis.window = page
  try {
    await import('../app/js/index.js')
  } finally {
    delete globalThis.window
  }
})

function makeTicket(amount) {
  const airport = { caption: 'Аэропорт', uid: 'SVO' }
  const segment = {
    departureAirport: airport,
    arrivalAirport: airport,
    departureDate: '2020-08-18T10:00:00',
    arrivalDate: '2020-08-18T11:00:00',
  }
  const leg = { duration: 60, segments: [segment] }
  return {
    flight: {
      carrier: { airlineCode: 'SU', caption: 'Аэрофлот' },
      price: { total: { amount: String(amount) } },
      legs: [leg, leg],
    },
  }
}

function mockPage(t) {
  const listeners = new Map()
  const listen = { addEventListener: (event, handler) => listeners.set(event, handler) }
  const form = { ...listen }
  const showMore = { ...listen, disabled: false }
  const status = { textContent: '' }
  const list = {
    innerHTML: '',
    insertAdjacentHTML(position, html) {
      assert.equal(position, 'beforeend')
      this.innerHTML += html
    },
  }
  const elements = {
    '.header__form': form,
    '.tickets__list': list,
    '.tickets__btn': showMore,
    '.tickets__status': status,
  }
  globalThis.document = { querySelector: selector => elements[selector] }
  t.after(() => {
    delete globalThis.document
  })
  return { listeners, list, status, showMore }
}

function cardPrices(list) {
  return [...list.innerHTML.matchAll(/header-ticket__price">(\d+)/g)].map(match => Number(match[1]))
}

test('догружает билеты без повторов и обновляет пустую выдачу после смены фильтра', async (t) => {
  const { listeners, list, status } = mockPage(t)
  const tickets = [1000, 2000, 3000, 4000, 5000].map(makeTicket)
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ result: { flights: tickets } }))
  const fields = new FormData()
  function mockFormData() {
    return fields
  }
  t.mock.method(globalThis, 'FormData', mockFormData)
  await page.onload()

  const showMore = listeners.get('click')
  const update = listeners.get('input')
  assert.deepEqual(cardPrices(list), [1000, 2000])
  showMore()
  assert.deepEqual(cardPrices(list), [1000, 2000, 3000, 4000])
  showMore()
  showMore()
  assert.deepEqual(cardPrices(list), [1000, 2000, 3000, 4000, 5000])

  fields.set('afterPrice', '4000')
  update()
  showMore()
  assert.deepEqual(cardPrices(list), [5000])

  fields.set('afterPrice', '5000')
  update()
  assert.deepEqual(cardPrices(list), [])
  assert.equal(status.textContent, '')
  fields.delete('afterPrice')
  update()
  assert.deepEqual(cardPrices(list), [1000, 2000])
  assert.equal(fetch.mock.callCount(), 1)
})

test('сообщает об ошибке загрузки и отключает кнопку «Показать ещё»', async (t) => {
  const { listeners, list, showMore, status } = mockPage(t)
  t.mock.method(globalThis, 'fetch', async () => new Response(null, { status: 503 }))
  const logError = t.mock.method(console, 'error', () => {})
  await page.onload()

  assert.match(status.textContent, /Не удалось загрузить билеты/)
  assert.equal(showMore.disabled, true)
  assert.equal(list.innerHTML, '')
  assert.equal(listeners.size, 0)
  assert.equal(logError.mock.callCount(), 1)
})
