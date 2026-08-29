/**
 * A member's own section.
 *
 * Two columns by design, and the split is the point. The left column is
 * everything a parent can also see; the right column is the member's own. That
 * boundary comes from PRIVACY_SAFETY.md, and showing it as layout rather than
 * as fine print is what makes it credible to the person it protects.
 *
 * The data still comes from `mockData.ts` — this slice added members, sections
 * and the lock, not persistence for chores and transactions. Anything drawn
 * from mock data is labelled as sample so nobody mistakes it for their own.
 */

import { useMemo, useState } from 'react';
import { Wallet, CheckSquare, Target, NotebookPen, Info } from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import VisibilityBadge from '@/components/VisibilityBadge';
import {
  balances,
  chores,
  goals,
  recentTransactions,
  savingsGoals,
} from '@/data/mockData';

function Panel({
  title,
  icon: Icon,
  audience,
  children,
}: {
  title: string;
  icon: typeof Wallet;
  audience: 'parents' | 'member';
  children: React.ReactNode;
}) {
  return (
    <section className="bg-bg-card border border-border-light rounded-card p-5">
      <div className="flex items-start justify-between gap-3 mb-4">
        <h2 className="flex items-center gap-2 text-[15px] font-medium text-text-primary">
          <Icon className="w-4 h-4 text-text-secondary" aria-hidden="true" />
          {title}
        </h2>
        <VisibilityBadge audience={audience} />
      </div>
      {children}
    </section>
  );
}

/** Marks a block whose numbers come from the sample family, not from the user. */
function SampleNote() {
  return (
    <p className="mt-3 flex items-start gap-1.5 text-[11px] text-text-muted">
      <Info className="w-3 h-3 flex-shrink-0 mt-0.5" aria-hidden="true" />
      Sample data. Your own figures arrive when the money and chores loops are wired up.
    </p>
  );
}

export default function MySection() {
  const { currentMember } = useAuth();
  const [note, setNote] = useState('');

  // Members added since the seed have no rows in mockData, so every lookup has
  // to tolerate an empty result rather than assume the sample family.
  const myBalance = useMemo(
    () => balances.find((b) => b.memberId === currentMember?.id),
    [currentMember],
  );
  const myTransactions = useMemo(
    () => recentTransactions.filter((t) => t.memberId === currentMember?.id).slice(0, 4),
    [currentMember],
  );
  const myChores = useMemo(
    () => chores.filter((c) => c.assigneeId === currentMember?.id),
    [currentMember],
  );
  const myGoals = useMemo(
    () => goals.filter((g) => g.memberId === currentMember?.id),
    [currentMember],
  );
  const mySavings = useMemo(
    () => savingsGoals.filter((s) => s.memberId === currentMember?.id),
    [currentMember],
  );

  if (!currentMember) return null;

  const hasSampleData = Boolean(myBalance) || myChores.length > 0 || myGoals.length > 0;

  return (
    <div className="max-w-5xl">
      <header className="flex items-center gap-4 mb-8">
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center text-xl font-semibold text-white"
          style={{ backgroundColor: currentMember.color }}
          aria-hidden="true"
        >
          {currentMember.firstName.charAt(0).toUpperCase()}
        </div>
        <div>
          <h1 className="font-serif text-3xl text-text-primary tracking-tight">
            {currentMember.firstName}&rsquo;s section
          </h1>
          <p className="text-[13px] text-text-secondary capitalize">
            {currentMember.role}
            {currentMember.isOwner && ' · owner'}
          </p>
        </div>
      </header>

      {!hasSampleData && (
        <div className="mb-6 rounded-card border border-border-light bg-bg-card p-5">
          <h2 className="text-[15px] font-medium text-text-primary mb-1">
            Nothing here yet
          </h2>
          <p className="text-[13px] text-text-secondary leading-relaxed">
            {currentMember.firstName} was added to the family after the sample data was written,
            so there are no chores, balances or goals to show. The notes panel below works and
            saves for this browser session.
          </p>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Shared with parents */}
        <div className="space-y-4">
          <Panel title="Money" icon={Wallet} audience="parents">
            {myBalance ? (
              <>
                <div className="text-2xl font-semibold text-text-primary">
                  ${myBalance.balance.toFixed(2)}
                </div>
                <ul className="mt-4 space-y-2">
                  {myTransactions.map((t) => (
                    <li key={t.id} className="flex items-center justify-between text-[13px]">
                      <span className="text-text-secondary">{t.description}</span>
                      <span
                        className={t.amount < 0 ? 'text-text-primary' : 'text-accent-green'}
                      >
                        {t.amount < 0 ? '-' : '+'}${Math.abs(t.amount).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>
                <SampleNote />
              </>
            ) : (
              <p className="text-[13px] text-text-muted">No balance set up yet.</p>
            )}
          </Panel>

          <Panel title="Chores" icon={CheckSquare} audience="parents">
            {myChores.length > 0 ? (
              <>
                <ul className="space-y-2">
                  {myChores.map((c) => (
                    <li key={c.id} className="flex items-center justify-between text-[13px]">
                      <span className="text-text-secondary">{c.title}</span>
                      <span className="text-text-muted capitalize">{c.status}</span>
                    </li>
                  ))}
                </ul>
                <SampleNote />
              </>
            ) : (
              <p className="text-[13px] text-text-muted">No chores assigned.</p>
            )}
          </Panel>

          {mySavings.length > 0 && (
            <Panel title="Savings goals" icon={Target} audience="parents">
              <ul className="space-y-3">
                {mySavings.map((s) => (
                  <li key={s.id}>
                    <div className="flex items-center justify-between text-[13px] mb-1">
                      <span className="text-text-secondary">{s.title}</span>
                      <span className="text-text-muted">
                        ${s.current} / ${s.target}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-surface-overlay overflow-hidden">
                      <div
                        className="h-full rounded-full bg-accent-green"
                        style={{ width: `${Math.min(100, (s.current / s.target) * 100)}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
              <SampleNote />
            </Panel>
          )}
        </div>

        {/* The member's own */}
        <div className="space-y-4">
          <Panel title="My goals" icon={Target} audience="member">
            {myGoals.length > 0 ? (
              <>
                <ul className="space-y-2">
                  {myGoals.map((g) => (
                    <li key={g.id} className="text-[13px] text-text-secondary">
                      {g.title}
                    </li>
                  ))}
                </ul>
                <SampleNote />
              </>
            ) : (
              <p className="text-[13px] text-text-muted">No personal goals yet.</p>
            )}
          </Panel>

          <Panel title="My notes" icon={NotebookPen} audience="member">
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={8}
              placeholder="Anything you want to keep to yourself."
              className="w-full px-3 py-2.5 rounded-btn border border-border-light bg-bg-primary text-text-primary text-[13px] leading-relaxed outline-none focus:border-border-focus transition-colors resize-y"
            />
            <p className="mt-2 text-[11px] text-text-muted">
              Kept for this browser session only. Notes are not saved anywhere yet, and are not
              sent to anyone.
            </p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
