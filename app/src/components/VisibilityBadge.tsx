/**
 * Says who can see a block of content, on the block itself.
 *
 * PRIVACY_SAFETY.md draws the line: money, chores, grades, calendar and
 * requests are visible to parents; personal goals, reflections and private
 * notes belong to the member. That document also says the app is built on
 * "trust, not surveillance" — which only holds if a teenager can tell, at a
 * glance and without reading a policy, which of the two a given panel is.
 *
 * So the marker goes next to the content rather than in a settings screen. A
 * surprise is the thing being designed out.
 */

import { Eye, EyeOff } from 'lucide-react';

type Audience = 'parents' | 'member';

const COPY: Record<Audience, { label: string; icon: typeof Eye; className: string }> = {
  parents: {
    label: 'Parents can see this',
    icon: Eye,
    className: 'bg-accent-gold-soft text-accent-gold',
  },
  member: {
    label: 'Only you can see this',
    icon: EyeOff,
    className: 'bg-accent-green-soft text-accent-green',
  },
};

export default function VisibilityBadge({
  audience,
  /** Overrides the label for a member's own view of their parent-visible data. */
  label,
}: {
  audience: Audience;
  label?: string;
}) {
  const { label: defaultLabel, icon: Icon, className } = COPY[audience];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-tag text-[11px] font-medium ${className}`}
    >
      <Icon className="w-3 h-3" aria-hidden="true" />
      {label ?? defaultLabel}
    </span>
  );
}
