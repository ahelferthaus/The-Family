/**
 * The auth contract, separate from the provider that implements it.
 *
 * Split out for two reasons. Fast Refresh wants a module to export components
 * or values, not both, and a file holding a provider plus a hook plus types is
 * exactly the mixture it cannot reload cleanly. More usefully, this file is the
 * contract on its own: it says what every screen may ask of authentication
 * without saying anything about how the answer is produced.
 *
 * That matters because the implementation is going to change. Today
 * `auth.tsx` checks a passcode in the browser. After the Supabase step in
 * INTEGRATION_GUIDE.md it will call an API and let row-level security do the
 * scoping. Screens import from here and never notice.
 */

import { createContext, useContext } from 'react';
import type { Member, MemberRole } from './familyStore';

export type SignInResult =
  | { ok: true }
  | { ok: false; reason: 'wrong-passcode'; attemptsLeft: number }
  | { ok: false; reason: 'locked-out'; retryInMs: number }
  | { ok: false; reason: 'no-such-member' };

export interface NewMemberInput {
  firstName: string;
  name: string;
  role: MemberRole;
  age?: number;
  color: string;
  /** Optional. A member without one opens their section without a code. */
  passcode?: string;
}

export interface AuthValue {
  members: Member[];
  /** Null until somebody picks a profile and clears its passcode. */
  currentMember: Member | null;
  /** True when the signed-in member administers the roster. */
  isOwner: boolean;
  /** False when local storage refused the last write, so the UI can say so. */
  persistent: boolean;

  signIn: (memberId: string, passcode: string) => Promise<SignInResult>;
  signOut: () => void;

  // Owner-only. Each throws if called by anyone else, so a mistake in a
  // component surfaces immediately rather than quietly editing the roster.
  addMember: (input: NewMemberInput) => Promise<Member>;
  removeMember: (memberId: string) => void;
  setPasscode: (memberId: string, passcode: string) => Promise<void>;
  clearPasscode: (memberId: string) => void;
  updateMember: (
    memberId: string,
    patch: Partial<Pick<Member, 'firstName' | 'name' | 'age' | 'color'>>,
  ) => void;
}

export const AuthContext = createContext<AuthValue | undefined>(undefined);

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside an AuthProvider');
  return ctx;
}
