/**
 * Passcode hashing for the device profile lock.
 *
 * WHAT THIS IS NOT
 * ----------------
 * This is a device lock, not authentication. It keeps a sibling out of your
 * section on the family laptop. It does not protect anything from someone who
 * can open the browser's developer tools, read localStorage, or copy the disk —
 * the check happens in the browser, so the browser can be told to skip it.
 *
 * Real per-member accounts arrive with the Supabase step in
 * INTEGRATION_GUIDE.md, where the check moves to a server nobody in the family
 * controls from the client.
 *
 * Given that, why hash at all rather than compare plain strings?
 *
 *  1. People reuse passcodes. A four-digit code a teenager also uses on their
 *     phone should not sit in readable form in a file that gets synced,
 *     screenshared, or handed to a repair shop.
 *  2. Storing plaintext trains the wrong habit into the codebase. When this is
 *     swapped for Supabase, the shape of the record should already be right.
 *
 * PBKDF2-SHA-256 through Web Crypto: no dependency, available in every browser
 * this app supports, and deliberately slow enough that guessing a four-digit
 * code by brute force is not instant. It is not Argon2id; for a local lock with
 * a small keyspace, the honest defence is the lockout in familyStore, not the
 * hash.
 */

/**
 * Deliberately high for a four-digit keyspace. 10,000 possible codes is nothing
 * to a fast hash, so the work factor is what makes an offline sweep tedious
 * rather than instantaneous. Costs roughly a tenth of a second on entry, which
 * nobody notices once.
 */
const ITERATIONS = 310_000;
const KEY_LENGTH_BITS = 256;
const SALT_BYTES = 16;

/** Hex, so the stored record stays readable and diffable. */
function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function fromHex(hex: string): ArrayBuffer {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes.buffer;
}

export interface PasscodeRecord {
  /** Hex-encoded PBKDF2 output. */
  hash: string;
  /** Hex-encoded per-member random salt. */
  salt: string;
  iterations: number;
  /** So a future change of algorithm can migrate rather than lock people out. */
  algorithm: 'PBKDF2-SHA256';
}

async function derive(passcode: string, salt: ArrayBuffer, iterations: number): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(passcode),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    key,
    KEY_LENGTH_BITS,
  );
  return toHex(bits);
}

/** Build a stored record for a new or changed passcode. */
export async function hashPasscode(passcode: string): Promise<PasscodeRecord> {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const hash = await derive(passcode, salt.buffer, ITERATIONS);
  return { hash, salt: toHex(salt.buffer), iterations: ITERATIONS, algorithm: 'PBKDF2-SHA256' };
}

/**
 * Check an attempt against a stored record.
 *
 * Uses the record's own iteration count rather than the current constant, so
 * raising ITERATIONS later does not lock out everyone who set a code before.
 */
export async function verifyPasscode(passcode: string, record: PasscodeRecord): Promise<boolean> {
  const candidate = await derive(passcode, fromHex(record.salt), record.iterations);
  return timingSafeEqual(candidate, record.hash);
}

/**
 * Constant-time comparison.
 *
 * Barely matters for a local lock — an attacker with the disk has the hash
 * anyway — but a comparison that leaks its answer through timing is the kind of
 * thing that gets copied into the Supabase version, where it would matter.
 */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export const PASSCODE_MIN_LENGTH = 4;
export const PASSCODE_MAX_LENGTH = 32;

/** Returns null when acceptable, or the reason it is not. */
export function validatePasscode(passcode: string): string | null {
  if (passcode.length < PASSCODE_MIN_LENGTH) {
    return `Use at least ${PASSCODE_MIN_LENGTH} characters.`;
  }
  if (passcode.length > PASSCODE_MAX_LENGTH) {
    return `Use at most ${PASSCODE_MAX_LENGTH} characters.`;
  }
  // Not a strength meter. It catches the two codes that get typed by reflex and
  // then shared with the whole house.
  if (/^(\d)\1+$/.test(passcode)) return 'Avoid a single repeated digit.';
  if (['1234', '0000', '1111', '123456'].includes(passcode)) {
    return 'That code is too easy to guess.';
  }
  return null;
}
