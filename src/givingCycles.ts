import { MembershipRequest } from './types';

export interface GivingRecord {
  cycleKey: string;
  amount: number;
  currency: 'ETB' | 'USD';
  screenshot?: string;
  timestamp: string;
}

export interface CycleInfo {
  key: string;
  start: Date;
  end: Date;
  /** How many full cycles have passed since registration (0 = first cycle still running). */
  cycleNumber: number;
}

function pad(n: number) {
  return n < 10 ? `0${n}` : `${n}`;
}

function startOfCycle(base: Date, index: number, frequency: MembershipRequest['frequency']): Date {
  const d = new Date(base.getTime());
  if (frequency === 'monthly') {
    d.setMonth(d.getMonth() + index);
  } else if (frequency === 'three_months') {
    d.setMonth(d.getMonth() + index * 3);
  } else {
    d.setFullYear(d.getFullYear() + index);
  }
  return d;
}

function startOfNextCycle(start: Date, frequency: MembershipRequest['frequency']): Date {
  return startOfCycle(start, 1, frequency);
}

function cycleKeyOf(start: Date, frequency: MembershipRequest['frequency']): string {
  const y = start.getFullYear();
  const m = start.getMonth();
  if (frequency === 'yearly') return `Y${y}`;
  if (frequency === 'three_months') return `Q${y}-${Math.floor(m / 3) + 1}`;
  return `M${y}-${pad(m + 1)}`;
}

/** The cycle the member is currently in — advances on its own every month / quarter / year. */
export function currentCycle(frequency: MembershipRequest['frequency'], registeredAt: string, now = new Date()): CycleInfo {
  const base = new Date(registeredAt);
  const safeBase = Number.isNaN(base.getTime()) ? now : base;

  let cycleNumber = 0;
  let start = startOfCycle(safeBase, 0, frequency);
  while (startOfNextCycle(start, frequency).getTime() <= now.getTime() && cycleNumber < 1200) {
    cycleNumber += 1;
    start = startOfNextCycle(start, frequency);
  }

  return {
    key: cycleKeyOf(start, frequency),
    start,
    end: startOfNextCycle(start, frequency),
    cycleNumber,
  };
}

/** Cycles that already ended and were never given for. */
export function missedCycleKeys(
  frequency: MembershipRequest['frequency'],
  registeredAt: string,
  log: GivingRecord[] | undefined,
  now = new Date()
): string[] {
  if (!log || log.length === 0) return [];
  const cycle = currentCycle(frequency, registeredAt, now);
  if (cycle.cycleNumber === 0) return [];

  const missed: string[] = [];
  for (let i = 0; i < cycle.cycleNumber; i++) {
    const start = startOfCycle(new Date(registeredAt), i, frequency);
    if (Number.isNaN(start.getTime())) break;
    const key = cycleKeyOf(start, frequency);
    if (!log.some((r) => r.cycleKey === key)) missed.push(key);
  }
  return missed;
}
