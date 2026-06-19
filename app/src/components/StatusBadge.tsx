interface StatusBadgeProps {
  status: 'urgent' | 'upcoming' | 'completed' | 'on-track' | 'at-risk' | 'pending' | 'approved' | 'denied' | string;
  children: React.ReactNode;
  className?: string;
}

const statusStyles: Record<string, { bg: string; text: string }> = {
  urgent: { bg: 'bg-accent-coral-soft', text: 'text-accent-coral' },
  upcoming: { bg: 'bg-accent-blue-soft', text: 'text-accent-blue' },
  completed: { bg: 'bg-accent-green-soft', text: 'text-accent-green' },
  'on-track': { bg: 'bg-accent-blue-soft', text: 'text-accent-blue' },
  'at-risk': { bg: 'bg-accent-coral-soft', text: 'text-accent-coral' },
  pending: { bg: 'bg-accent-gold-soft', text: 'text-accent-gold' },
  approved: { bg: 'bg-accent-green-soft', text: 'text-accent-green' },
  denied: { bg: 'bg-accent-coral-soft', text: 'text-accent-coral' },
};

export default function StatusBadge({ status, children, className = '' }: StatusBadgeProps) {
  const style = statusStyles[status] || { bg: 'bg-border-light', text: 'text-text-secondary' };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-tag text-[11px] font-medium ${style.bg} ${style.text} ${className}`}
    >
      {children}
    </span>
  );
}
