import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fetchFlights } from '../app/js/api.js'

test('принимает пустой массив билетов как успешный ответ', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ result: { flights: [] } }))
  assert.deepEqual(await fetchFlights(), [])
})

test('возвращает ошибку для HTTP 503 даже при корректном JSON', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ result: { flights: [] } }, { status: 503 }))
  await assert.rejects(fetchFlights(), /HTTP 503/)
})

test('возвращает ошибку при сбое сети', async (t) => {
  const networkError = new TypeError('Network unavailable')
  t.mock.method(globalThis, 'fetch', async () => {
    throw networkError
  })
  await assert.rejects(fetchFlights(), networkError)
})

test('возвращает ошибку при некорректном JSON', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => new Response('{'))
  await assert.rejects(fetchFlights(), SyntaxError)
})

test('возвращает ошибку, если в ответе нет массива билетов', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ result: { flights: null } }))
  await assert.rejects(fetchFlights(), /result\.flights/)
})
