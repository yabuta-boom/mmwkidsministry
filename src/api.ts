const API_BASE = '';

async function readJson(res: Response): Promise<any> {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

export interface AdminSession {
  authenticated: boolean;
  email?: string;
  role?: 'admin' | 'staff';
}

export interface AuthResult {
  ok: boolean;
  email?: string;
  error?: string;
}

export async function getAdminSession(): Promise<AdminSession> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/session.php`, {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    const data = await readJson(res);
    if (!res.ok || !data || data.authenticated !== true) {
      return { authenticated: false };
    }
    return {
      authenticated: true,
      email: typeof data.email === 'string' ? data.email : undefined,
      role: data.role === 'staff' ? 'staff' : 'admin',
    };
  } catch {
    return { authenticated: false };
  }
}

export async function logoutAdmin(): Promise<void> {
  try {
    await fetch(`${API_BASE}/api/admin/logout.php`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: '{}',
    });
  } catch {
    // The client session is cleared even if the network request fails.
  }
}

export interface ContactPayload {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

export async function sendContactMessage(payload: ContactPayload): Promise<{ ok: boolean; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/contact.php`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await readJson(res);
    if (res.ok && data && data.ok === true) {
      return { ok: true };
    }
    return {
      ok: false,
      error: data && typeof data.error === 'string'
        ? data.error
        : 'We could not send your message right now. Please try again or email us directly.',
    };
  } catch {
    return {
      ok: false,
      error: 'Network error. Please check your connection and try again.',
    };
  }
}

import type { ChildProfile, ContactMessage, Donation, Expense, FinanceIncomeEntry, MemberActivity, MembershipRequest, PaymentProof, PrayerPost, SentMessage } from './types';
import type { MemoryPhotoItem } from './memoryStore';
import type { ChildrenMemoryPhoto } from './childrenGalleryStore';

export interface PublicData {
  children: ChildProfile[];
  prayers: PrayerPost[];
  memory_gallery: MemoryPhotoItem[];
  children_gallery: ChildrenMemoryPhoto[];
  totalRaised: number;
  donorCount: number;
}

export interface AdminData {
  role: 'admin' | 'staff';
  children: ChildProfile[];
  prayers: PrayerPost[];
  donations: Donation[];
  payment_proofs: PaymentProof[];
  membership_requests: MembershipRequest[];
  expenses: Expense[];
  finance_income: FinanceIncomeEntry[];
  memory_gallery: MemoryPhotoItem[];
  children_gallery: ChildrenMemoryPhoto[];
  totalRaised: number;
  donorCount: number;
  childrenCount: number;
  contact_messages: ContactMessage[];
  member_activity: MemberActivity[];
  sent_messages: SentMessage[];
}

export interface ActionResponse {
  ok: boolean;
  error?: string;
  id?: string;
  likes?: number;
  count?: number;
  deleted?: boolean;
  value?: boolean;
  role?: 'admin' | 'staff' | 'member';
  email?: string;
  member?: MembershipRequest;
  sent?: SentMessage | null;
  item?: ChildrenMemoryPhoto;
  items?: ChildrenMemoryPhoto[];
}

export interface MessageAttachmentPayload {
  name: string;
  type: string;
  dataUrl: string;
}

export interface SendAdminMessagePayload {
  to: string;
  subject?: string;
  message: string;
  attachment?: MessageAttachmentPayload;
  contactMessageId?: number;
}

const PUBLIC_DATA_CACHE_KEY = 'mmw_public_data_v1';

function normalizePublicData(data: any): PublicData {
  return {
    children: Array.isArray(data.children) ? data.children : [],
    prayers: Array.isArray(data.prayers) ? data.prayers : [],
    memory_gallery: Array.isArray(data.memory_gallery) ? data.memory_gallery : [],
    children_gallery: Array.isArray(data.children_gallery) ? data.children_gallery : [],
    totalRaised: Number(data.totalRaised) || 0,
    donorCount: Number(data.donorCount) || 0,
  };
}

