/**
 * The family roster, persisted.
 *
 * Until now this app persisted nothing at all — every page read module-level
 * constants from `data/mockData.ts`, so a refresh reset everything. Members are
 * the first thing that has to survive a refresh, because an owner who adds four
 * people and sets four passcodes should not lose them by closing a tab.
 *
 * Everything here is browser-local. See `passcode.ts` for what that does and
 * does not protect. The read/write pair below is the seam: when the Supabase
 * step in INTEGRATION_GUIDE.md lands, `loadRoster` and `saveRoster` become
 * network calls against the `family_members` table in `schema.sql`, and nothing
 * above this file has to change shape.
 */

import type { PasscodeRecord } from './passcode';
import { familyMembers as seedMembers } from '@/data/mockData';

const STORAGE_KEY = 'family-os.roster';

/**
 * Bumped when the stored shape changes. `loadRoster` discards anything it does
 * not recognise rather than guessing, because a half-migrated roster that
 * silently drops a passcode is worse than starting over from the seed.
 */
const SCHEMA_VERSION = 1;

export type MemberRole = 'parent' | 'child';

export interface Member {
  id: string;
  name: string;
  firstName: string;
  role: MemberRole;
  age?: number;
  avatar: string;
  /** Accent colour, used for the member's avatar and their section header. */
  color: string;
  /**
   * The owner administers the roster: adds members, sets and resets passcodes.
   * Exactly one member holds it, and the store refuses to leave the family
   * without one.
   */
  isOwner: boolean;
  /** Absent means this member's section opens without a code. */
  passcode?: PasscodeRecord;
  createdAt: string;
}

export interface Roster {
  version: number;
  members: Member[];
}

/** Palette offered when adding a member, matching the app's accent tokens. */
export const MEMBER_COLORS = [
  '#4A7CFF', // blue
  '#E87A5D', // coral
  '#4CAF7A', // green
  '#8E6BC9', // purple
  '#D4A843', // gold
  '#5DA9E8', // sky
  '#C96BA1', // rose
  '#6BC9B5', // teal
] as const;

/**
 * First-run roster, converted from the mock family.
 *
 * The first parent becomes the owner so there is somebody who can administer
 * the roster on a fresh install. Nobody starts with a passcode: an owner who
 * has not set one yet should not be locked out of their own app.
 */
function seedRoster(): Roster {
  let ownerAssigned = false;
  const members: Member[] = seedMembers.map((m) => {
    const isOwner = !ownerAssigned && m.role === 'parent';
    if (isOwner) ownerAssigned = true;
    return {
      id: m.id,
      name: m.name,
      firstName: m.firstName,
      role: m.role,
      age: m.age,
      avatar: m.avatar,
      color: m.color,
      isOwner,
      createdAt: new Date(0).toISOString(),
    };
  });
  // A roster with no parent would have no owner at all.
  if (!ownerAssigned && members.length > 0) members[0].isOwner = true;
  return { version: SCHEMA_VERSION, members };
}

function isRoster(value: unknown): value is Roster {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Partial<Roster>;
  return candidate.version === SCHEMA_VERSION && Array.isArray(candidate.members);
}

export function loadRoster(): Roster {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedRoster();
    const parsed: unknown = JSON.parse(raw);
    if (!isRoster(parsed)) return seedRoster();
    return parsed;
  } catch {
    // Private browsing, a disabled storage setting, or corrupt JSON. Falling
    // back to the seed keeps the app usable; it does not pretend the save
    // worked, because saveRoster reports its own failure separately.
    return seedRoster();
  }
}

export function saveRoster(roster: Roster): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(roster));
    return true;
  } catch {
    return false;
  }
}

// ─── Session ──────────────────────────────────────────────────────────────
//
// Who is currently using the device. Deliberately sessionStorage rather than
// localStorage: closing the browser should return the device to the picker, the
// way a shared computer ought to behave. A parent who stays signed in forever on
// the kitchen laptop is the failure this avoids.

const SESSION_KEY = 'family-os.session';

export function loadSession(): string | null {
  try {
    return window.sessionStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function saveSession(memberId: string | null): void {
  try {
    if (memberId === null) window.sessionStorage.removeItem(SESSION_KEY);
    else window.sessionStorage.setItem(SESSION_KEY, memberId);
  } catch {
    // Nothing to do. The member stays signed in for this page load only.
  }
}

// ─── Attempt throttling ───────────────────────────────────────────────────
//
// A four-digit code has ten thousand possibilities, which a determined sibling
// can work through by hand faster than you would think. This is the real
// defence in a local lock, more than the hash is.

const ATTEMPTS_KEY = 'family-os.attempts';
export const MAX_ATTEMPTS = 5;
export const LOCKOUT_MS = 60_000;

interface AttemptState {
  [memberId: string]: { count: number; lockedUntil: number };
}

function loadAttempts(): AttemptState {
  try {
    const raw = window.localStorage.getItem(ATTEMPTS_KEY);
    return raw ? (JSON.parse(raw) as AttemptState) : {};
  } catch {
    return {};
  }
}

function saveAttempts(state: AttemptState): void {
  try {
    window.localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(state));
  } catch {
    // Throttling degrades to none. Recorded here rather than thrown, because
    // failing to store a counter should not stop a parent signing in.
  }
}

/** Milliseconds remaining on a lockout, or 0 when the member may try. */
export function lockoutRemaining(memberId: string): number {
  const entry = loadAttempts()[memberId];
  if (!entry) return 0;
  return Math.max(0, entry.lockedUntil - Date.now());
}

export function recordFailedAttempt(memberId: string): number {
  const state = loadAttempts();
  const entry = state[memberId] ?? { count: 0, lockedUntil: 0 };
  entry.count += 1;
  if (entry.count >= MAX_ATTEMPTS) {
    entry.lockedUntil = Date.now() + LOCKOUT_MS;
    entry.count = 0;
  }
  state[memberId] = entry;
  saveAttempts(state);
  return entry.lockedUntil > Date.now() ? LOCKOUT_MS : 0;
}

export function clearAttempts(memberId: string): void {
  const state = loadAttempts();
  delete state[memberId];
  saveAttempts(state);
}
