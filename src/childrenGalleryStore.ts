import { apiAction } from './api';

export interface ChildrenMemoryImageMeta {
  width: number;
  height: number;
  placeholder?: string;
}

export interface ChildrenMemoryPhoto {
  id: string;
  title: string;
  description: string;
  event: string;
  date: string;
  image: string;
  images?: string[];
  imageMeta?: ChildrenMemoryImageMeta[];
  video?: string;
  pinned?: boolean;
}

export const INITIAL_CHILDREN_GALLERY: ChildrenMemoryPhoto[] = [];

let cache: ChildrenMemoryPhoto[] = [];
const listeners = new Set<() => void>();

export function getChildrenMemoryImages(item: ChildrenMemoryPhoto): string[] {
  const images = Array.isArray(item.images)
    ? item.images.filter((img) => typeof img === 'string' && img.trim() !== '')
    : [];
  if (images.length > 0) return images;
  return item.image ? [item.image] : [];
}

function normalize(items: ChildrenMemoryPhoto[]): ChildrenMemoryPhoto[] {
  return items.map((item) => {
    const images = getChildrenMemoryImages(item);
    return {
      ...item,
      event: (item.event || 'General').trim() || 'General',
      image: images[0] || '',
      images,
    };
  });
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

export function orderChildrenMemoriesForDisplay(
  list: ChildrenMemoryPhoto[]
): ChildrenMemoryPhoto[] {
  // Posts arrive in their saved manual order (sort_order). Pinned posts always
  // stay at the front. Inside the pinned group and the normal group, the
  // saved drag order is kept.
  const pinned: ChildrenMemoryPhoto[] = [];
  const normal: ChildrenMemoryPhoto[] = [];
  list.forEach((item) => {
    if (item.pinned) {
      pinned.push(item);
    } else {
      normal.push(item);
    }
  });
  return [...pinned, ...normal];
}

export async function reorderChildrenMemoryCards(ids: string[]) {
  if (ids.length === 0) return { ok: false, error: 'No memories to reorder.' };
  const snapshot = cache;
  const byId = new Map(cache.map((item) => [item.id, item]));
  const ordered: ChildrenMemoryPhoto[] = [];
  ids.forEach((id) => {
    const item = byId.get(id);
    if (item) {
      ordered.push(item);
      byId.delete(id);
    }
  });
  byId.forEach((item) => ordered.push(item));
  cache = normalize(ordered);
  emit();
  const result = await apiAction('children_gallery_reorder', { ids });
  if (!result.ok) {
    cache = snapshot;
    emit();
  }
  return result;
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

export interface ChildrenMemoryBatchPhoto {
  existing?: boolean;
  image: string;
}

export interface ChildrenMemoryBatchInput {
  existingId?: string | null;
  photos: ChildrenMemoryBatchPhoto[];
  title: string;
  description: string;
  event: string;
  date: string;
  video?: string;
}

export async function saveChildrenMemoryBatch(input: ChildrenMemoryBatchInput) {
  const snapshot = cache;
  const photos = input.photos.filter((photo) => Boolean(photo.image));
  if (photos.length === 0) {
    return { ok: false, error: 'At least one photo is required.' };
  }
  const images = photos.map((photo) => photo.image);
  const existingId = input.existingId || '';
  const existingIndex = existingId ? cache.findIndex((item) => item.id === existingId) : -1;
  const existing = existingIndex >= 0 ? cache[existingIndex] : undefined;
  const video = (input.video || '').trim();
  const stamp = Date.now();

  const base: ChildrenMemoryPhoto = existing ?? {
    id: `child-mem-${stamp}`,
    title: '',
    description: '',
    event: 'General',
    date: 'Current Term',
    image: '',
    images: [],
  };
  const nextItem: ChildrenMemoryPhoto = {
    ...base,
    title: input.title,
    description: input.description,
    event: input.event,
    date: input.date,
    image: images[0],
    images,
  };
  if (video) {
    nextItem.video = video;
  } else {
    delete nextItem.video;
  }

  if (existing && existingIndex >= 0) {
    cache = normalize(cache.map((entry) => (entry.id === existingId ? nextItem : entry)));
  } else {
    cache = normalize([nextItem, ...cache]);
  }
  emit();

  const result = await apiAction('children_gallery_batch', {
    existingId: existingId || undefined,
    photos: photos.map((photo) => ({ image: photo.image })),
    title: input.title,
    description: input.description,
    event: input.event,
    date: input.date,
    video: video || undefined,
  });
  if (!result.ok) {
    cache = snapshot;
    emit();
    return result;
  }
  const saved = result.item as ChildrenMemoryPhoto | undefined;
  if (saved) {
    if (existing && existingIndex >= 0) {
      cache = normalize(cache.map((entry) => (entry.id === existingId ? saved : entry)));
    } else {
      cache = normalize(cache.map((entry) => (entry.id === nextItem.id ? saved : entry)));
    }
    emit();
  }
  return result;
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
