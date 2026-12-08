// MASTER SWITCH for outbound contact with third parties. Shelved 2026-12-08.
//
// The program is shelved, so nothing may reach a prospect again until someone
// deliberately turns it back on. Two channels funnel through one function each
// — sendEmail in lib/integrations/resend.ts and sendSms in
// lib/integrations/twilio.ts — and both consult this first, before credentials,
// before any per-recipient rule, before any network call. One gate, checked at
// the only two places that can actually reach a person.
//
// DEFAULT IS OFF, which is the opposite of how a feature flag normally reads.
// That is deliberate and load-bearing: the existing kill switches
// (DEMAND_AUTOPILOT=0, CLAIM_FOLLOWUP_AUTOPILOT=0) all default to SENDING, so
// they only stop a send once someone sets a variable in Vercel — and setting
// production environment variables is refused for this session (403:
// "Additional permissions are required"). A switch that needed an env var to
// stop sending could not have stopped anything. Defaulting off means the stop
// ships with the code.
//
// To resume, set OUTBOUND_ENABLED=on in the environment. Nothing else needs
// changing; no code here has to be reverted to start sending again.

/** The date the program was shelved, for the refusal message. */
export const SHELVED_ON = "2026-12-08";

/** Exact value required to resume sending. Anything else — unset, empty,
 *  "true", "1", "yes" — leaves outbound OFF. A single explicit spelling means a
 *  half-remembered value cannot accidentally reopen the taps. */
export const RESUME_VALUE = "on";

/** May we contact a third party at all?
 *
 *  `env` is a parameter so the gate is testable without mutating process.env. */
export function outboundEnabled(
  env: string | undefined = process.env.OUTBOUND_ENABLED
): boolean {
  return env?.trim().toLowerCase() === RESUME_VALUE;
}

/** The refusal every blocked send returns. Says why and how to undo it, because
 *  this string is what a future reader will find in a log when they wonder why
 *  nothing is going out. */
export function outboundDisabledReason(channel: "email" | "sms"): string {
  return `${channel} sending is disabled — program shelved ${SHELVED_ON}; set OUTBOUND_ENABLED=${RESUME_VALUE} to resume`;
}
