import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatDate, formatTransferCount } from '../app/js/formatters.js'

test('показывает вторник для 18 августа 2020 года', () => {
  assert.equal(formatDate('2020-08-18T23:30:00'), '18 авг. ВТ')
})

test('согласует слово «пересадка» с количеством', () => {
  assert.equal(formatTransferCount(0), 'без пересадок')
  assert.equal(formatTransferCount(1), '1 пересадка')
  assert.equal(formatTransferCount(2), '2 пересадки')
  assert.equal(formatTransferCount(5), '5 пересадок')
  assert.equal(formatTransferCount(11), '11 пересадок')
  assert.equal(formatTransferCount(21), '21 пересадка')
})
