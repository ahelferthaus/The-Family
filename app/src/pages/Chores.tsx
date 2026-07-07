import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from 'recharts';
import {
  ChevronDown,
  Flame,
  Trophy,
  Plus,
  GripVertical,
  Check,
  X,
  TrendingUp,
  TrendingDown,
  Minus,
  Award,
  Target,
  Zap,
  Users,
  Clock,
} from 'lucide-react';
import { familyMembers } from '@/data/mockData';
import DashboardCard from '@/components/DashboardCard';

// ─── Types ────────────────────────────────────────────────────────

interface ChoreItem {
  id: string;
  title: string;
  assigneeId: string;
  status: 'pending' | 'done' | 'overdue' | 'verifying';
  day: string;
}

interface RecurringTask {
  id: string;
  frequency: string;
  title: string;
  streak: number;
  assigneeId: string;
}

interface LeaderboardEntry {
  rank: number;
  memberId: string;
  score: number;
  completion: number;
  streak: number;
  trend: 'up' | 'down' | 'flat';
}

// ─── Easing ───────────────────────────────────────────────────────

const easeOutExpo = [0.16, 1, 0.3, 1] as [number, number, number, number];

// ─── Mock Data ────────────────────────────────────────────────────

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const TODAY_INDEX = 3; // Thursday is "today"

const choresByDay: Record<string, ChoreItem[]> = {
  Mon: [
    { id: 'c1', title: 'Take out trash', assigneeId: 'ethan', status: 'done', day: 'Mon' },
    { id: 'c2', title: 'Load dishwasher after dinner', assigneeId: 'livvy', status: 'done', day: 'Mon' },
    { id: 'c3', title: 'Walk the dog', assigneeId: 'mom', status: 'done', day: 'Mon' },
    { id: 'c4', title: 'Vacuum living room', assigneeId: 'dad', status: 'done', day: 'Mon' },
  ],
  Tue: [
    { id: 'c5', title: 'Fold laundry', assigneeId: 'livvy', status: 'done', day: 'Tue' },
    { id: 'c6', title: 'Clean kitchen counters', assigneeId: 'ethan', status: 'done', day: 'Tue' },
    { id: 'c7', title: 'Water plants', assigneeId: 'mom', status: 'done', day: 'Tue' },
    { id: 'c8', title: 'Take out recycling', assigneeId: 'dad', status: 'done', day: 'Tue' },
  ],
  Wed: [
    { id: 'c9', title: 'Load dishwasher after dinner', assigneeId: 'ethan', status: 'pending', day: 'Wed' },
    { id: 'c10', title: 'Take out trash', assigneeId: 'dad', status: 'done', day: 'Wed' },
    { id: 'c11', title: 'Fold laundry', assigneeId: 'livvy', status: 'overdue', day: 'Wed' },
    { id: 'c12', title: 'Walk the dog', assigneeId: 'mom', status: 'done', day: 'Wed' },
    { id: 'c13', title: 'Clean bathroom', assigneeId: 'ethan', status: 'verifying', day: 'Wed' },
  ],
  Thu: [
    { id: 'c14', title: 'Set dinner table', assigneeId: 'livvy', status: 'pending', day: 'Thu' },
    { id: 'c15', title: 'Unload dishwasher', assigneeId: 'ethan', status: 'pending', day: 'Thu' },
    { id: 'c16', title: 'Walk the dog', assigneeId: 'dad', status: 'pending', day: 'Thu' },
    { id: 'c17', title: 'Wipe down bathroom sink', assigneeId: 'mom', status: 'pending', day: 'Thu' },
  ],
  Fri: [
    { id: 'c18', title: 'Take out trash', assigneeId: 'ethan', status: 'pending', day: 'Fri' },
    { id: 'c19', title: 'Vacuum common areas', assigneeId: 'livvy', status: 'pending', day: 'Fri' },
    { id: 'c20', title: 'Clean kitchen after dinner', assigneeId: 'mom', status: 'pending', day: 'Fri' },
    { id: 'c21', title: 'Organize garage tools', assigneeId: 'dad', status: 'pending', day: 'Fri' },
  ],
  Sat: [
    { id: 'c22', title: 'Mow the lawn', assigneeId: 'ethan', status: 'pending', day: 'Sat' },
    { id: 'c23', title: 'Wash car', assigneeId: 'dad', status: 'pending', day: 'Sat' },
    { id: 'c24', title: 'Deep clean bedroom', assigneeId: 'livvy', status: 'pending', day: 'Sat' },
    { id: 'c25', title: 'Grocery prep', assigneeId: 'mom', status: 'pending', day: 'Sat' },
  ],
  Sun: [
    { id: 'c26', title: 'Plan weekly meals', assigneeId: 'mom', status: 'pending', day: 'Sun' },
    { id: 'c27', title: 'Review chore chart', assigneeId: 'dad', status: 'pending', day: 'Sun' },
    { id: 'c28', title: 'Prep backpacks', assigneeId: 'livvy', status: 'pending', day: 'Sun' },
    { id: 'c29', title: 'Charge devices', assigneeId: 'ethan', status: 'pending', day: 'Sun' },
  ],
};

