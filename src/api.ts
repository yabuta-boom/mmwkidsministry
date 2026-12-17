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
    };
  } catch {
    return { authenticated: false };
  }
}

export async function loginAdmin(email: string, password: string): Promise<AuthResult> {
  try {
    const res = await fetch(`${API_BASE}/api/admin/login.php`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await readJson(res);
    if (res.ok && data && data.ok === true) {
      return { ok: true, email: typeof data.email === 'string' ? data.email : email };
    }
    return {
      ok: false,
      error: data && typeof data.error === 'string'
        ? data.error
        : 'Unable to sign in. Please try again.',
    };
  } catch {
    return { ok: false, error: 'Network error. Please check your connection and try again.' };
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
