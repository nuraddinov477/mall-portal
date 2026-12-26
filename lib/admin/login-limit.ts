// Keys of the two login counters (N14); the counting itself is lib/rate-limit.ts.
// The email counter includes the IP. With the email alone, a stranger could send 10 wrong
// passwords for the admin's email every 15 minutes and lock the admin out of their own panel.
// Now such a stranger only locks out their own address. The IP goes first because the key is
// cut at 200 characters (an email may be 254), and the IP must never be the part that is cut.
export function loginLimitKeys(email: string, ip: string): { byEmailAndIp: string; byIp: string } {
  const address = ip.slice(0, 45); // the longest IPv6 text
  return { byEmailAndIp: `login-email:${address}:${email}`, byIp: `login-ip:${address}` };
}

// Keys of the two counters of 6-digit codes (Stage 5.8). Only someone who knows the password gets
// this far. The counter with the IP is the stricter one, so a thief locks out their own address
// first; the one without it stops guessing from many addresses at once.
export function codeLimitKeys(userId: string, ip: string): { byUserAndIp: string; byUser: string } {
  return { byUserAndIp: `code-ip:${ip.slice(0, 45)}:${userId}`, byUser: `code-user:${userId}` };
}
