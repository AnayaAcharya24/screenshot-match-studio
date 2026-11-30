import { describe, expect, it } from "vitest";
import { isDemoAdminCredentials, isDemoAdminEmail } from "@/lib/admin-access";

describe("demo administrator access", () => {
  it("accepts only the supplied evaluation credentials", () => {
    expect(isDemoAdminCredentials("admin@appthon.in", "Appathon@2026")).toBe(true);
    expect(isDemoAdminCredentials(" ADMIN@appthon.in ", "Appathon@2026")).toBe(true);
  });

  it("rejects a different password or email", () => {
    expect(isDemoAdminCredentials("admin@appthon.in", "appathon@2026")).toBe(false);
    expect(isDemoAdminCredentials("organiser@appthon.in", "Appathon@2026")).toBe(false);
  });

  it("identifies the reserved demo email so it cannot use live sign-in", () => {
    expect(isDemoAdminEmail("Admin@appthon.in")).toBe(true);
    expect(isDemoAdminEmail("admin@example.com")).toBe(false);
  });
});
