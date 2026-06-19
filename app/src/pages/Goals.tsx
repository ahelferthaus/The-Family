import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  ChevronDown,
  Target,
  CheckCircle2,
  Circle,
  Trophy,
  TrendingUp,
  BookOpen,
  Dumbbell,
  PiggyBank,
  Heart,
} from 'lucide-react';
import DashboardCard from '@/components/DashboardCard';
import ProgressBar from '@/components/ProgressBar';

const easeOutExpo = [0.16, 1, 0.3, 1] as [number, number, number, number];

// ─── Types ──────────────────────────────────────────────────────

type GoalCategory = 'all' | 'school' | 'fitness' | 'savings' | 'lifestyle';

interface Milestone {
  id: string;
  title: string;
  completed: boolean;
  date: string;
}

interface GoalItem {
  id: string;
  title: string;
  category: Exclude<GoalCategory, 'all'>;
  progress: number;
  milestones: Milestone[];
  ownerName: string;
  ownerAvatar: string;
  ownerColor: string;
  description: string;
  reward?: string;
  reflection?: string;
  completedAt?: string;
}

// ─── Category Config ────────────────────────────────────────────

const categoryConfig = {
  school: { label: 'School', color: '#8E6BC9', softColor: '#F0EBF8', icon: BookOpen },
  fitness: { label: 'Fitness', color: '#4A7CFF', softColor: '#EBF0FF', icon: Dumbbell },
  savings: { label: 'Savings', color: '#D4A843', softColor: '#FDF6E3', icon: PiggyBank },
  lifestyle: { label: 'Lifestyle', color: '#4CAF7A', softColor: '#E8F5E9', icon: Heart },
};

const filterTabs: GoalCategory[] = ['all', 'school', 'fitness', 'savings', 'lifestyle'];

// ─── Mock Data ──────────────────────────────────────────────────

