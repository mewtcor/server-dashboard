import type {
  ModuleKey,
  ModuleStatus,
  TelemetryScenario,
  TelemetrySnapshot,
} from '../types/telemetry';
import { createInitialTelemetry, tickTelemetry } from './mockTelemetry';

const ALL_MODULES: ModuleKey[] = [
  'services',
  'server',
  'storage',
  'docker',
  'pihole',
  'tailscale',
  'weather',
  'calendar',
  'internet',
  'devices',
];

function buildMockModules(updatedAt: number, error: string | null = null): Record<ModuleKey, ModuleStatus> {
  const entries = ALL_MODULES.map((k) => [k, { source: 'mock' as const, updatedAt, error }]);
  return Object.fromEntries(entries) as Record<ModuleKey, ModuleStatus>;
}

export const mockTelemetryProvider = {
  getInitial(scenario: TelemetryScenario): TelemetrySnapshot {
    const now = Date.now();
    return {
      data: createInitialTelemetry(scenario),
      meta: {
        source: 'mock',
        updatedAt: now,
        error: null,
        modules: buildMockModules(now),
      },
    };
  },
  tick(prev: TelemetrySnapshot, scenario: TelemetryScenario, stepSeconds: number): TelemetrySnapshot {
    const now = Date.now();
    return {
      data: tickTelemetry(prev.data, scenario, stepSeconds),
      meta: {
        source: 'mock',
        updatedAt: now,
        error: null,
        modules: buildMockModules(now),
      },
    };
  },
};

export async function fetchLiveTelemetry(signal?: AbortSignal): Promise<TelemetrySnapshot> {
  const res = await fetch('/api/telemetry', {
    cache: 'no-store',
    signal,
  });
  if (!res.ok) {
    throw new Error(`Telemetry API HTTP ${res.status}`);
  }
  return (await res.json()) as TelemetrySnapshot;
}
