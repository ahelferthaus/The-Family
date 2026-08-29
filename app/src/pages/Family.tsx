/**
 * Family management. Owner only.
 *
 * Adding a member and issuing them a passcode is the whole reason this screen
 * exists, so both live on one page with no wizard between them.
 *
 * The owner sets passcodes here, which means the owner knows them. That is the
 * agreed model for this slice, and it is stated on the page rather than left to
 * be inferred — a teenager should not have to reverse-engineer who can open
 * their section.
 */

import { useState } from 'react';
import { UserPlus, KeyRound, Trash2, ShieldAlert, Check, X } from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { MEMBER_COLORS, type Member, type MemberRole } from '@/lib/familyStore';
import { PASSCODE_MIN_LENGTH } from '@/lib/passcode';

function MemberRow({ member }: { member: Member }) {
  const { setPasscode, clearPasscode, removeMember } = useAuth();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const save = async () => {
    setError(null);
    try {
      await setPasscode(member.id, value);
      setValue('');
      setEditing(false);
      setSaved(true);
      window.setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not set that passcode.');
    }
  };

  return (
    <li className="bg-bg-card border border-border-light rounded-card p-4">
      <div className="flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold text-white flex-shrink-0"
          style={{ backgroundColor: member.color }}
          aria-hidden="true"
        >
          {member.firstName.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[14px] font-medium text-text-primary truncate">
            {member.firstName}
            {member.isOwner && (
              <span className="ml-2 px-2 py-0.5 rounded-tag bg-accent-blue-soft text-accent-blue text-[10px] font-medium align-middle">
                Owner
              </span>
            )}
          </div>
          {/*
            capitalize is scoped to the role alone. Applied to the whole line it
            also title-cased the passcode state, so "no passcode" read as
            "No Passcode" — which looks like a proper noun rather than a status.
          */}
          <div className="text-[12px] text-text-muted">
            <span className="capitalize">{member.role}</span>
            {member.age ? ` · ${member.age}` : ''}
            {member.passcode ? ' · passcode set' : ' · no passcode'}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {saved && (
            <span className="flex items-center gap-1 text-[12px] text-accent-green">
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              Saved
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              setEditing((e) => !e);
              setError(null);
              setValue('');
            }}
            className="p-2 rounded-btn text-text-secondary hover:bg-surface-overlay transition-colors"
            aria-label={`${member.passcode ? 'Change' : 'Set'} ${member.firstName}'s passcode`}
          >
            <KeyRound className="w-4 h-4" aria-hidden="true" />
          </button>
          {!member.isOwner && (
            <button
              type="button"
              onClick={() => removeMember(member.id)}
              className="p-2 rounded-btn text-text-secondary hover:bg-accent-coral-soft hover:text-accent-coral transition-colors"
              aria-label={`Remove ${member.firstName}`}
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {editing && (
        <div className="mt-4 pt-4 border-t border-border-light">
          <label
            htmlFor={`passcode-${member.id}`}
            className="block text-[13px] text-text-secondary mb-2"
          >
            {member.passcode ? 'New passcode' : 'Passcode'} for {member.firstName}
          </label>
          <div className="flex gap-2">
            <input
              id={`passcode-${member.id}`}
              type="text"
              autoComplete="off"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={`At least ${PASSCODE_MIN_LENGTH} characters`}
              className="flex-1 px-3 py-2 rounded-btn border border-border-light bg-bg-primary text-text-primary text-[14px] outline-none focus:border-border-focus transition-colors"
            />
            <button
              type="button"
              onClick={() => void save()}
              disabled={value.length === 0}
              className="px-4 py-2 rounded-btn bg-accent-blue text-white text-[13px] font-medium hover:opacity-90 transition-opacity disabled:opacity-40"
            >
              Save
            </button>
            {member.passcode && (
              <button
                type="button"
                onClick={() => {
                  clearPasscode(member.id);
                  setEditing(false);
                }}
                className="px-3 py-2 rounded-btn border border-border-light text-text-secondary text-[13px] hover:bg-surface-overlay transition-colors"
              >
                Remove
              </button>
            )}
          </div>
          {error && (
            <p role="alert" className="mt-2 text-[13px] text-accent-coral">
              {error}
            </p>
          )}
          <p className="mt-2 text-[11px] text-text-muted">
            Type the passcode once and tell {member.firstName} what it is. It is stored hashed,
            so it cannot be read back from here — if it is forgotten, set a new one.
          </p>
        </div>
      )}
    </li>
  );
}

function AddMemberForm({ onDone }: { onDone: () => void }) {
  const { addMember, members } = useAuth();
  const [firstName, setFirstName] = useState('');
  const [role, setRole] = useState<MemberRole>('child');
  const [age, setAge] = useState('');
  const [color, setColor] = useState<string>(MEMBER_COLORS[members.length % MEMBER_COLORS.length]);
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!firstName.trim()) {
      setError('A first name is required.');
      return;
    }
    try {
      await addMember({
        firstName: firstName.trim(),
        name: firstName.trim(),
        role,
        age: age ? Number(age) : undefined,
        color,
        passcode: passcode || undefined,
      });
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add that member.');
    }
  };

  return (
    <form onSubmit={submit} className="bg-bg-card border border-border-light rounded-card p-5">
      <h3 className="text-[15px] font-medium text-text-primary mb-4">Add a family member</h3>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="first-name" className="block text-[13px] text-text-secondary mb-1.5">
            First name
          </label>
          <input
            id="first-name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="w-full px-3 py-2 rounded-btn border border-border-light bg-bg-primary text-text-primary text-[14px] outline-none focus:border-border-focus transition-colors"
          />
        </div>

        <div>
          <label htmlFor="role" className="block text-[13px] text-text-secondary mb-1.5">
            Role
          </label>
          <select
            id="role"
            value={role}
            onChange={(e) => setRole(e.target.value as MemberRole)}
            className="w-full px-3 py-2 rounded-btn border border-border-light bg-bg-primary text-text-primary text-[14px] outline-none focus:border-border-focus transition-colors"
          >
            <option value="child">Child</option>
            <option value="parent">Parent</option>
          </select>
        </div>

        <div>
          <label htmlFor="age" className="block text-[13px] text-text-secondary mb-1.5">
            Age <span className="text-text-muted">(optional)</span>
          </label>
          <input
            id="age"
            type="number"
            min={0}
            max={120}
            value={age}
            onChange={(e) => setAge(e.target.value)}
            className="w-full px-3 py-2 rounded-btn border border-border-light bg-bg-primary text-text-primary text-[14px] outline-none focus:border-border-focus transition-colors"
          />
        </div>

        <div>
          <label htmlFor="new-passcode" className="block text-[13px] text-text-secondary mb-1.5">
            Passcode <span className="text-text-muted">(optional)</span>
          </label>
          <input
            id="new-passcode"
            type="text"
            autoComplete="off"
            value={passcode}
            onChange={(e) => setPasscode(e.target.value)}
            placeholder="Leave blank for an open section"
            className="w-full px-3 py-2 rounded-btn border border-border-light bg-bg-primary text-text-primary text-[14px] outline-none focus:border-border-focus transition-colors"
          />
        </div>
      </div>

      <fieldset className="mt-4">
        <legend className="text-[13px] text-text-secondary mb-2">Colour</legend>
        <div className="flex flex-wrap gap-2">
          {MEMBER_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              aria-label={`Colour ${c}`}
              aria-pressed={color === c}
              className={`w-7 h-7 rounded-full transition-transform ${
                color === c ? 'ring-2 ring-offset-2 ring-text-primary scale-110' : ''
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </fieldset>

      {error && (
        <p role="alert" className="mt-4 text-[13px] text-accent-coral">
          {error}
        </p>
      )}

      <div className="mt-5 flex gap-2">
        <button
          type="submit"
          className="px-4 py-2 rounded-btn bg-accent-blue text-white text-[13px] font-medium hover:opacity-90 transition-opacity"
        >
          Add member
        </button>
        <button
          type="button"
          onClick={onDone}
          className="px-4 py-2 rounded-btn border border-border-light text-text-secondary text-[13px] hover:bg-surface-overlay transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function Family() {
  const { members, isOwner, currentMember, persistent } = useAuth();
  const [adding, setAdding] = useState(false);

  if (!isOwner) {
    return (
      <div className="max-w-2xl">
        <h1 className="font-serif text-3xl text-text-primary tracking-tight mb-2">Family</h1>
        <div className="bg-bg-card border border-border-light rounded-card p-6">
          <p className="text-[14px] text-text-secondary leading-relaxed">
            Only the family owner can add members or change passcodes.
            {currentMember && ` You are signed in as ${currentMember.firstName}.`}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <header className="mb-6">
        <h1 className="font-serif text-3xl text-text-primary tracking-tight">Family</h1>
        <p className="text-[13px] text-text-secondary mt-1">
          Add members, and give each one a passcode for their own section.
        </p>
      </header>

      {!persistent && (
        <div className="mb-4 flex gap-3 rounded-card border border-accent-coral bg-accent-coral-soft p-4">
          <ShieldAlert
            className="w-4 h-4 text-accent-coral flex-shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="text-[12px] leading-relaxed text-text-primary">
            <span className="font-medium">Changes are not being saved.</span> This browser refused
            to write to local storage, which happens in private windows and when site data is
            blocked. Members added now will disappear on refresh.
          </p>
        </div>
      )}

      <ul className="space-y-3">
        {members.map((member) => (
          <MemberRow key={member.id} member={member} />
        ))}
      </ul>

      <div className="mt-4">
        {adding ? (
          <AddMemberForm onDone={() => setAdding(false)} />
        ) : (
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-btn border border-dashed border-border-light text-text-secondary text-[13px] hover:border-accent-blue hover:text-accent-blue transition-colors w-full justify-center"
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            Add a family member
          </button>
        )}
      </div>

      {/*
        Both facts belong on the page where passcodes are set, not in a
        document nobody opens.
      */}
      <div className="mt-8 space-y-3">
        <div className="flex gap-3 rounded-card border border-border-light bg-bg-card p-4">
          <ShieldAlert
            className="w-4 h-4 text-text-muted flex-shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="text-[12px] leading-relaxed text-text-secondary">
            <span className="font-medium text-text-primary">
              These passcodes are a device lock, not accounts.
            </span>{' '}
            They keep family members out of each other&rsquo;s sections on this device. They do not
            protect anything from someone who can open this browser&rsquo;s developer tools or copy
            its files, and they do not work on anyone else&rsquo;s phone or laptop.
          </p>
        </div>
        <div className="flex gap-3 rounded-card border border-border-light bg-bg-card p-4">
          <X className="w-4 h-4 text-text-muted flex-shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-[12px] leading-relaxed text-text-secondary">
            <span className="font-medium text-text-primary">You set the passcodes, so you know them.</span>{' '}
            Every member&rsquo;s section marks which panels a parent can see and which are theirs
            alone, but nothing here stops an owner opening a section directly. If you want members
            to hold their own passcode, that changes with real accounts.
          </p>
        </div>
      </div>
    </div>
  );
}
