/**
 * The profile picker. Everything else in the app renders behind this.
 *
 * The notice at the bottom is not decoration. Somebody setting a passcode for
 * their fourteen-year-old will reasonably assume it protects something, and it
 * is better for them to learn what it does here than to find out later.
 */

import { useEffect, useState } from 'react';
import { Star, Lock, ArrowLeft, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import type { Member } from '@/lib/familyStore';
import { lockoutRemaining } from '@/lib/familyStore';

function Avatar({ member, size = 'lg' }: { member: Member; size?: 'lg' | 'sm' }) {
  const dimension = size === 'lg' ? 'w-16 h-16 text-xl' : 'w-10 h-10 text-sm';
  return (
    <div
      className={`${dimension} rounded-full flex items-center justify-center font-semibold text-white flex-shrink-0`}
      style={{ backgroundColor: member.color }}
      aria-hidden="true"
    >
      {member.firstName.charAt(0).toUpperCase()}
    </div>
  );
}

export default function LockScreen() {
  const { members, signIn } = useAuth();
  const [selected, setSelected] = useState<Member | null>(null);
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [lockedFor, setLockedFor] = useState(0);

  // Count a lockout down on screen rather than making somebody guess when it
  // lifts and retry into another failure.
  useEffect(() => {
    if (!selected) return;
    const tick = () => setLockedFor(lockoutRemaining(selected.id));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [selected]);

  const choose = async (member: Member) => {
    setError(null);
    setPasscode('');
    // A member with no passcode has an open section; asking for a code that
    // does not exist would be a dead end.
    if (!member.passcode) {
      await signIn(member.id, '');
      return;
    }
    setSelected(member);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selected || busy) return;
    setBusy(true);
    setError(null);
    const result = await signIn(selected.id, passcode);
    setBusy(false);
    if (result.ok) return;
    setPasscode('');
    if (result.reason === 'locked-out') {
      setLockedFor(result.retryInMs);
      setError('Too many tries. Wait a moment before trying again.');
    } else if (result.reason === 'wrong-passcode') {
      setError('That passcode did not match.');
    } else {
      setError('That family member no longer exists.');
    }
  };

  return (
    <div className="min-h-[100dvh] bg-bg-primary flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-10">
          <Star className="w-5 h-5 text-accent-gold fill-accent-gold mb-3" aria-hidden="true" />
          <h1 className="font-serif text-3xl text-text-primary tracking-tight">The Family</h1>
        </div>

        {selected === null ? (
          <>
            <h2 className="text-center text-[13px] font-medium uppercase tracking-wider text-text-muted mb-6">
              Who&rsquo;s using The Family OS?
            </h2>
            <ul className="grid grid-cols-2 gap-3">
              {members.map((member) => (
                <li key={member.id}>
                  <button
                    type="button"
                    onClick={() => void choose(member)}
                    className="w-full bg-bg-card border border-border-light rounded-card p-5 flex flex-col items-center gap-3 hover:border-accent-blue hover:shadow-card-hover transition-all duration-200"
                  >
                    <Avatar member={member} />
                    <span className="text-[15px] font-medium text-text-primary">
                      {member.firstName}
                    </span>
                    <span className="flex items-center gap-1 text-[11px] text-text-muted">
                      {member.passcode ? (
                        <>
                          <Lock className="w-3 h-3" aria-hidden="true" />
                          Passcode
                        </>
                      ) : (
                        'No passcode'
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <form onSubmit={submit} className="bg-bg-card border border-border-light rounded-card p-6">
            <button
              type="button"
              onClick={() => {
                setSelected(null);
                setError(null);
                setPasscode('');
              }}
              className="flex items-center gap-1.5 text-[13px] text-text-secondary hover:text-text-primary transition-colors mb-5"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Everyone
            </button>

            <div className="flex items-center gap-3 mb-5">
              <Avatar member={selected} size="sm" />
              <div>
                <div className="text-[15px] font-medium text-text-primary">
                  {selected.firstName}
                </div>
                <div className="text-[12px] text-text-muted capitalize">{selected.role}</div>
              </div>
            </div>

            <label htmlFor="passcode" className="block text-[13px] text-text-secondary mb-2">
              Enter your passcode
            </label>
            <input
              id="passcode"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              autoFocus
              value={passcode}
              disabled={lockedFor > 0 || busy}
              onChange={(e) => setPasscode(e.target.value)}
              className="w-full px-3 py-2.5 rounded-btn border border-border-light bg-bg-primary text-text-primary text-[15px] tracking-[0.3em] outline-none focus:border-border-focus transition-colors disabled:opacity-50"
            />

            {error && (
              <p role="alert" className="mt-3 text-[13px] text-accent-coral">
                {error}
              </p>
            )}
            {lockedFor > 0 && (
              <p className="mt-2 text-[13px] text-text-muted">
                Try again in {Math.ceil(lockedFor / 1000)}s.
              </p>
            )}

            <button
              type="submit"
              disabled={lockedFor > 0 || busy || passcode.length === 0}
              className="mt-5 w-full py-2.5 rounded-btn bg-accent-blue text-white text-[14px] font-medium hover:opacity-90 transition-opacity disabled:opacity-40"
            >
              {busy ? 'Checking…' : 'Open my section'}
            </button>
          </form>
        )}

        {/*
          Stated plainly and always visible, not tucked into a settings page.
          The whole point is that nobody forms the wrong belief about it.
        */}
        <div className="mt-8 flex gap-3 rounded-card border border-border-light bg-bg-card p-4">
          <ShieldAlert className="w-4 h-4 text-text-muted flex-shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-[12px] leading-relaxed text-text-secondary">
            <span className="font-medium text-text-primary">This is a device lock, not an account.</span>{' '}
            It keeps family members out of each other&rsquo;s sections on this device. It does not
            protect anything from someone who can open this browser&rsquo;s developer tools or copy
            its files. Real accounts that work across devices arrive with the Supabase step.
          </p>
        </div>
      </div>
    </div>
  );
}
