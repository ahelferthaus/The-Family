/**
 * The device-profile-lock implementation of the auth contract.
 *
 * This is the seam. Every screen talks to `useAuth()` from `authContext.ts` and
 * none of them know that the passcode check happens in the browser. When the
 * Supabase step in INTEGRATION_GUIDE.md lands, this file is what gets replaced
 * — `signIn` calls `supabase.auth.signInWithPassword`, the roster comes from
 * the `family_members` table in `schema.sql`, and row-level security does the
 * scoping — while the contract stays put.
 *
 * That is the whole reason this file exists rather than components reaching
 * into `familyStore` directly.
 */

import { useCallback, useMemo, useState, type ReactNode } from 'react';
import {
  clearAttempts,
  loadRoster,
  loadSession,
  lockoutRemaining,
  recordFailedAttempt,
  saveRoster,
  saveSession,
  type Member,
  type Roster,
} from './familyStore';
import { hashPasscode, validatePasscode, verifyPasscode } from './passcode';
import { AuthContext, type AuthValue } from './authContext';

/** Slug from a first name, uniqued against the existing roster. */
function makeId(firstName: string, taken: Set<string>): string {
  const base =
    firstName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'member';
  if (!taken.has(base)) return base;
  for (let n = 2; ; n += 1) {
    const candidate = `${base}-${n}`;
    if (!taken.has(candidate)) return candidate;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [roster, setRoster] = useState<Roster>(() => loadRoster());
  const [currentMemberId, setCurrentMemberId] = useState<string | null>(() => loadSession());
  const [persistent, setPersistent] = useState(true);

  // A session id can outlive the member it points at — the owner removes
  // somebody while their tab is still open. Resolving it to null here rather
  // than clearing it in an effect means that tab simply falls back to the
  // picker on its next render, with no cascading state update.
  const currentMember = useMemo(
    () => roster.members.find((m) => m.id === currentMemberId) ?? null,
    [roster, currentMemberId],
  );

  const isOwner = currentMember?.isOwner ?? false;

  const commit = useCallback((next: Roster) => {
    setRoster(next);
    setPersistent(saveRoster(next));
  }, []);

  const requireOwner = useCallback(
    (action: string) => {
      if (!isOwner) throw new Error(`Only the family owner can ${action}.`);
    },
    [isOwner],
  );

  const signIn = useCallback<AuthValue['signIn']>(
    async (memberId, passcode) => {
      const member = roster.members.find((m) => m.id === memberId);
      if (!member) return { ok: false, reason: 'no-such-member' };

      const locked = lockoutRemaining(memberId);
      if (locked > 0) return { ok: false, reason: 'locked-out', retryInMs: locked };

      // No passcode set means this section is open. That is a deliberate
      // starting state, not an oversight: an owner should be able to use the
      // app before deciding who gets a code.
      if (member.passcode) {
        const ok = await verifyPasscode(passcode, member.passcode);
        if (!ok) {
          const lockedFor = recordFailedAttempt(memberId);
          if (lockedFor > 0) return { ok: false, reason: 'locked-out', retryInMs: lockedFor };
          return { ok: false, reason: 'wrong-passcode', attemptsLeft: -1 };
        }
      }

      clearAttempts(memberId);
      setCurrentMemberId(memberId);
      saveSession(memberId);
      return { ok: true };
    },
    [roster],
  );

  const signOut = useCallback(() => {
    setCurrentMemberId(null);
    saveSession(null);
  }, []);

  const addMember = useCallback<AuthValue['addMember']>(
    async (input) => {
      requireOwner('add a family member');
      const taken = new Set(roster.members.map((m) => m.id));
      const member: Member = {
        id: makeId(input.firstName, taken),
        name: input.name.trim() || input.firstName.trim(),
        firstName: input.firstName.trim(),
        role: input.role,
        age: input.age,
        avatar: '',
        color: input.color,
        isOwner: false,
        createdAt: new Date().toISOString(),
      };
      if (input.passcode) {
        const problem = validatePasscode(input.passcode);
        if (problem) throw new Error(problem);
        member.passcode = await hashPasscode(input.passcode);
      }
      commit({ ...roster, members: [...roster.members, member] });
      return member;
    },
    [roster, commit, requireOwner],
  );

  const removeMember = useCallback<AuthValue['removeMember']>(
    (memberId) => {
      requireOwner('remove a family member');
      // Removing the owner would leave nobody able to administer the roster,
      // and no way back short of clearing browser storage by hand.
      const target = roster.members.find((m) => m.id === memberId);
      if (target?.isOwner) throw new Error('The owner cannot be removed.');
      commit({ ...roster, members: roster.members.filter((m) => m.id !== memberId) });
      clearAttempts(memberId);
    },
    [roster, commit, requireOwner],
  );

  const setPasscode = useCallback<AuthValue['setPasscode']>(
    async (memberId, passcode) => {
      requireOwner('set a passcode');
      const problem = validatePasscode(passcode);
      if (problem) throw new Error(problem);
      const record = await hashPasscode(passcode);
      commit({
        ...roster,
        members: roster.members.map((m) => (m.id === memberId ? { ...m, passcode: record } : m)),
      });
      clearAttempts(memberId);
    },
    [roster, commit, requireOwner],
  );

  const clearPasscode = useCallback<AuthValue['clearPasscode']>(
    (memberId) => {
      requireOwner('remove a passcode');
      commit({
        ...roster,
        members: roster.members.map((m) =>
          m.id === memberId ? { ...m, passcode: undefined } : m,
        ),
      });
      clearAttempts(memberId);
    },
    [roster, commit, requireOwner],
  );

  const updateMember = useCallback<AuthValue['updateMember']>(
    (memberId, patch) => {
      requireOwner('edit a family member');
      commit({
        ...roster,
        members: roster.members.map((m) => (m.id === memberId ? { ...m, ...patch } : m)),
      });
    },
    [roster, commit, requireOwner],
  );

  const value = useMemo<AuthValue>(
    () => ({
      members: roster.members,
      currentMember,
      isOwner,
      persistent,
      signIn,
      signOut,
      addMember,
      removeMember,
      setPasscode,
      clearPasscode,
      updateMember,
    }),
    [
      roster.members,
      currentMember,
      isOwner,
      persistent,
      signIn,
      signOut,
      addMember,
      removeMember,
      setPasscode,
      clearPasscode,
      updateMember,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
