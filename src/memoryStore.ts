import { apiAction } from './api';
import type { ChildrenMemoryImageMeta } from './childrenGalleryStore';

export interface MemoryPhotoItem {
  id: string;
  title: string;
  category: 'Class Learning' | 'Events' | 'Summer Camp';
  date: string;
  photographer: string;
  description: string;
  image: string;
  imageMeta?: ChildrenMemoryImageMeta[];
  video?: string;
  pinned?: boolean;
}

export type MemoryCategory = MemoryPhotoItem['category'];

export const INITIAL_MEMORY_GALLERY: MemoryPhotoItem[] = [];

let cache: MemoryPhotoItem[] = [];

const listeners = new Set<() => void>();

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

export function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
