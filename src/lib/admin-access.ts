// Public evaluation credentials only. These must never be reused for a live account.
export const DEMO_ADMIN_EMAIL = "admin@appthon.in";
export const DEMO_ADMIN_PASSWORD = "Appathon@2026";

export function isDemoAdminEmail(email: string): boolean {
  return email.trim().toLowerCase() === DEMO_ADMIN_EMAIL;
}

export function isDemoAdminCredentials(email: string, password: string): boolean {
  return isDemoAdminEmail(email) && password === DEMO_ADMIN_PASSWORD;
}
