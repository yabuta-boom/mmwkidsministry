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

export interface ChildrenMemoryPhoto {
  id: string;
  title: string;
  description: string;
  event: string;
  date: string;
  image: string;
  pinned?: boolean;
}

const STORAGE_KEY = 'mmw_children_memory_gallery_v2';

const INITIAL_SEED: ChildrenMemoryPhoto[] = [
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
];

let cache: ChildrenMemoryPhoto[] | null = null;
const listeners = new Set<() => void>();

function normalize(items: ChildrenMemoryPhoto[]): ChildrenMemoryPhoto[] {
  return items.map((x) => ({ ...x, event: (x.event || 'General').trim() || 'General' }));
}

function load(): ChildrenMemoryPhoto[] {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    cache = raw ? normalize(JSON.parse(raw) as ChildrenMemoryPhoto[]) : INITIAL_SEED.map((x) => ({ ...x }));
  } catch {
    cache = INITIAL_SEED.map((x) => ({ ...x }));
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

export function getChildrenMemories(): ChildrenMemoryPhoto[] {
  return load();
}

export function getChildrenMemoryEvents(): string[] {
  const events = Array.from(new Set(load().map((x) => x.event).filter(Boolean)));
  return events.sort((a, b) => a.localeCompare(b));
}

export function addChildrenMemory(item: ChildrenMemoryPhoto) {
  cache = [item, ...load()];
  persist();
  emit();
}

export function updateChildrenMemory(item: ChildrenMemoryPhoto) {
  cache = load().map((x) => (x.id === item.id ? { ...item } : x));
  persist();
  emit();
}

export function removeChildrenMemory(id: string) {
  cache = load().filter((x) => x.id !== id);
  persist();
  emit();
}

export function toggleChildrenMemoryPin(id: string) {
  cache = load().map((x) => (x.id === id ? { ...x, pinned: !x.pinned } : x));
  persist();
  emit();
}

export function renameChildrenMemoryEvent(oldEvent: string, newEvent: string) {
  const next = newEvent.trim();
  if (!next || next === oldEvent) return;
  cache = load().map((x) => (x.event === oldEvent ? { ...x, event: next } : x));
  persist();
  emit();
}

export function subscribeChildrenMemories(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function resetChildrenMemories() {
  cache = INITIAL_SEED.map((x) => ({ ...x }));
  persist();
  emit();
}
