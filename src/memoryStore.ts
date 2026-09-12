import {
  ethiopiaKidsLearning,
  ethiopiaKidsMeals,
  ethiopiaKidsChoir,
  sundaySchoolHeroImg,
  ethiopiaKidsClass,
  africaKidsSchool,
  childrenLearningClass,
  kidsReading,
  schoolKidsSmiling,
  childrenJoy
} from './data';

export interface MemoryPhotoItem {
  id: string;
  title: string;
  category: 'Class Learning' | 'Events' | 'Summer Camp';
  date: string;
  photographer: string;
  description: string;
  image: string;
  video?: string;
  pinned?: boolean;
  billboard?: boolean;
}

export type MemoryCategory = MemoryPhotoItem['category'];

const STORAGE_KEY = 'mmw_admin_memory_gallery_v2';
const OLD_STORAGE_KEY = 'mmw_admin_memory_gallery';

const INITIAL_SEED: MemoryPhotoItem[] = [
  {
    id: 'mem-1',
    title: 'Sunday Bible Class & Writing Practice',
    category: 'Class Learning',
    date: 'July 2025',
    photographer: 'Teacher Martha',
    description: 'Children practicing Amharic Bible verse handwriting with new exercise notebooks.',
    image: ethiopiaKidsLearning,
    video: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4'
  },
  {
    id: 'mem-2',
    title: 'Nutritious Sunday Hot Meals',
    category: 'Events',
    date: 'August 2025',
    photographer: 'Deacon Solomon',
    description: 'Weekly hot lunch program nourishing 80+ kids with fresh vegetables and injera.',
    image: ethiopiaKidsMeals
  },
  {
    id: 'mem-3',
    title: 'Joyful Sunday School Choir Worship',
    category: 'Events',
    date: 'September 2025',
    photographer: 'Brother Henok',
    description: 'Sunday school youth choir praising the Lord with keyboards, drums, and songs.',
    image: ethiopiaKidsChoir
  },
  {
    id: 'mem-4',
    title: 'Summer Camp Fun & Adventures',
    category: 'Summer Camp',
    date: 'October 2025',
    photographer: 'Media Team',
    description: 'Children enjoying outdoor games, trips, and joyful bonding during summer camp.',
    image: sundaySchoolHeroImg
  },
  {
    id: 'mem-5',
    title: 'Classroom Study Time',
    category: 'Class Learning',
    date: 'November 2025',
    photographer: 'Teacher Martha',
    description: 'Students working together through their lesson workbooks during Sunday morning classes.',
    image: ethiopiaKidsClass
  },
  {
    id: 'mem-6',
    title: 'Joyful Walk to School',
    category: 'Events',
    date: 'November 2025',
    photographer: 'Deacon Solomon',
    description: 'Children walking happily to the Sunday school compound in the morning.',
    image: africaKidsSchool
  },
  {
    id: 'mem-7',
    title: 'Focused Group Learning',
    category: 'Class Learning',
    date: 'December 2025',
    photographer: 'Sister Selamawit',
    description: 'Small groups learning together with volunteer teachers and shared textbooks.',
    image: childrenLearningClass
  },
  {
    id: 'mem-8',
    title: 'Reading Storybooks',
    category: 'Class Learning',
    date: 'December 2025',
    photographer: 'Teacher Martha',
    description: 'Kids enjoying illustrated Bible storybooks during free reading time.',
    image: kidsReading
  },
  {
    id: 'mem-9',
    title: 'Smiling Students & Teachers',
    category: 'Events',
    date: 'January 2026',
    photographer: 'Pastor Yosef',
    description: 'Students and teachers smiling together after Sunday service.',
    image: schoolKidsSmiling
  },
  {
    id: 'mem-10',
    title: 'Children Full of Joy',
    category: 'Summer Camp',
    date: 'January 2026',
    photographer: 'Media Team',
    description: 'Pure joy and laughter during outdoor camp games.',
    image: childrenJoy
  }
];

let cache: MemoryPhotoItem[] | null = null;
const listeners = new Set<() => void>();

function load(): MemoryPhotoItem[] {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      cache = JSON.parse(raw) as MemoryPhotoItem[];
    } else {
      // One-time migration: carry over memories saved under the old key,
      // then top up with the (now 10) seed photos so the hub always has 10.
      const oldRaw = localStorage.getItem(OLD_STORAGE_KEY);
      const oldItems = oldRaw ? (JSON.parse(oldRaw) as MemoryPhotoItem[]) : [];
      const merged = [...oldItems];
      INITIAL_SEED.forEach((seed) => {
        if (!merged.some((m) => m.id === seed.id)) merged.push(seed);
      });
      cache = merged;
    }
  } catch {
    cache = INITIAL_SEED;
  }
  persist();
  return cache;
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // ignore storage write errors (e.g. private mode)
  }
}

function emit() {
  listeners.forEach((fn) => fn());
}

export function getMemories(): MemoryPhotoItem[] {
  return load();
}

export function addMemory(item: MemoryPhotoItem) {
  cache = [item, ...load()];
  persist();
  emit();
}

export function removeMemory(id: string) {
  cache = load().filter((x) => x.id !== id);
  persist();
  emit();
}

export function togglePin(id: string) {
  cache = load().map((x) => (x.id === id ? { ...x, pinned: !x.pinned } : x));
  persist();
  emit();
}

export function toggleBillboard(id: string) {
  cache = load().map((x) => (x.id === id ? { ...x, billboard: !x.billboard } : x));
  persist();
  emit();
}

export function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function resetMemories() {
  cache = INITIAL_SEED.map((x) => ({ ...x }));
  persist();
  emit();
}
