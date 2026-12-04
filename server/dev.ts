import crypto from 'node:crypto';

/** Developer mode password. Override with the DEV_PASSWORD environment variable. */
export const DEV_PASSWORD = process.env.DEV_PASSWORD || 'mischief-managed';

const digest = (s: string) => crypto.createHash('sha256').update(s).digest();

/** Timing-safe password check with a lockout after repeated wrong guesses (across all connections). */
let fails = 0;
let lockedUntil = 0;
export function checkDevPassword(given: unknown): 'ok' | 'bad' | 'locked' {
  if (Date.now() < lockedUntil) return 'locked';
  if (typeof given === 'string' && crypto.timingSafeEqual(digest(given.trim()), digest(DEV_PASSWORD))) {
    fails = 0;
    return 'ok';
  }
  if (++fails >= 10) {
    fails = 0;
    lockedUntil = Date.now() + 10 * 60_000;
  }
  return 'bad';
}