function cachePublicData(data: PublicData): void {
  try {
    window.localStorage.setItem(PUBLIC_DATA_CACHE_KEY, JSON.stringify(data));
  } catch {
    // Private mode or full storage: ignore and use the network copy.
  }
}

/** Last saved public data, so repeat visits can paint right away. */
export function getCachedPublicData(): PublicData | null {
  try {
    const raw = window.localStorage.getItem(PUBLIC_DATA_CACHE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || data.ok === false) return null;
    return normalizePublicData(data);
  } catch {
    return null;
  }
}

export async function fetchPublicData(): Promise<{ ok: boolean; data?: PublicData; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/data.php`, {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-cache',
      headers: { Accept: 'application/json' },
    });
    const data = await readJson(res);
    if (!res.ok || !data || data.ok !== true) {
      return { ok: false, error: data && typeof data.error === 'string' ? data.error : 'Unable to load site data.' };
    }
    const normalized = normalizePublicData(data);
    cachePublicData(normalized);
    return { ok: true, data: normalized };
  } catch {
    return { ok: false, error: 'Network error while loading site data.' };
  }
}

export async function fetchAdminData(): Promise<{ ok: boolean; data?: AdminData; error?: string }> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/data.php`, {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    const data = await readJson(res);
    if (!res.ok || !data || data.ok !== true) {
      return { ok: false, error: data && typeof data.error === 'string' ? data.error : 'Unable to load admin data.' };
    }
    return {
      ok: true,
      data: {
        role: data.role === 'staff' ? 'staff' : 'admin',
        children: Array.isArray(data.children) ? data.children : [],
        prayers: Array.isArray(data.prayers) ? data.prayers : [],
        donations: Array.isArray(data.donations) ? data.donations : [],
        payment_proofs: Array.isArray(data.payment_proofs) ? data.payment_proofs : [],
        membership_requests: Array.isArray(data.membership_requests) ? data.membership_requests : [],
        expenses: Array.isArray(data.expenses) ? data.expenses : [],
        finance_income: Array.isArray(data.finance_income) ? data.finance_income : [],
        memory_gallery: Array.isArray(data.memory_gallery) ? data.memory_gallery : [],
        children_gallery: Array.isArray(data.children_gallery) ? data.children_gallery : [],
        totalRaised: Number(data.totalRaised) || 0,
        donorCount: Number(data.donorCount) || 0,
        childrenCount: Number(data.childrenCount) || 0,
        contact_messages: Array.isArray(data.contact_messages) ? data.contact_messages : [],
        member_activity: Array.isArray(data.member_activity) ? data.member_activity : [],
        sent_messages: Array.isArray(data.sent_messages) ? data.sent_messages : [],
      },
    };
  } catch {
    return { ok: false, error: 'Network error while loading admin data.' };
  }
}

export async function apiAction(action: string, payload: Record<string, unknown> = {}): Promise<ActionResponse> {
  try {
    const res = await fetch(`${API_BASE}/api/actions.php`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ action, ...payload }),
    });
    const data = await readJson(res);
    if (res.ok && data && data.ok === true) {
      return { ...data, ok: true };
    }
    return {
      ok: false,
      error: data && typeof data.error === 'string' ? data.error : 'Unable to save your changes right now.',
    };
  } catch {
    return { ok: false, error: 'Network error. Please check your connection and try again.' };
  }
}

export async function loginMember(email: string, password: string): Promise<ActionResponse> {
  return apiAction('member_login', { email, password });
}

export async function submitMemberGiving(cycleKey: string, amount: number, screenshot: string): Promise<ActionResponse> {
  return apiAction('member_giving', { cycleKey, amount, screenshot });
}

export async function replyContactMessage(id: number, subject: string, message: string): Promise<ActionResponse> {
  return apiAction('contact_reply', { id, subject, message });
}

export async function sendAdminMessage(payload: SendAdminMessagePayload): Promise<ActionResponse> {
  return apiAction('admin_message_send', { ...payload });
}

export async function deleteAdminMessage(type: 'inbox' | 'sent', id: number): Promise<ActionResponse> {
  return apiAction('messages_delete', { type, id });
}

export async function logoutMember(): Promise<void> {
  await apiAction('member_logout');
}