const goalsData: GoalItem[] = [
  {
    id: 'g1',
    title: 'Achieve a 3.8 GPA',
    category: 'school',
    progress: 95,
    milestones: [
      { id: 'm1', title: 'Raise Math grade to A-', completed: true, date: 'Oct 15' },
      { id: 'm2', title: 'Complete extra credit essay', completed: true, date: 'Nov 1' },
      { id: 'm3', title: 'Ace final Biology exam', completed: false, date: 'Dec 20' },
      { id: 'm4', title: 'Submit semester portfolio', completed: false, date: 'Jan 10' },
    ],
    ownerName: 'Ethan',
    ownerAvatar: '/ethan-avatar.jpg',
    ownerColor: '#4CAF7A',
    description: 'Increase my GPA to 3.8 by the end of the semester to strengthen my college application.',
    reward: 'Dinner at favorite restaurant',
  },
  {
    id: 'g2',
    title: 'Run a 6-Minute Mile',
    category: 'fitness',
    progress: 60,
    milestones: [
      { id: 'm4', title: 'Run mile in 6:30', completed: true, date: 'Sep 20' },
      { id: 'm5', title: 'Run mile in 6:15', completed: true, date: 'Oct 15' },
      { id: 'm6', title: 'Run mile in 6:00', completed: false, date: 'Dec 31' },
    ],
    ownerName: 'Ethan',
    ownerAvatar: '/ethan-avatar.jpg',
    ownerColor: '#4CAF7A',
    description: 'Get my mile time down to 6 minutes by end of year through consistent training.',
    reward: 'New running shoes',
  },
  {
    id: 'g3',
    title: 'Save $600 for New Travel',
    category: 'savings',
    progress: 75,
    milestones: [
      { id: 'm7', title: 'Save $150', completed: true, date: 'Sep 1' },
      { id: 'm8', title: 'Save $300', completed: true, date: 'Oct 1' },
      { id: 'm9', title: 'Save $450', completed: true, date: 'Nov 1' },
      { id: 'm10', title: 'Save $600', completed: false, date: 'Jan 1' },
    ],
    ownerName: 'Livvy',
    ownerAvatar: '/livvy-avatar.jpg',
    ownerColor: '#8E6BC9',
    description: 'Save allowance and gift money for the summer Europe trip spending budget.',
    reward: 'Shopping spree for trip clothes',
  },
  {
    id: 'g4',
    title: 'Read 12 Books This Year',
    category: 'lifestyle',
    progress: 50,
    milestones: [
      { id: 'm11', title: 'Read 3 books', completed: true, date: 'Mar 31' },
      { id: 'm12', title: 'Read 6 books', completed: true, date: 'Jun 30' },
      { id: 'm13', title: 'Read 9 books', completed: false, date: 'Sep 30' },
      { id: 'm14', title: 'Read 12 books', completed: false, date: 'Dec 31' },
    ],
    ownerName: 'Livvy',
    ownerAvatar: '/livvy-avatar.jpg',
    ownerColor: '#8E6BC9',
    description: 'Read 12 books across different genres to broaden perspective and vocabulary.',
    reward: 'Bookstore gift card',
  },
  {
    id: 'g5',
    title: 'Complete College Essays',
    category: 'school',
    progress: 33,
    milestones: [
      { id: 'm15', title: 'Draft personal statement', completed: true, date: 'Oct 15' },
      { id: 'm16', title: 'Complete UC insight questions', completed: false, date: 'Dec 15' },
      { id: 'm17', title: 'Finalize all essays', completed: false, date: 'Jan 5' },
    ],
    ownerName: 'Ethan',
    ownerAvatar: '/ethan-avatar.jpg',
    ownerColor: '#4CAF7A',
    description: 'Write and polish all college application essays before UC deadline.',
    reward: 'Weekend off from chores',
  },
  {
    id: 'g6',
    title: 'Daily Meditation Habit',
    category: 'lifestyle',
    progress: 82,
    milestones: [
      { id: 'm18', title: '7-day streak', completed: true, date: 'Sep 7' },
      { id: 'm19', title: '30-day streak', completed: true, date: 'Oct 1' },
      { id: 'm20', title: '60-day streak', completed: true, date: 'Nov 1' },
      { id: 'm21', title: '90-day streak', completed: false, date: 'Dec 1' },
    ],
    ownerName: 'Mom',
    ownerAvatar: '/family-avatar.jpg',
    ownerColor: '#E87A5D',
    description: 'Meditate for at least 10 minutes every day to reduce stress and improve focus.',
    reward: 'Spa day',
  },
];

const completedGoals: GoalItem[] = [
  {
    id: 'cg1',
    title: 'Save for New Laptop',
    category: 'savings',
    progress: 100,
    milestones: [
      { id: 'mc1', title: 'Save $400', completed: true, date: 'Jun 1' },
      { id: 'mc2', title: 'Save $800', completed: true, date: 'Aug 1' },
      { id: 'mc3', title: 'Buy laptop', completed: true, date: 'Sep 1' },
    ],
    ownerName: 'Ethan',
    ownerAvatar: '/ethan-avatar.jpg',
    ownerColor: '#4CAF7A',
    description: 'Save enough for a new MacBook Air for school and college apps.',
    completedAt: 'Sep 1, 2025',
    reflection: 'Great discipline with saving! Worth the wait.',
  },
  {
    id: 'cg2',
    title: 'Volleyball JV Tryouts',
    category: 'fitness',
    progress: 100,
    milestones: [
      { id: 'mc4', title: 'Practice serving', completed: true, date: 'Jul 15' },
      { id: 'mc5', title: 'Practice digs', completed: true, date: 'Aug 1' },
      { id: 'mc6', title: 'Make the team', completed: true, date: 'Aug 20' },
    ],
    ownerName: 'Livvy',
    ownerAvatar: '/livvy-avatar.jpg',
    ownerColor: '#8E6BC9',
    description: 'Practice enough to make the JV volleyball team as a freshman.',
    completedAt: 'Aug 20, 2025',
    reflection: 'Made the team! All the early mornings paid off.',
  },
  {
    id: 'cg3',
    title: 'Finish Soccer Season',
    category: 'fitness',
    progress: 100,
    milestones: [
      { id: 'mc7', title: 'Play all 14 games', completed: true, date: 'Nov 1' },
      { id: 'mc8', title: 'Score 8+ goals', completed: true, date: 'Nov 1' },
      { id: 'mc9', title: 'Team makes playoffs', completed: true, date: 'Nov 5' },
    ],
    ownerName: 'Ethan',
    ownerAvatar: '/ethan-avatar.jpg',
    ownerColor: '#4CAF7A',
    description: 'Complete a successful varsity soccer season with strong stats.',
    completedAt: 'Nov 5, 2025',
    reflection: 'Amazing season — 8 goals, 12 assists!',
  },
];