const recurringTasks: RecurringTask[] = [
  { id: 'r1', frequency: 'Daily', title: 'Make bed', streak: 12, assigneeId: 'livvy' },
  { id: 'r2', frequency: 'Weekly', title: 'Vacuum living room', streak: 3, assigneeId: 'ethan' },
  { id: 'r3', frequency: 'Daily', title: 'Feed the dog', streak: 45, assigneeId: 'mom' },
  { id: 'r4', frequency: 'Weekly', title: 'Take out recycling', streak: 8, assigneeId: 'dad' },
  { id: 'r5', frequency: 'Daily', title: 'Wipe kitchen counters', streak: 6, assigneeId: 'ethan' },
];

const completedDays = [
  { day: 'Mon', status: 'completed' as const },
  { day: 'Tue', status: 'completed' as const },
  { day: 'Wed', status: 'partial' as const },
  { day: 'Thu', status: 'pending' as const },
  { day: 'Fri', status: 'future' as const },
  { day: 'Sat', status: 'future' as const },
  { day: 'Sun', status: 'future' as const },
];

const leaderboard: LeaderboardEntry[] = [
  { rank: 1, memberId: 'ethan', score: 92, completion: 95, streak: 6, trend: 'up' },
  { rank: 2, memberId: 'mom', score: 88, completion: 90, streak: 4, trend: 'flat' },
  { rank: 3, memberId: 'livvy', score: 82, completion: 85, streak: 3, trend: 'up' },
  { rank: 4, memberId: 'dad', score: 75, completion: 78, streak: 2, trend: 'down' },
];

const contributionBreakdown = [
  { label: 'Chores Completed', value: 85, color: '#D4A843' },
  { label: 'On-Time Rate', value: 92, color: '#4CAF7A' },
  { label: 'Extra Tasks', value: 60, color: '#4A7CFF' },
  { label: 'Helping Others', value: 78, color: '#8E6BC9' },
];

const contributionPieData = [
  { name: 'completed', value: 92 },
  { name: 'remaining', value: 8 },
];

const weekScores = [78, 85, 88, 92];

// ─── Helpers ──────────────────────────────────────────────────────

function getMember(id: string) {
  return familyMembers.find((m) => m.id === id);
}

function getStatusStyle(status: string) {
  switch (status) {
    case 'done':
      return { bg: 'bg-accent-green-soft', text: 'text-accent-green', label: 'Done' };
    case 'overdue':
      return { bg: 'bg-accent-coral-soft', text: 'text-accent-coral', label: 'Overdue' };
    case 'verifying':
      return { bg: 'bg-accent-gold-soft', text: 'text-accent-gold', label: 'Verifying' };
    default:
      return { bg: 'bg-border-light', text: 'text-text-secondary', label: 'Pending' };
  }
}

