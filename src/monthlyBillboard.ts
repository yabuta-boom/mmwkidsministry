import { dateToEthiopian } from './ethiopianCalendar';

export interface BillboardPhoto {
  id: string;
  image: string;
  title: string;
  category: string;
  video?: string;
  meta?: { width?: number; height?: number; placeholder?: string };
}

function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state += 0x6d2b79f5;
    let result = Math.imul(state ^ (state >>> 15), 1 | state);
    result ^= result + Math.imul(result ^ (result >>> 7), 61 | result);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

export function billboardDayKey(date: Date = new Date()): string {
  const eth = dateToEthiopian(date);
  if (eth) return `${eth.year}-${eth.month}-${eth.day}`;
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

/**
 * Pick up to 10 distinct photo memories for the home billboard.
 * The same day always gets the same selection; a new day gets a fresh selection
 * automatically. Videos are never used as billboard photos.
 */
export function selectDailyBillboard<T extends BillboardPhoto>(
  memories: T[],
  date: Date = new Date()
): T[] {
  const seenImages = new Set<string>();
  const eligible: T[] = [];
  for (const item of memories) {
    if (!item.id || !item.image || item.video) continue;
    const imageKey = item.image.trim();
    if (!imageKey || seenImages.has(imageKey)) continue;
    seenImages.add(imageKey);
    eligible.push(item);
  }
  if (eligible.length === 0) return [];

  const random = seededRandom(hashString(`mmw-billboard-day-${billboardDayKey(date)}`));
  const shuffled = [...eligible];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled.slice(0, 10);
}
