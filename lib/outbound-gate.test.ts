import { describe, expect, it, vi } from "vitest";

// Proves the gate blocks at the NETWORK boundary, not just in a pure helper:
// fetch is stubbed to throw, so if either function reached it the test fails.
describe("the shelf gate blocks the real send paths", () => {
  it("sendEmail makes no network call with OUTBOUND_ENABLED unset", async () => {
    delete process.env.OUTBOUND_ENABLED;
    process.env.RESEND_API_KEY = "re_test";
    process.env.RESEND_FROM = "leads@greenkeep.us";
    const fetchSpy = vi.fn(() => {
      throw new Error("NETWORK CALL MADE — gate leaked");
    });
    globalThis.fetch = fetchSpy as unknown as typeof fetch;
    const { sendEmail } = await import("@/lib/integrations/resend");
    const r = await sendEmail({ to: "a@b.com", subject: "s", html: "<p>x</p>" });
    expect(r.ok).toBe(false);
    if (r.ok) throw new Error("expected a refusal, got a send");
    expect(r.error).toContain("program shelved");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("sendSms makes no network call with OUTBOUND_ENABLED unset", async () => {
    delete process.env.OUTBOUND_ENABLED;
    process.env.TWILIO_ACCOUNT_SID = "AC_test";
    process.env.TWILIO_AUTH_TOKEN = "<REDACTED>";
    process.env.TWILIO_FROM = "+17135550142";
    const fetchSpy = vi.fn(() => {
      throw new Error("NETWORK CALL MADE — gate leaked");
    });
    globalThis.fetch = fetchSpy as unknown as typeof fetch;
    const { sendSms } = await import("@/lib/integrations/twilio");
    const r = await sendSms({ to: "713-555-0142", body: "hi", kind: "test" });
    expect(r.ok).toBe(false);
    if (r.ok) throw new Error("expected a refusal, got a send");
    expect(r.error).toContain("program shelved");
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