function getFrequencyStyle(freq: string) {
  switch (freq) {
    case 'Daily':
      return 'bg-accent-blue-soft text-accent-blue';
    case 'Weekly':
      return 'bg-accent-purple-soft text-accent-purple';
    default:
      return 'bg-border-light text-text-secondary';
  }
}

function TrendIcon({ trend }: { trend: 'up' | 'down' | 'flat' }) {
  if (trend === 'up') return <TrendingUp className="w-4 h-4 text-accent-green" />;
  if (trend === 'down') return <TrendingDown className="w-4 h-4 text-accent-coral" />;
  return <Minus className="w-4 h-4 text-text-muted" />;
}

function StreakFlame({ days }: { days: number }) {
  return (
    <motion.div
      animate={{ scale: [1, 1.05, 1] }}
      transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      className="flex items-center gap-1"
    >
      <Flame className="w-3.5 h-3.5 text-accent-gold" />
      <span className="text-[11px] font-medium text-accent-gold">{days} days</span>
    </motion.div>
  );
}

// ─── Components ───────────────────────────────────────────────────

function SummaryCard({
  label,
  value,
  color,
  sub,
  delay,
}: {
  label: string;
  value: string;
  color: string;
  sub: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: easeOutExpo }}
      className="bg-white border border-border-light rounded-card p-5 shadow-card hover:shadow-card-hover transition-shadow duration-250"
    >
      <p className="text-[11px] font-medium tracking-wider text-text-secondary uppercase">{label}</p>
      <p className="text-2xl font-semibold mt-2" style={{ color }}>
        {value}
      </p>
      <p className="text-[11px] text-text-secondary mt-1">{sub}</p>
    </motion.div>
  );
}

