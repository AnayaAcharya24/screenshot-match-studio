import { afterEach, describe, expect, it, vi } from "vitest";
import { processEmailQueue } from "@/lib/email-delivery.server";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("email delivery safety", () => {
  it("does not contact Resend while delivery is disabled", async () => {
    vi.stubEnv("EMAIL_DELIVERY_ENABLED", "false");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(processEmailQueue()).resolves.toEqual({ ok: false, status: "disabled", processed: 0 });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("does not contact Resend without both the secure key and verified sender", async () => {
    vi.stubEnv("EMAIL_DELIVERY_ENABLED", "true");
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("RESEND_FROM_EMAIL", "");
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(processEmailQueue()).resolves.toEqual({ ok: false, status: "not_configured", processed: 0 });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
