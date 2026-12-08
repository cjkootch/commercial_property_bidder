import { describe, expect, it } from "vitest";
import {
  RESUME_VALUE,
  SHELVED_ON,
  outboundDisabledReason,
  outboundEnabled,
} from "./outbound-enabled";

describe("outboundEnabled", () => {
  it("is OFF when the variable is unset — the stop ships with the code", () => {
    // The whole point. Every pre-existing kill switch defaults to SENDING and
    // needs an env var to stop; setting production env vars is refused for the
    // session that shelved this, so a default-on switch would stop nothing.
    expect(outboundEnabled(undefined)).toBe(false);
  });

  it("is OFF for empty or blank values", () => {
    expect(outboundEnabled("")).toBe(false);
    expect(outboundEnabled("   ")).toBe(false);
  });

  it("resumes only on the exact value", () => {
    expect(outboundEnabled("on")).toBe(true);
    expect(outboundEnabled(" ON ")).toBe(true);
    expect(outboundEnabled("On")).toBe(true);
  });

  it("is OFF for the values someone might GUESS", () => {
    // A half-remembered spelling must not reopen the taps on a shelved program.
    for (const v of ["true", "1", "yes", "enabled", "off", "0", "false", "no"]) {
      expect(outboundEnabled(v), `OUTBOUND_ENABLED=${v}`).toBe(false);
    }
  });
});

describe("outboundDisabledReason", () => {
  it("says which channel, why, and how to undo it", () => {
    const r = outboundDisabledReason("email");
    expect(r).toContain("email");
    expect(r).toContain(SHELVED_ON);
    expect(r).toContain(`OUTBOUND_ENABLED=${RESUME_VALUE}`);
    expect(outboundDisabledReason("sms")).toContain("sms");
  });
});
