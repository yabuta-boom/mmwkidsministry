import {
  sundaySchoolHeroImg,
  christianSchoolImg,
  ethiopiaKidsLearning,
  ethiopiaKidsMeals,
  ethiopiaKidsChoir,
  ethiopiaKidsClass,
  africaKidsSchool,
  childrenLearningClass,
  kidsReading,
  schoolKidsSmiling,
  childrenJoy,
  notebookWriting,
  africanChildren,
} from './data';
import { apiAction } from './api';

export interface ChildrenMemoryPhoto {
  id: string;
  title: string;
  description: string;
  event: string;
  date: string;
  image: string;
  video?: string;
  pinned?: boolean;
}

export const INITIAL_CHILDREN_GALLERY: ChildrenMemoryPhoto[] = [
  {
    id: 'cm-1',
    title: 'Little Ones at Sunday School',
    description: 'Our youngest class arriving with bright smiles for a morning of songs and Bible stories.',
    event: 'Sunday Gathering',
    date: 'January 2026',
    image: ethiopiaKidsMeals,
    pinned: true,
  },
  {
    id: 'cm-2',
    title: 'Playtime & Joy',
    description: 'The little ones sharing toys and laughter after their lesson.',
    event: 'Sunday Gathering',
    date: 'February 2026',
    image: childrenJoy,
  },
  {
    id: 'cm-3',
    title: 'Tiny Hands, Big Faith',
    description: 'Preschool children learning to fold their hands and pray together.',
    event: 'Bible Class',
    date: 'March 2026',
    image: sundaySchoolHeroImg,
  },
  {
    id: 'cm-4',
    title: 'Reading Circle',
    description: 'Students taking turns reading Bible stories aloud.',
    event: 'Bible Class',
    date: 'January 2026',
    image: ethiopiaKidsLearning,
    pinned: true,
  },
  {
    id: 'cm-5',
    title: 'Focused Group Study',
    description: 'Elementary students working through their workbooks with volunteer teachers.',
    event: 'Bible Class',
    date: 'February 2026',
    image: childrenLearningClass,
  },
  {
    id: 'cm-6',
    title: 'Storybook Time',
    description: 'Children enjoying illustrated Bible storybooks during free reading.',
    event: 'Reading Program',
    date: 'March 2026',
    image: kidsReading,
  },
  {
    id: 'cm-7',
    title: 'Smiles After Service',
    description: 'Students and teachers smiling together after a joyful Sunday gathering.',
    event: 'Sunday Gathering',
    date: 'April 2026',
    image: schoolKidsSmiling,
  },
  {
    id: 'cm-8',
    title: 'Youth Choir Worship',
    description: 'The youth choir leading the congregation in songs of praise.',
    event: 'Choir & Worship',
    date: 'January 2026',
    image: ethiopiaKidsChoir,
    pinned: true,
  },
  {
    id: 'cm-9',
    title: 'Classroom Leaders',
    description: 'Older students helping to lead lessons and mentor the younger children.',
    event: 'Leadership Training',
    date: 'February 2026',
    image: ethiopiaKidsClass,
  },
  {
    id: 'cm-10',
    title: 'Walk of Faith',
    description: 'Youth walking together to the Sunday school compound in the morning light.',
    event: 'Outreach',
    date: 'March 2026',
    image: africaKidsSchool,
  },
  {
    id: 'cm-11',
    title: 'Notes & New Beginnings',
    description: 'New notebooks handed out to every student at the start of the term.',
    event: 'School Supplies',
    date: 'April 2026',
    image: notebookWriting,
  },
  {
    id: 'cm-12',
    title: 'One Big Family',
    description: 'All of our Sunday school children gathered together after worship.',
    event: 'Sunday Gathering',
    date: 'May 2026',
    image: africanChildren,
  },
  {
    id: 'cm-13',
    title: 'Kingdom Academy Vision',
    description: 'The future home of our children — a place of learning, faith, and growth.',
    event: 'Kingdom Academy',
    date: 'May 2026',
    image: christianSchoolImg,
  },
  {
    id: 'cm-14',
    title: 'Story Time in Bible Class',
    description: 'Children gathered around illustrated Bible stories during Sunday school reading time.',
    event: 'Bible Class',
    date: 'June 2026',
    image: kidsReading,
    pinned: true,
  },
  {
    id: 'cm-15',
    title: 'Learning Together in Class',
    description: 'Students helping one another through their lessons with volunteer teachers.',
    event: 'Bible Class',
    date: 'June 2026',
    image: childrenLearningClass,
    pinned: true,
  },
  {
    id: 'cm-16',
    title: 'Walking Together in Faith',
    description: 'Friends walking to the Sunday school compound with joy and expectation.',
    event: 'Outreach',
    date: 'July 2026',
    image: africaKidsSchool,
  },
  {
    id: 'cm-17',
    title: 'Friendship & Joy',
    description: 'Laughter and friendship filling the children’s ministry campus.',
    event: 'Sunday Gathering',
    date: 'July 2026',
    image: childrenJoy,
  },
  {
    id: 'cm-18',
    title: 'Big Family Smiles',
    description: 'Teachers and students celebrating another blessed Sunday together.',
    event: 'Sunday Gathering',
    date: 'July 2026',
    image: schoolKidsSmiling,
  },
  {
    id: 'cm-19',
    title: 'New Notebooks, New Hope',
    description: 'Fresh notebooks ready for a new term of learning and growth.',
    event: 'School Supplies',
    date: 'July 2026',
    image: notebookWriting,
  },
  {
    id: 'cm-20',
    title: 'Our Growing Family',
    description: 'The children’s ministry family standing together in faith and love.',
    event: 'Choir & Worship',
    date: 'July 2026',
    image: africanChildren,
  },
];

