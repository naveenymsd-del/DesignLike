/**
 * Report reasons, shared by the form (client) and the server action. Kept out of actions.ts:
 * a "use server" module may only export async functions, so a client importing a constant
 * from it gets a server reference instead of the array.
 */
export const REPORT_REASONS = [
  ["broken", "Code or download doesn't work"],
  ["misleading", "Description doesn't match the resource"],
  ["copyright", "Copied or infringing work"],
  ["inappropriate", "Offensive or harmful content"],
  ["malware", "Contains malicious code"],
  ["other", "Something else"],
] as const;
