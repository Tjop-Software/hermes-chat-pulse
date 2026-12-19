import assert from 'node:assert/strict'
import test from 'node:test'

import {
  clamp,
  exactCount,
  formatDuration,
  formatRate,
  formatSeconds,
  formatShare,
  formatTimer,
  formatUsd,
  positive
} from '../desktop/src/format.js'

test('positive keeps only positive finite numbers', () => {
  assert.equal(positive(3), 3)
  assert.equal(positive(0), null)
  assert.equal(positive(-1), null)
  assert.equal(positive(Number.NaN), null)
  assert.equal(positive('12'), null)
  assert.equal(positive(undefined), null)
})

test('clamp bounds a value', () => {
  assert.equal(clamp(120, 0, 100), 100)
  assert.equal(clamp(-4, 0, 100), 0)
  assert.equal(clamp(42, 0, 100), 42)
})

test('formatRate picks digits by magnitude', () => {
  assert.equal(formatRate(0.634), '0.63')
  assert.equal(formatRate(9.96), '9.96')
  assert.equal(formatRate(12.34), '12.3')
  assert.equal(formatRate(104.2), '104')
  assert.equal(formatRate(0), '—')
  assert.equal(formatRate(undefined), '—')
})

test('formatSeconds covers sub-tenth, seconds and minutes', () => {
  assert.equal(formatSeconds(0), '0.0s')
  assert.equal(formatSeconds(0.04), '<0.1s')
  assert.equal(formatSeconds(1.83), '1.8s')
  assert.equal(formatSeconds(12.4), '12s')
  assert.equal(formatSeconds(-1), '—')
  assert.equal(formatSeconds(null), '—')
})

test('formatTimer shows tenths under a minute and rolls over cleanly', () => {
  assert.equal(formatTimer(7400), '0:07.4')
  assert.equal(formatTimer(59940), '0:59.9')
  assert.equal(formatTimer(60000), '1:00')
  assert.equal(formatTimer(732000), '12:12')
  assert.equal(formatTimer(3723000), '1:02:03')
  assert.equal(formatTimer(undefined), '0:00.0')
})

test('formatDuration reads as a span of time', () => {
  assert.equal(formatDuration(4200), '4.2s')
  assert.equal(formatDuration(12000), '12s')
  assert.equal(formatDuration(74200), '1m 14s')
  assert.equal(formatDuration(7380000), '2h 03m')
  assert.equal(formatDuration(-5), '—')
})

test('formatUsd keeps four digits for small amounts', () => {
  assert.equal(formatUsd(0.4123), '$0.4123')
  assert.equal(formatUsd(0.0042), '$0.0042')
  assert.equal(formatUsd(12.4), '$12.40')
  assert.equal(formatUsd(0), '$0.00')
  assert.equal(formatUsd(undefined), '—')
})

test('formatShare rounds by size', () => {
  assert.equal(formatShare(35.42), '35%')
  assert.equal(formatShare(3.64), '3.6%')
  assert.equal(formatShare(0.04), '<0.1%')
  assert.equal(formatShare(0), '0%')
})

test('exactCount separates thousands', () => {
  assert.equal(exactCount(128200), '128,200')
  assert.equal(exactCount(undefined), '—')
})