let cache: ChildrenMemoryPhoto[] = INITIAL_CHILDREN_GALLERY.map((item) => ({ ...item }));
const listeners = new Set<() => void>();

function normalize(items: ChildrenMemoryPhoto[]): ChildrenMemoryPhoto[] {
  return items.map((item) => ({
    ...item,
    event: (item.event || 'General').trim() || 'General',
  }));
}

function emit() {
  listeners.forEach((fn) => fn());
}

function settle(snapshot: ChildrenMemoryPhoto[], action: string, payload: Record<string, unknown>) {
  void apiAction(action, payload).then((result) => {
    if (!result.ok) {
      cache = snapshot;
      emit();
      console.error(`Children gallery save failed: ${result.error || action}`);
      return;
    }
    const originalId = typeof payload.id === 'string' ? payload.id : '';
    if (result.id && originalId && result.id !== originalId) {
      cache = cache.map((item) => (item.id === originalId ? { ...item, id: result.id as string } : item));
      emit();
    }
  });
}

export function hydrateChildrenMemories(items: ChildrenMemoryPhoto[]) {
  cache = Array.isArray(items) ? normalize(items) : [];
  emit();
}

export function getChildrenMemories(): ChildrenMemoryPhoto[] {
  return cache;
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
const WEEKLY_ROTATION_START = Date.UTC(2026, 11, 14);

export function orderChildrenMemoriesForDisplay(
  list: ChildrenMemoryPhoto[],
  now: Date = new Date()
): ChildrenMemoryPhoto[] {
  const uploadOrder = list.slice().reverse();
  const pinned = uploadOrder.filter((item) => item.pinned);
  const unpinned = uploadOrder.filter((item) => !item.pinned);
  if (unpinned.length < 2) return [...pinned, ...unpinned];
  const week = Math.floor((now.getTime() - WEEKLY_ROTATION_START) / WEEK_MS);
  const shift = ((week % unpinned.length) + unpinned.length) % unpinned.length;
  if (shift === 0) return [...pinned, ...unpinned];
  return [...pinned, ...unpinned.slice(shift), ...unpinned.slice(0, shift)];
}

export function getChildrenMemoryEvents(): string[] {
  const events = Array.from(new Set(cache.map((item) => item.event).filter(Boolean)));
  return events.sort((a, b) => a.localeCompare(b));
}

export function addChildrenMemory(item: ChildrenMemoryPhoto) {
  const snapshot = cache;
  cache = normalize([item, ...cache]);
  emit();
  settle(snapshot, 'children_gallery_add', { item });
}

export function updateChildrenMemory(item: ChildrenMemoryPhoto) {
  const snapshot = cache;
  cache = normalize(cache.map((entry) => (entry.id === item.id ? { ...item } : entry)));
  emit();
  settle(snapshot, 'children_gallery_update', { item });
}

export function removeChildrenMemory(id: string) {
  const snapshot = cache;
  cache = cache.filter((item) => item.id !== id);
  emit();
  settle(snapshot, 'children_gallery_delete', { id });
}

export function toggleChildrenMemoryPin(id: string) {
  const snapshot = cache;
  cache = cache.map((item) => (item.id === id ? { ...item, pinned: !item.pinned } : item));
  emit();
  settle(snapshot, 'children_gallery_toggle_pin', { id });
}

export function renameChildrenMemoryEvent(oldEvent: string, newEvent: string) {
  const next = newEvent.trim();
  if (!next || next === oldEvent) return;
  const snapshot = cache;
  cache = cache.map((item) => (item.event === oldEvent ? { ...item, event: next } : item));
  emit();
  settle(snapshot, 'children_gallery_rename_event', { oldEvent, newEvent: next });
}

export function subscribeChildrenMemories(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
