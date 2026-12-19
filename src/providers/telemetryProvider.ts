import type { DashboardTelemetry, TelemetryScenario } from '../types/telemetry';
import { createInitialTelemetry, tickTelemetry } from './mockTelemetry';

export type TelemetrySource = 'mock' | 'live';

export interface TelemetryMeta {
  source: TelemetrySource;
  updatedAt: number;
  error: string | null;
}

export interface TelemetrySnapshot {
  data: DashboardTelemetry;
  meta: TelemetryMeta;
}

export interface TelemetryProvider {
  readonly source: TelemetrySource;
  getInitial(scenario: TelemetryScenario): TelemetrySnapshot;
  tick(prev: TelemetrySnapshot, scenario: TelemetryScenario, stepSeconds: number): TelemetrySnapshot;
}

export const mockTelemetryProvider: TelemetryProvider = {
  source: 'mock',
  getInitial(scenario) {
    return {
      data: createInitialTelemetry(scenario),
      meta: {
        source: 'mock',
        updatedAt: Date.now(),
        error: null,
      },
    };
  },
  tick(prev, scenario, stepSeconds) {
    return {
      data: tickTelemetry(prev.data, scenario, stepSeconds),
      meta: {
        source: 'mock',
        updatedAt: Date.now(),
        error: null,
      },
    };
  },
};
