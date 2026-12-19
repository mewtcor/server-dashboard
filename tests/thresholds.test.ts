import assert from 'node:assert/strict';
import test from 'node:test';
import {
  evaluateCpuSeverity,
  evaluateRamSeverity,
  evaluateServerStatus,
  evaluateTempSeverity,
  evaluateVolumeHealth,
  getVolumeRoundedPercent,
} from '../src/lib/thresholds.ts';

test('evaluateServerStatus escalates consistently for CPU, RAM, and Temp', () => {
  assert.equal(evaluateServerStatus(30, 12, 32, 48), 'nominal');
  assert.equal(evaluateServerStatus(66, 12, 32, 48), 'elevated');
  assert.equal(evaluateServerStatus(85, 12, 32, 48), 'critical');

  // RAM must participate in overall server status
  assert.equal(evaluateRamSeverity(28.5, 32), 'critical');
  assert.equal(evaluateServerStatus(25, 28.5, 32, 45), 'critical');

  // Temp boundary check
  assert.equal(evaluateTempSeverity(80), 'critical');
  assert.equal(evaluateServerStatus(20, 8, 32, 80), 'critical');
  assert.equal(evaluateCpuSeverity(85.9), 'critical');
  assert.equal(evaluateServerStatus(85.9, 10, 32, 50), 'critical');
});

test('storage volume rounding matches health threshold evaluation', () => {
  const edgeVol = { usedGb: 89.6, totalGb: 100, health: 'healthy' as const };
  assert.equal(getVolumeRoundedPercent(edgeVol), 90);
  assert.equal(evaluateVolumeHealth(edgeVol), 'critical');

  const warnVol = { usedGb: 72, totalGb: 100, health: 'healthy' as const };
  assert.equal(evaluateVolumeHealth(warnVol), 'warning');

  const healthyVol = { usedGb: 50, totalGb: 100, health: 'healthy' as const };
  assert.equal(evaluateVolumeHealth(healthyVol), 'healthy');
});
