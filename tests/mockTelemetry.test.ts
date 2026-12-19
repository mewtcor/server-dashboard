import assert from 'node:assert/strict';
import test from 'node:test';
import { createInitialTelemetry, tickTelemetry } from '../src/providers/mockTelemetry.ts';

test('mock telemetry preserves upload & download accumulation over extended ticks', () => {
  let state = createInitialTelemetry('nominal');
  const startDown = state.internet.dailyDownloadGb;
  const startUp = state.internet.dailyUploadGb;

  for (let i = 0; i < 180; i += 1) {
    state = tickTelemetry(state, 'nominal', 2);
  }

  assert.ok(state.internet.dailyDownloadGb > startDown + 1, 'download should accumulate');
  assert.ok(state.internet.dailyUploadGb > startUp + 0.5, 'upload should accumulate without rounding loss');
});

test('connected devices summary counts match actual device roster', () => {
  const state = createInitialTelemetry('nominal');
  assert.equal(state.devices.totalKnown, state.devices.devices.length);
  const active = state.devices.devices.filter((d) => d.status !== 'idle').length;
  assert.equal(state.devices.onlineCount, active);
  assert.equal(state.devices.idleCount, state.devices.devices.length - active);
});

test('services launchpad mock list provides valid LAN or Tailnet URLs', () => {
  const state = createInitialTelemetry('nominal');
  assert.ok(state.services.length >= 9);
  for (const svc of state.services) {
    assert.ok(svc.lanUrl || svc.tailnetUrl, `service ${svc.id} must have at least one URL`);
  }
});