function Checkbox({ checked, status }: { checked: boolean; status: string }) {
  const isChecked = checked || status === 'done';
  return (
    <motion.div
      initial={false}
      animate={isChecked ? { scale: [1, 1.15, 1] } : { scale: 1 }}
      transition={{ type: 'spring', stiffness: 400, damping: 15 }}
      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
        isChecked ? 'bg-accent-green border-accent-green' : 'border-border-light bg-white'
      }`}
    >
      {isChecked && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
    </motion.div>
  );
}

function DayGrid({
  day,
  status,
  index,
}: {
  day: string;
  status: 'completed' | 'partial' | 'pending' | 'future';
  index: number;
}) {
  const getStyles = () => {
    switch (status) {
      case 'completed':
        return 'bg-accent-green text-white';
      case 'partial':
        return 'bg-accent-gold text-white';
      case 'pending':
        return 'bg-accent-coral-soft text-accent-coral';
      default:
        return 'bg-border-light text-text-muted';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, rotateY: 90 }}
      animate={{ opacity: 1, rotateY: 0 }}
      transition={{ duration: 0.4, delay: 0.3 + index * 0.06, ease: easeOutExpo }}
      className={`w-10 h-10 rounded-btn flex items-center justify-center text-[11px] font-medium ${getStyles()}`}
    >
      {status === 'completed' ? (
        <Check className="w-4 h-4" strokeWidth={2.5} />
      ) : status === 'pending' ? (
        <X className="w-4 h-4" strokeWidth={2.5} />
      ) : status === 'partial' ? (
        <Clock className="w-4 h-4" />
      ) : (
        day[0]
      )}
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────

export default function Chores() {
  const [selectedDay, setSelectedDay] = useState(TODAY_INDEX);
  const [choresState, setChoresState] = useState<Record<string, ChoreItem[]>>(choresByDay);

  const selectedDayName = DAYS[selectedDay];
  const currentChores = choresState[selectedDayName] || [];

  const toggleChore = (day: string, choreId: string) => {
    setChoresState((prev) => ({
      ...prev,
      [day]: prev[day].map((c) => {
        if (c.id === choreId) {
          return { ...c, status: c.status === 'done' ? 'pending' : 'done' };
        }
        return c;
      }),
    }));
  };

  // Calculate summary stats
  const choresDueToday = currentChores.filter((c) => c.status === 'pending' || c.status === 'overdue').length;
  const overdueCount = currentChores.filter((c) => c.status === 'overdue').length;
  const completedThisWeek = Object.values(choresState).flat().filter((c) => c.status === 'done').length;
  const totalChoresThisWeek = Object.values(choresState).flat().length;
  const completionRate = Math.round((completedThisWeek / totalChoresThisWeek) * 100);

  return (
    <div className="space-y-6">
      {/* ── Header ─────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: easeOutExpo }}
      >
        <h1 className="text-[28px] font-semibold text-text-primary tracking-tight">Chores &amp; Tasks</h1>
        <p className="text-[13px] text-text-secondary mt-1">Keep the household running together</p>
      </motion.div>

      {/* ── Summary Bar ────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SummaryCard
          label="CHORES DUE TODAY"
          value={String(choresDueToday)}
          color="#E87A5D"
          sub={`${overdueCount} overdue`}
          delay={0}
        />
        <SummaryCard
          label="COMPLETED THIS WEEK"
          value={String(completedThisWeek)}
          color="#4CAF7A"
          sub={`${completionRate}% completion rate`}
          delay={0.08}
        />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.16, ease: easeOutExpo }}
          className="bg-white border border-border-light rounded-card p-5 shadow-card hover:shadow-card-hover transition-shadow duration-250"
        >
          <p className="text-[11px] font-medium tracking-wider text-text-secondary uppercase">YOUR CONTRIBUTION</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-2xl font-semibold text-accent-gold">92 pts</span>
            <motion.div
              animate={{ opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <Award className="w-5 h-5 text-accent-gold" />
            </motion.div>
          </div>
          <p className="text-[11px] text-text-secondary mt-1">#1 this week</p>
        </motion.div>
      </div>

      {/* ── Primary Content Grid ───────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          {/* This Week's Chores */}
          <DashboardCard
            title="This Week's Chores"
            delay={0.1}
            action={
              <button className="flex items-center gap-1 text-[11px] text-accent-blue hover:opacity-80 transition-opacity">
                <Plus className="w-3.5 h-3.5" /> Assign Chore
              </button>
            }
          >
            {/* Day Tabs */}
            <div className="flex items-center gap-1.5 mb-4 overflow-x-auto pb-1">
              {DAYS.map((day, i) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(i)}
                  aria-pressed={i === selectedDay}
                  aria-label={`${DAY_NAMES[i]}${i === TODAY_INDEX ? ' (today)' : ''}`}
                  className={`flex-shrink-0 px-3.5 py-1.5 rounded-tag text-[12px] font-medium transition-colors duration-200 ${
                    i === selectedDay
                      ? 'bg-accent-blue text-white'
                      : i === TODAY_INDEX
                        ? 'bg-white text-accent-blue border border-accent-blue'
                        : 'bg-border-light text-text-secondary hover:bg-surface-overlay'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>

            {/* Chore List */}
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedDayName}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-1"
              >
                {currentChores.length === 0 && (
                  <div className="py-10 text-center">
                    <p className="text-[14px] font-medium text-text-primary">No chores today!</p>
                    <p className="text-[12px] text-text-secondary mt-1">Enjoy the day off — you earned it.</p>
                  </div>
                )}
                {currentChores.map((chore, i) => {
                  const member = getMember(chore.assigneeId);
                  const statusStyle = getStatusStyle(chore.status);
                  return (
                    <motion.button
                      key={chore.id}
                      type="button"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: i * 0.04, ease: easeOutExpo }}
                      className="w-full text-left flex items-center gap-3 py-3 px-2 rounded-lg hover:bg-surface-overlay transition-colors group cursor-pointer"
                      onClick={() => toggleChore(selectedDayName, chore.id)}
                      aria-pressed={chore.status === 'done'}
                      aria-label={`${chore.title} — ${statusStyle.label}${member ? `, assigned to ${member.firstName}` : ''}`}
                    >
                      <GripVertical className="w-3 h-3 text-text-muted opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" aria-hidden="true" />
                      <Checkbox checked={chore.status === 'done'} status={chore.status} />
                      <span
                        className={`flex-1 text-[13px] ${
                          chore.status === 'done' ? 'text-text-muted line-through' : 'text-text-primary'
                        }`}
                      >
                        {chore.title}
                      </span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-tag text-[10px] font-medium ${statusStyle.bg} ${statusStyle.text}`}>
                        {statusStyle.label}
                      </span>
                      {member && (
                        <span
                          className="w-5 h-5 rounded-full border border-white flex-shrink-0"
                          style={{ backgroundColor: member.color }}
                          title={member.firstName}
                          aria-hidden="true"
                        />
                      )}
                    </motion.button>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </DashboardCard>

          {/* Recurring Tasks */}
          <DashboardCard title="Recurring Tasks" delay={0.2}>
            <div className="space-y-2">
              {recurringTasks.map((task, i) => {
                const member = getMember(task.assigneeId);
                return (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.25 + i * 0.05, ease: easeOutExpo }}
                    className="flex items-center gap-3 py-2.5 px-2 rounded-lg hover:bg-surface-overlay transition-colors"
                  >
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-tag text-[10px] font-medium ${getFrequencyStyle(task.frequency)}`}>
                      {task.frequency}
                    </span>
                    <span className="flex-1 text-[13px] text-text-primary">{task.title}</span>
                    <StreakFlame days={task.streak} />
                    {member && (
                      <div
                        className="w-4 h-4 rounded-full border border-white flex-shrink-0"
                        style={{ backgroundColor: member.color }}
                        title={member.firstName}
                      />
                    )}
                  </motion.div>
                );
              })}
            </div>
          </DashboardCard>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Contribution Score */}
          <DashboardCard title="Contribution Score" delay={0.15}>
            <div className="flex flex-col sm:flex-row items-center gap-6">
              {/* Donut Chart */}
              <div className="relative flex-shrink-0">
                <ResponsiveContainer width={140} height={140}>
                  <PieChart>
                    <Pie
                      data={contributionPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={65}
                      startAngle={90}
                      endAngle={-270}
                      dataKey="value"
                      strokeWidth={0}
                      animationBegin={300}
                      animationDuration={1000}
                      animationEasing="ease-out"
                    >
                      <Cell fill="#D4A843" />
                      <Cell fill="#EFEFEF" />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[28px] font-semibold text-text-primary">92</span>
                  <span className="text-[11px] text-text-secondary">Your Score</span>
                </div>
              </div>

              {/* Breakdown Bars */}
              <div className="flex-1 w-full space-y-3">
                {contributionBreakdown.map((item, i) => (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.4 + i * 0.08, ease: easeOutExpo }}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[11px] text-text-secondary">{item.label}</span>
                      <span className="text-[11px] font-medium text-text-primary">{item.value}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-tag bg-border-light overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${item.value}%` }}
                        transition={{ duration: 0.8, delay: 0.6 + i * 0.1, ease: [0.4, 0, 0.2, 1] }}
                        className="h-full rounded-tag"
                        style={{ backgroundColor: item.color }}
                      />
                    </div>
                  </motion.div>
                ))}

                {/* Weekly Sparkline */}
                <div className="pt-2 mt-2 border-t border-border-light">
                  <p className="text-[10px] text-text-muted mb-2 uppercase tracking-wider">4-Week Trend</p>
                  <div className="flex items-end gap-1.5 h-8">
                    {weekScores.map((score, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center gap-1">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${(score / 100) * 28}px` }}
                          transition={{ duration: 0.6, delay: 0.8 + i * 0.1, ease: easeOutExpo }}
                          className="w-full bg-accent-gold rounded-t-sm"
                          style={{ opacity: 0.5 + (score / 200) }}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    {['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'].map((label, i) => (
                      <span key={i} className="text-[9px] text-text-muted">{label}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </DashboardCard>

          {/* Completed This Week */}
          <DashboardCard title="Completed This Week" delay={0.25}>
            <div className="flex items-center gap-3 mb-4">
              {completedDays.map((d, i) => (
                <div key={d.day} className="flex flex-col items-center gap-1.5">
                  <DayGrid day={d.day} status={d.status} index={i} />
                  <span className="text-[9px] text-text-muted">{d.day}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between pt-3 border-t border-border-light">
              <p className="text-[13px] text-text-primary">
                {completedThisWeek} of {totalChoresThisWeek} chores completed
              </p>
              <span className="text-[11px] text-text-secondary">{completionRate}%</span>
            </div>
          </DashboardCard>
        </div>
      </div>

      {/* ── Family Leaderboard ─────────────────────────────── */}
      <DashboardCard
        title="Family Leaderboard"
        delay={0.3}
        action={
          <button className="flex items-center gap-1 text-[11px] text-text-secondary hover:text-accent-blue transition-colors">
            This Week <ChevronDown className="w-3 h-3" />
          </button>
        }
      >
        <div className="overflow-x-auto">
        <div className="space-y-1 min-w-[480px]">
          {leaderboard.map((entry, i) => {
            const member = getMember(entry.memberId);
            return (
              <motion.div
                key={entry.memberId}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.35 + i * 0.08, ease: easeOutExpo }}
                className={`flex items-center gap-4 py-3 px-3 rounded-lg hover:bg-surface-overlay transition-colors ${
                  entry.rank === 1 ? 'bg-accent-gold-soft/30' : ''
                }`}
              >
                {/* Rank */}
                <div className="flex-shrink-0 w-8 text-center">
                  <span
                    className={`text-[13px] font-bold ${
                      entry.rank === 1 ? 'text-accent-gold' : 'text-text-secondary'
                    }`}
                  >
                    #{entry.rank}
                  </span>
                </div>

                {/* Avatar + Name */}
                <div className="flex items-center gap-2.5 flex-shrink-0 w-28">
                  {entry.rank === 1 ? (
                    <div className="w-7 h-7 rounded-full bg-accent-gold-soft flex items-center justify-center">
                      <Trophy className="w-3.5 h-3.5 text-accent-gold" />
                    </div>
                  ) : entry.rank === 2 ? (
                    <div className="w-7 h-7 rounded-full bg-border-light flex items-center justify-center">
                      <Target className="w-3.5 h-3.5 text-text-secondary" />
                    </div>
                  ) : entry.rank === 3 ? (
                    <div className="w-7 h-7 rounded-full bg-border-light flex items-center justify-center">
                      <Zap className="w-3.5 h-3.5 text-text-secondary" />
                    </div>
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-border-light flex items-center justify-center">
                      <Users className="w-3.5 h-3.5 text-text-muted" />
                    </div>
                  )}
                  <span className="text-[13px] font-medium text-text-primary">{member?.firstName}</span>
                </div>

                {/* Score */}
                <div className="flex-shrink-0 w-16 text-right">
                  <span className="text-[13px] font-mono font-medium text-text-primary">
                    {entry.score} pts
                  </span>
                </div>

                {/* Completion */}
                <div className="flex-1 flex items-center gap-2 min-w-0">
                  <div className="w-[60px] h-1.5 rounded-tag bg-border-light overflow-hidden flex-shrink-0">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${entry.completion}%` }}
                      transition={{ duration: 0.8, delay: 0.5 + i * 0.1, ease: [0.4, 0, 0.2, 1] }}
                      className="h-full rounded-tag bg-accent-green"
                    />
                  </div>
                  <span className="text-[11px] text-text-secondary">{entry.completion}%</span>
                </div>

                {/* Streak */}
                <div className="flex-shrink-0 w-16">
                  <div className="flex items-center gap-1 justify-end">
                    <Flame className="w-3 h-3 text-accent-gold" />
                    <span className="text-[11px] text-text-secondary">{entry.streak}d</span>
                  </div>
                </div>

                {/* Trend */}
                <div className="flex-shrink-0 w-6 flex justify-end">
                  <TrendIcon trend={entry.trend} />
                </div>
              </motion.div>
            );
          })}
        </div>
        </div>
      </DashboardCard>
    </div>
  );
}
