export const ADMIN_EMAIL = 'yeabseramekbeb@gmail.com';
export const ADMIN_PASSWORD = '#1Yeabsera';

export function isAdminCredentials(email: string, secret: string): boolean {
  return email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase() && secret.trim() === ADMIN_PASSWORD;
}
