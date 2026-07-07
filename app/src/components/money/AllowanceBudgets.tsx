import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check } from 'lucide-react';

interface BudgetBucket {
  label: string;
  percentage: number;
  color: string;
  bgColor: string;
  spent: number;
  budget: number;
}

interface MemberData {
  id: string;
  name: string;
  avatar: string;
  allowance: string;
  nextDate: string;
  buckets: BudgetBucket[];
  tasks: { label: string; completed: boolean }[];
}

const memberBudgets: MemberData[] = [
  {
    id: 'ethan',
    name: 'Ethan',
    avatar: '/ethan-avatar.jpg',
    allowance: '$50 / week',
    nextDate: 'Dec 20',
    buckets: [
      { label: 'Needs', percentage: 50, color: '#4A7CFF', bgColor: '#EBF0FF', spent: 22.50, budget: 25 },
      { label: 'Wants', percentage: 30, color: '#D4A843', bgColor: '#FDF6E3', spent: 34.99, budget: 15 },
      { label: 'Save', percentage: 20, color: '#4CAF7A', bgColor: '#E8F5E9', spent: 5, budget: 10 },
    ],
    tasks: [
      { label: 'Complete weekly chores', completed: false },
      { label: 'Maintain GPA above 3.5', completed: true },
      { label: 'Attend all soccer practices', completed: true },
    ],
  },
  {
    id: 'livvy',
    name: 'Livvy',
    avatar: '/livvy-avatar.jpg',
    allowance: '$40 / week',
    nextDate: 'Dec 20',
    buckets: [
      { label: 'Needs', percentage: 50, color: '#4A7CFF', bgColor: '#EBF0FF', spent: 15, budget: 20 },
      { label: 'Wants', percentage: 30, color: '#D4A843', bgColor: '#FDF6E3', spent: 22.50, budget: 12 },
      { label: 'Save', percentage: 20, color: '#4CAF7A', bgColor: '#E8F5E9', spent: 8, budget: 8 },
    ],
    tasks: [
      { label: 'Complete weekly chores', completed: true },
      { label: 'Practice volleyball 3x', completed: true },
      { label: 'Finish reading assignment', completed: false },
    ],
  },
  {
    id: 'mom',
    name: 'Mom',
    avatar: '/family-avatar.jpg',
    allowance: 'N/A',
    nextDate: '—',
    buckets: [
      { label: 'Needs', percentage: 55, color: '#4A7CFF', bgColor: '#EBF0FF', spent: 120, budget: 200 },
      { label: 'Wants', percentage: 25, color: '#D4A843', bgColor: '#FDF6E3', spent: 45, budget: 100 },
      { label: 'Save', percentage: 20, color: '#4CAF7A', bgColor: '#E8F5E9', spent: 85, budget: 80 },
    ],
    tasks: [
      { label: 'Review family budget', completed: true },
      { label: 'Update savings plan', completed: false },
    ],
  },
  {
    id: 'dad',
    name: 'Dad',
    avatar: '/family-avatar.jpg',
    allowance: 'N/A',
    nextDate: '—',
    buckets: [
      { label: 'Needs', percentage: 50, color: '#4A7CFF', bgColor: '#EBF0FF', spent: 65, budget: 100 },
      { label: 'Wants', percentage: 30, color: '#D4A843', bgColor: '#FDF6E3', spent: 25, budget: 60 },
      { label: 'Save', percentage: 20, color: '#4CAF7A', bgColor: '#E8F5E9', spent: 40, budget: 40 },
    ],
    tasks: [
      { label: 'Review investments', completed: true },
      { label: 'Pay utilities', completed: true },
    ],
  },
];

const childOrder = ['ethan', 'livvy', 'dad', 'mom'];
const orderedMembers = childOrder.map(id => memberBudgets.find(m => m.id === id)!).filter(Boolean);

