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
import { apiAction } from './api';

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

export const INITIAL_MEMORY_GALLERY: MemoryPhotoItem[] = [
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
  },
  {
    id: 'mem-11',
    title: 'Hands-On Classroom Learning',
    category: 'Class Learning',
    date: 'February 2026',
    photographer: 'Teacher Martha',
    description: 'Students practicing their lessons together with guidance from volunteer teachers.',
    image: ethiopiaKidsClass,
    pinned: true
  },
  {
    id: 'mem-12',
    title: 'Learning Buddy Groups',
    category: 'Class Learning',
    date: 'March 2026',
    photographer: 'Sister Selamawit',
    description: 'Small study circles helping every child grow in reading, writing, and faith.',
    image: childrenLearningClass
  },
  {
    id: 'mem-13',
    title: 'Reading Corner Adventures',
    category: 'Class Learning',
    date: 'March 2026',
    photographer: 'Teacher Martha',
    description: 'Children discovering new stories and Bible lessons in the reading corner.',
    image: kidsReading
  },
  {
    id: 'mem-14',
    title: 'Smiles After Worship',
    category: 'Events',
    date: 'April 2026',
    photographer: 'Pastor Yosef',
    description: 'Happy students and teachers sharing smiles after a joyful Sunday service.',
    image: schoolKidsSmiling,
    pinned: true
  },
  {
    id: 'mem-15',
    title: 'Walk of Faith to Sunday School',
    category: 'Events',
    date: 'May 2026',
    photographer: 'Media Team',
    description: 'Children walking together with excitement for another morning of worship and learning.',
    image: africaKidsSchool
  }
];

let cache: MemoryPhotoItem[] = INITIAL_MEMORY_GALLERY.map((item) => ({ ...item }));
const listeners = new Set<() => void>();

function cloneInitial(): MemoryPhotoItem[] {
  return INITIAL_MEMORY_GALLERY.map((item) => ({ ...item }));
}

function emit() {
  listeners.forEach((fn) => fn());
}

function settle(snapshot: MemoryPhotoItem[], action: string, payload: Record<string, unknown>) {
  void apiAction(action, payload).then((result) => {
    if (!result.ok) {
      cache = snapshot;
      emit();
      console.error(`Gallery save failed: ${result.error || action}`);
      return;
    }
    const originalId = typeof payload.id === 'string' ? payload.id : '';
    if (result.id && originalId && result.id !== originalId) {
      cache = cache.map((item) => (item.id === originalId ? { ...item, id: result.id as string } : item));
      emit();
    }
  });
}

export function hydrateMemories(items: MemoryPhotoItem[]) {
  cache = Array.isArray(items) ? items.map((item) => ({ ...item })) : [];
  emit();
}

export function getMemories(): MemoryPhotoItem[] {
  return cache;
}

export function addMemory(item: MemoryPhotoItem) {
  const snapshot = cache;
  cache = [item, ...cache];
  emit();
  settle(snapshot, 'memory_gallery_add', { item });
}

export function removeMemory(id: string) {
  const snapshot = cache;
  cache = cache.filter((item) => item.id !== id);
  emit();
  settle(snapshot, 'memory_gallery_delete', { id });
}

export function togglePin(id: string) {
  const snapshot = cache;
  cache = cache.map((item) => (item.id === id ? { ...item, pinned: !item.pinned } : item));
  emit();
  settle(snapshot, 'memory_gallery_toggle_pin', { id });
}

export function toggleBillboard(id: string) {
  const snapshot = cache;
  cache = cache.map((item) => (item.id === id ? { ...item, billboard: !item.billboard } : item));
  emit();
  settle(snapshot, 'memory_gallery_toggle_billboard', { id });
}

export function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function resetMemories() {
  cache = cloneInitial();
  emit();
}
