import { OccupancyLevel, OccupancyProvider, OccupancySnapshot } from '@/types';

type HallCurve = { base: number; amplitude: number; phase: number };

const CURVES: Record<string, HallCurve> = {
  h1: { base: 24, amplitude: 12, phase: 0.4 },
  h2: { base: 54, amplitude: 14, phase: 1.6 },
  h3: { base: 86, amplitude: 9, phase: 2.7 },
  h4: { base: 30, amplitude: 11, phase: 3.9 },
};

const HALL_IDS = ['h1', 'h2', 'h3', 'h4'] as const;

function levelOf(value: number): OccupancyLevel {
  if (value < 45) return 'free';
  if (value < 78) return 'busy';
  return 'full';
}

/**
 * Локальная детерминированная симуляция загруженности залов:
 * одна и та же минута даёт одинаковое значение без сети и случайности.
 */
export class LocalOccupancyProvider implements OccupancyProvider {
  getHallOccupancy(hallId: string, at: Date = new Date()): OccupancySnapshot {
    const curve = CURVES[hallId] ?? { base: 40, amplitude: 10, phase: 0 };
    const minutes = at.getHours() * 60 + at.getMinutes();
    const wave = Math.sin(minutes / 95 + curve.phase);
    const micro = Math.sin(minutes / 7 + curve.phase * 2) * 3;
    const value = Math.max(
      0,
      Math.min(100, Math.round(curve.base + curve.amplitude * wave + micro))
    );
    return { hallId, value, level: levelOf(value) };
  }

  getAllOccupancy(at: Date = new Date()): Record<string, OccupancySnapshot> {
    const result: Record<string, OccupancySnapshot> = {};
    for (const hallId of HALL_IDS) {
      result[hallId] = this.getHallOccupancy(hallId, at);
    }
    return result;
  }
}

export const defaultOccupancyProvider = new LocalOccupancyProvider();

export function occupancyAt(
  hallId: string,
  at: Date = new Date()
): OccupancySnapshot {
  return defaultOccupancyProvider.getHallOccupancy(hallId, at);
}

export function occupancyAll(
  at: Date = new Date()
): Record<string, OccupancySnapshot> {
  return defaultOccupancyProvider.getAllOccupancy(at);
}

export function occupancyLabel(level: OccupancyLevel): string {
  if (level === 'free') return 'свободно';
  if (level === 'busy') return 'плотно';
  return 'переполнено';
}

export function occupancyColor(level: OccupancyLevel): string {
  if (level === 'free') return '#5A6E4F';
  if (level === 'busy') return '#8A6519';
  return '#94452F';
}
