import { motion } from 'framer-motion';
import { Plane, Laptop, Trophy, Globe, Plus } from 'lucide-react';
import { savingsGoals } from '@/data/mockData';

function getGoalIcon(title: string) {
  if (title.includes('Trip') || title.includes('Travel')) return Plane;
  if (title.includes('Laptop')) return Laptop;
  if (title.includes('Camp') || title.includes('Sports')) return Trophy;
  if (title.includes('Europe')) return Globe;
  return Trophy;
}

function getGoalColor(title: string): string {
  if (title.includes('Trip') || title.includes('Travel')) return '#E87A5D';
  if (title.includes('Laptop')) return '#4A7CFF';
  if (title.includes('Camp')) return '#8E6BC9';
  if (title.includes('Europe')) return '#D4A843';
  return '#4CAF7A';
}

function getGoalBg(title: string): string {
  if (title.includes('Trip') || title.includes('Travel')) return '#FDEBE6';
  if (title.includes('Laptop')) return '#EBF0FF';
  if (title.includes('Camp')) return '#F0EBF8';
  if (title.includes('Europe')) return '#FDF6E3';
  return '#E8F5E9';
}

export default function SavingsGoalsSection() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.35, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
      className="bg-white border border-border-light rounded-card p-6 shadow-card hover:shadow-card-hover transition-shadow duration-250"
    >
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-semibold text-lg text-text-primary tracking-tight">Savings Goals</h2>
        <button className="flex items-center gap-1.5 px-3 py-1.5 bg-accent-blue text-white text-[13px] font-medium rounded-btn hover:opacity-90 transition-opacity">
          <Plus className="w-3.5 h-3.5" />
          New Goal
        </button>
      </div>

      <div className="space-y-4">
        {savingsGoals.map((goal, index) => {
          const Icon = getGoalIcon(goal.title);
          const color = getGoalColor(goal.title);
          const bg = getGoalBg(goal.title);
          const percentage = Math.round((goal.current / goal.target) * 100);

          return (
            <motion.div
              key={goal.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                delay: 0.5 + index * 0.08,
                duration: 0.5,
                ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
              }}
              className="p-4 rounded-btn border border-border-light hover:bg-surface-overlay transition-colors cursor-pointer group"
            >
              {/* Top Row */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: bg }}
                  >
                    <Icon className="w-4 h-4" style={{ color }} />
                  </div>
                  <span className="text-[13px] text-text-primary font-medium">{goal.title}</span>
                </div>
                <span className="text-[13px] font-mono text-text-secondary">
                  ${goal.target.toLocaleString()}
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full rounded-tag overflow-hidden h-2 bg-border-light mb-2.5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{
                    duration: 0.8,
                    delay: 0.8 + index * 0.15,
                    ease: [0.4, 0, 0.2, 1],
                  }}
                  className="h-full rounded-tag"
                  style={{ backgroundColor: color }}
                />
              </div>

              {/* Bottom Row */}
              <div className="flex items-center justify-between">
                <span className="text-[13px] text-text-primary font-medium">
                  ${goal.current.toLocaleString()}
                  <span className="text-[11px] text-text-secondary font-normal"> of ${goal.target.toLocaleString()}</span>
                </span>
                <span className="text-[11px] font-medium" style={{ color }}>
                  {percentage}%
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