// ─── Activity Data ──────────────────────────────────────────────

const goalActivities = [
  { id: 'a1', text: "Ethan completed milestone 'Raise Math grade to A-'", time: '2d ago', color: '#4CAF7A' },
  { id: 'a2', text: "Livvy updated progress on 'Save $600 for New Travel'", time: '3d ago', color: '#D4A843' },
  { id: 'a3', text: "Ethan reached 60% on 'Run a 6-Minute Mile'", time: '5d ago', color: '#4A7CFF' },
  { id: 'a4', text: "Mom completed 60-day meditation streak", time: '1w ago', color: '#4CAF7A' },
  { id: 'a5', text: "Livvy finished book #6 — 'The Hobbit'", time: '1w ago', color: '#8E6BC9' },
];

// ─── Component ──────────────────────────────────────────────────

export default function Goals() {
  const [activeFilter, setActiveFilter] = useState<GoalCategory>('all');
  const [selectedGoalId, setSelectedGoalId] = useState<string>('g1');
  const [completedExpanded, setCompletedExpanded] = useState(false);

  const filteredGoals = activeFilter === 'all'
    ? goalsData
    : goalsData.filter((g) => g.category === activeFilter);

  const selectedGoal = goalsData.find((g) => g.id === selectedGoalId) || goalsData[0];

  const activeCount = goalsData.length;
  const completedThisMonth = 2;
  const avgCompletion = Math.round(
    goalsData.reduce((sum, g) => sum + g.progress, 0) / goalsData.length
  );

  const catConfig = categoryConfig[selectedGoal.category];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* ── Header ─────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: easeOutExpo }}
      >
        <h1 className="font-semibold text-[28px] text-text-primary tracking-tight">
          Goals &amp; Progress
        </h1>
        <p className="text-[13px] text-text-secondary mt-1">
          Track your ambitions, celebrate milestones
        </p>
      </motion.div>

      {/* ── Summary Bar ────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'ACTIVE GOALS', value: activeCount.toString(), color: 'text-accent-blue', bg: 'bg-accent-blue-soft', icon: Target },
          { label: 'COMPLETED THIS MONTH', value: completedThisMonth.toString(), color: 'text-accent-green', bg: 'bg-accent-green-soft', icon: Trophy },
          { label: 'AVG. COMPLETION RATE', value: `${avgCompletion}%`, color: 'text-accent-gold', bg: 'bg-accent-gold-soft', icon: TrendingUp },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 + i * 0.1, ease: easeOutExpo }}
            className="bg-white border border-border-light rounded-card p-5 flex items-center gap-4"
          >
            <div className={`${stat.bg} p-3 rounded-btn`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <div>
              <p className="text-[11px] text-text-secondary font-medium uppercase tracking-wide">{stat.label}</p>
              <p className={`text-2xl font-semibold ${stat.color} tracking-tight`}>{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* ── Primary Content (2-column grid) ────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── Left: Active Goals List ────────────────────────── */}
        <DashboardCard
          title="Active Goals"
          action={
            <button className="flex items-center gap-1.5 px-3 py-1.5 bg-accent-blue text-white text-[13px] font-medium rounded-btn hover:bg-accent-blue/90 transition-colors">
              <Plus className="w-3.5 h-3.5" />
              New Goal
            </button>
          }
          delay={0.2}
        >
          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-2 mb-4">
            {filterTabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveFilter(tab)}
                className={`px-3 py-1.5 rounded-tag text-[13px] font-medium transition-all duration-200 ${
                  activeFilter === tab
                    ? 'bg-bg-dark text-white'
                    : 'bg-surface-overlay text-text-secondary hover:text-text-primary'
                }`}
              >
                {tab === 'all' ? 'All' : categoryConfig[tab].label}
              </button>
            ))}
          </div>

          {/* Goal Cards */}
          <div className="space-y-2">
            <AnimatePresence mode="popLayout">
              {filteredGoals.map((goal, i) => {
                const config = categoryConfig[goal.category];
                const isSelected = selectedGoalId === goal.id;
                return (
                  <motion.button
                    key={goal.id}
                    layout
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 12 }}
                    transition={{ duration: 0.4, delay: i * 0.06, ease: easeOutExpo }}
                    onClick={() => setSelectedGoalId(goal.id)}
                    className={`w-full text-left p-3 rounded-btn transition-all duration-200 ${
                      isSelected
                        ? 'border border-accent-blue bg-accent-blue-soft'
                        : 'border border-transparent hover:bg-surface-overlay'
                    }`}
                  >
                    {/* Top row */}
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                          style={{ backgroundColor: config.color }}
                        />
                        <span className="text-[13px] font-medium text-text-primary">{goal.title}</span>
                      </div>
                      <img
                        src={goal.ownerAvatar}
                        alt={goal.ownerName}
                        className="w-4 h-4 rounded-full object-cover flex-shrink-0"
                      />
                    </div>
                    {/* Progress bar */}
                    <div className="mb-1.5">
                      <ProgressBar
                        progress={goal.progress}
                        color={config.color}
                        bgColor={config.softColor}
                        height={6}
                        delay={0.3 + i * 0.05}
                      />
                    </div>
                    {/* Bottom row */}
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-text-secondary">{goal.progress}% complete</span>
                      <span className="text-[11px] text-text-secondary">{goal.milestones.length} milestones</span>
                    </div>
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </div>
        </DashboardCard>

        {/* ── Right Column ───────────────────────────────────── */}
        <div className="space-y-6">
          {/* Goal Detail */}
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedGoal.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: easeOutExpo }}
            >
              <DashboardCard title="Goal Details" delay={0.3}>
                {/* Goal title */}
                <h3 className="font-semibold text-2xl text-text-primary mb-3">
                  {selectedGoal.title}
                </h3>

                {/* Owner row */}
                <div className="flex items-center gap-3 mb-4">
                  <img
                    src={selectedGoal.ownerAvatar}
                    alt={selectedGoal.ownerName}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <span className="text-[13px] text-text-secondary">
                    {selectedGoal.ownerName}&apos;s Goal
                  </span>
                  <span
                    className="px-2.5 py-0.5 rounded-tag text-[11px] font-medium"
                    style={{
                      backgroundColor: catConfig.softColor,
                      color: catConfig.color,
                    }}
                  >
                    {catConfig.label}
                  </span>
                </div>

                {/* Description */}
                <p className="text-[13px] text-text-secondary mb-5 leading-relaxed">
                  {selectedGoal.description}
                </p>

                {/* Large progress bar */}
                <div className="mb-5">
                  <ProgressBar
                    progress={selectedGoal.progress}
                    color={catConfig.color}
                    bgColor={catConfig.softColor}
                    height={12}
                    delay={0.3}
                    value={`${selectedGoal.progress}%`}
                  />
                </div>

                {/* Milestones */}
                <div className="space-y-2">
                  <h4 className="text-[13px] font-medium text-text-primary mb-2">Milestones</h4>
                  {selectedGoal.milestones.map((milestone, i) => (
                    <motion.div
                      key={milestone.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: 0.2 + i * 0.06, ease: easeOutExpo }}
                      className="flex items-center gap-3 py-1.5"
                    >
                      {milestone.completed ? (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.3 + i * 0.06 }}
                        >
                          <CheckCircle2 className="w-4 h-4 text-accent-green flex-shrink-0" />
                        </motion.div>
                      ) : (
                        <Circle className="w-4 h-4 text-border-light flex-shrink-0" />
                      )}
                      <span className={`text-[13px] ${milestone.completed ? 'text-text-primary' : 'text-text-secondary'}`}>
                        {milestone.title}
                      </span>
                      <span className="text-[11px] text-text-muted ml-auto">
                        {milestone.completed ? `Completed ${milestone.date}` : `Due ${milestone.date}`}
                      </span>
                    </motion.div>
                  ))}
                </div>

                {/* Reward */}
                {selectedGoal.reward && (
                  <div className="mt-4 p-3 bg-accent-gold-soft rounded-btn">
                    <p className="text-[11px] text-accent-gold font-medium uppercase tracking-wide mb-0.5">Reward</p>
                    <p className="text-[13px] text-text-primary">{selectedGoal.reward}</p>
                  </div>
                )}
              </DashboardCard>
            </motion.div>
          </AnimatePresence>

          {/* Recent Activity */}
          <DashboardCard title="Recent Activity" delay={0.4}>
            <div className="space-y-3">
              {goalActivities.map((act, i) => (
                <motion.div
                  key={act.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.4 + i * 0.04, ease: easeOutExpo }}
                  className="flex items-center gap-3"
                >
                  <div
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: act.color }}
                  />
                  <p className="text-[13px] text-text-primary flex-1">{act.text}</p>
                  <span className="text-[11px] text-text-muted flex-shrink-0">{act.time}</span>
                </motion.div>
              ))}
            </div>
          </DashboardCard>
        </div>
      </div>

      {/* ── Completed Goals (Collapsible) ──────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5, ease: easeOutExpo }}
      >
        <button
          onClick={() => setCompletedExpanded(!completedExpanded)}
          className="flex items-center gap-2 mb-4 group"
        >
          <h2 className="font-semibold text-lg text-text-primary tracking-tight">
            Completed Goals ({completedGoals.length})
          </h2>
          <motion.div
            animate={{ rotate: completedExpanded ? 180 : 0 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          >
            <ChevronDown className="w-4 h-4 text-text-secondary group-hover:text-text-primary transition-colors" />
          </motion.div>
        </button>

        <AnimatePresence>
          {completedExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pb-2">
                {completedGoals.map((goal, i) => {
                  const config = categoryConfig[goal.category];
                  return (
                    <motion.div
                      key={goal.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 12 }}
                      transition={{ duration: 0.4, delay: i * 0.05, ease: easeOutExpo }}
                      className="bg-white border border-border-light rounded-card p-4 shadow-card"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle2 className="w-4 h-4 text-accent-green flex-shrink-0" />
                        <span className="text-[13px] font-medium text-text-primary line-clamp-1">{goal.title}</span>
                      </div>
                      <div className="flex items-center gap-2 mb-2">
                        <img
                          src={goal.ownerAvatar}
                          alt={goal.ownerName}
                          className="w-4 h-4 rounded-full object-cover"
                        />
                        <span className="text-[11px] text-text-secondary">{goal.ownerName}</span>
                        <span
                          className="px-2 py-0.5 rounded-tag text-[10px] font-medium ml-auto"
                          style={{ backgroundColor: config.softColor, color: config.color }}
                        >
                          {config.label}
                        </span>
                      </div>
                      <p className="text-[11px] text-text-muted">Completed {goal.completedAt}</p>
                      {goal.reflection && (
                        <p className="text-[11px] text-text-secondary mt-1.5 italic">{goal.reflection}</p>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