export default function AllowanceBudgets() {
  const [activeMember, setActiveMember] = useState(orderedMembers[0]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.45, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
      className="bg-white border border-border-light rounded-card p-6 shadow-card hover:shadow-card-hover transition-shadow duration-250"
    >
      <h2 className="font-semibold text-lg text-text-primary tracking-tight mb-4">Allowance & Budgets</h2>

      {/* Member Selector */}
      <div className="flex items-center gap-2.5 mb-5">
        {orderedMembers.map((member) => (
          <button
            key={member.id}
            type="button"
            onClick={() => setActiveMember(member)}
            aria-pressed={activeMember.id === member.id}
            aria-label={`Show ${member.name}'s budget`}
            className={`relative w-8 h-8 rounded-full overflow-hidden transition-all duration-200 ${
              activeMember.id === member.id
                ? 'ring-2 ring-accent-blue ring-offset-1'
                : 'opacity-60 hover:opacity-100'
            }`}
            title={member.name}
          >
            <img
              src={member.avatar}
              alt={member.name}
              className="w-full h-full object-cover"
            />
          </button>
        ))}
      </div>

      {/* Member Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeMember.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {/* Allowance Status */}
          <div className="mb-4">
            <div className="flex items-baseline justify-between">
              <span className="text-[13px] text-text-primary font-medium">{activeMember.allowance}</span>
              {activeMember.nextDate !== '—' && (
                <span className="text-[11px] text-text-secondary">Next: {activeMember.nextDate}</span>
              )}
            </div>
          </div>

          {/* 50/30/20 Budget Bar */}
          <div className="mb-5">
            <p className="text-[11px] text-text-secondary uppercase tracking-[0.05em] font-medium mb-2">Budget Split</p>
            <div className="w-full h-6 rounded-btn overflow-hidden flex">
              {activeMember.buckets.map((bucket, i) => (
                <motion.div
                  key={bucket.label}
                  initial={{ width: 0 }}
                  animate={{ width: `${bucket.percentage}%` }}
                  transition={{
                    duration: 0.6,
                    delay: 0.2 + i * 0.1,
                    ease: [0.4, 0, 0.2, 1],
                  }}
                  className="h-full relative group cursor-pointer"
                  style={{ backgroundColor: bucket.color }}
                >
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-[10px] text-white font-medium">{bucket.label}</span>
                  </div>
                </motion.div>
              ))}
            </div>
            <div className="flex items-center justify-between mt-2 gap-3">
              {activeMember.buckets.map((bucket) => (
                <div key={bucket.label} className="flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: bucket.color }} />
                  <span className="text-[11px] text-text-secondary">{bucket.label} {bucket.percentage}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Budget Details */}
          <div className="space-y-3 mb-5">
            {activeMember.buckets.map((bucket, i) => (
              <motion.div
                key={bucket.label}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.08, duration: 0.4 }}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[13px] text-text-primary">{bucket.label}</span>
                  <span className={`text-[11px] font-mono ${bucket.spent > bucket.budget ? 'text-accent-coral font-medium' : 'text-text-secondary'}`}>
                    ${bucket.spent.toFixed(2)} / ${bucket.budget.toFixed(2)}
                    {bucket.spent > bucket.budget && ' · over'}
                  </span>
                </div>
                <div className="w-full h-2 rounded-tag overflow-hidden" style={{ backgroundColor: bucket.bgColor }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((bucket.spent / bucket.budget) * 100, 100)}%` }}
                    transition={{
                      duration: 0.6,
                      delay: 0.4 + i * 0.1,
                      ease: [0.4, 0, 0.2, 1],
                    }}
                    className="h-full rounded-tag"
                    style={{ backgroundColor: bucket.color }}
                  />
                </div>
              </motion.div>
            ))}
          </div>

          {/* Tasks */}
          <div>
            <p className="text-[11px] text-text-secondary uppercase tracking-[0.05em] font-medium mb-2.5">Allowance Tasks</p>
            <div className="space-y-2">
              {activeMember.tasks.map((task, i) => (
                <motion.div
                  key={task.label}
                  initial={{ opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + i * 0.06, duration: 0.3 }}
                  className="flex items-center gap-2.5"
                >
                  <div
                    className={`w-4 h-4 rounded-sm flex items-center justify-center flex-shrink-0 ${
                      task.completed ? 'bg-accent-green' : 'border border-accent-coral bg-transparent'
                    }`}
                  >
                    {task.completed && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <span
                    className={`text-[13px] ${
                      task.completed ? 'text-text-secondary line-through' : 'text-text-primary'
                    }`}
                  >
                    {task.label}
                  </span>
                  {!task.completed && (
                    <div className="ml-auto w-1.5 h-1.5 rounded-full bg-accent-coral" />
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
