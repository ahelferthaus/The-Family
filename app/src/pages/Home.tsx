import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router';
import {
  TrendingUp,
  Users,
  CheckSquare,
  MessageCircle,
  ArrowRight,
  DollarSign,
  CheckCircle2,
  Target,
  CalendarDays,
} from 'lucide-react';
import DashboardCard from '@/components/DashboardCard';
import ProgressBar from '@/components/ProgressBar';
import StatusBadge from '@/components/StatusBadge';
import CircularProgress from '@/components/CircularProgress';
import {
  balances,
  totalFamilySavings,
  goals,
  calendarEvents,
  activityFeed,
  priorities,
  categoryColors,
  getChoresCompletedToday,
  getChoresTotal,
} from '@/data/mockData';
import { format } from 'date-fns';

const easeOutExpo = [0.16, 1, 0.3, 1] as [number, number, number, number];

// ─── Quick Access Cards ───────────────────────────────────────────

const quickAccessItems = [
  { icon: Users, label: 'Weekly Meeting', subLabel: 'Your Sunday Ritual', accent: 'text-accent-blue', bg: 'bg-accent-blue-soft', path: '/meetings' },
  { icon: TrendingUp, label: 'Money & Allowance', subLabel: 'Spend, Save, Give', accent: 'text-accent-gold', bg: 'bg-accent-gold-soft', path: '/money' },
  { icon: CheckSquare, label: 'Chores & Tasks', subLabel: 'Who Does What', accent: 'text-accent-green', bg: 'bg-accent-green-soft', path: '/chores' },
  { icon: MessageCircle, label: 'Family Requests', subLabel: 'Ask & Approve', accent: 'text-accent-purple', bg: 'bg-accent-purple-soft', path: '/requests' },
];

// ─── Home Page ────────────────────────────────────────────────────

export default function Home() {
  const today = new Date(2025, 11, 18); // December 18, 2025
  const [role, setRole] = useState<'parent' | 'teen'>('parent');

  const activeGoals = goals.filter((g) => g.status === 'on-track' || g.status === 'at-risk');
  const overallProgress = Math.round(
    activeGoals.reduce((sum, g) => sum + (g.current / g.target) * 100, 0) / activeGoals.length
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* ── Header Section ───────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: easeOutExpo }}
        className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
      >
        <div>
          <h1 className="font-semibold text-[28px] text-text-primary tracking-tight">
            Welcome back, Mom
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: easeOutExpo }}
            className="text-[13px] text-text-secondary mt-1"
          >
            {format(today, "EEEE, MMMM d, yyyy")}
          </motion.p>
        </div>

        {/* Role Switcher */}
        <div className="flex items-center self-start bg-white border border-border-light rounded-btn p-0.5" role="group" aria-label="View as">
          <button
            type="button"
            onClick={() => setRole('parent')}
            aria-pressed={role === 'parent'}
            className={`px-4 py-1.5 rounded-[7px] text-[13px] font-medium transition-all duration-200 ${
              role === 'parent'
                ? 'bg-bg-dark text-white'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Parent
          </button>
          <button
            type="button"
            onClick={() => setRole('teen')}
            aria-pressed={role === 'teen'}
            className={`px-4 py-1.5 rounded-[7px] text-[13px] font-medium transition-all duration-200 ${
              role === 'teen'
                ? 'bg-bg-dark text-white'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            Teen
          </button>
        </div>
      </motion.div>

      {/* ── Quick Stats ──────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: DollarSign, label: 'Total Savings', value: `$${totalFamilySavings.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, color: 'text-accent-gold', bg: 'bg-accent-gold-soft' },
          { icon: CheckCircle2, label: 'Chores Done', value: `${getChoresCompletedToday()}/${getChoresTotal()}`, color: 'text-accent-green', bg: 'bg-accent-green-soft' },
          { icon: Target, label: 'Active Goals', value: `${activeGoals.length}`, color: 'text-accent-blue', bg: 'bg-accent-blue-soft' },
          { icon: CalendarDays, label: 'Upcoming', value: `${calendarEvents.length}`, color: 'text-accent-purple', bg: 'bg-accent-purple-soft' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 + i * 0.06, ease: easeOutExpo }}
            className="bg-white border border-border-light rounded-card p-4 flex items-center gap-4"
          >
            <div className={`${stat.bg} p-2.5 rounded-btn`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <div>
              <p className="text-[11px] text-text-secondary font-medium uppercase tracking-wide">{stat.label}</p>
              <p className="text-lg font-semibold text-text-primary">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* ── Today's Priorities ───────────────────────────────────── */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-lg text-text-primary tracking-tight">Today's Priorities</h2>
          <Link to="/calendar" className="text-[13px] text-accent-blue font-medium hover:underline flex items-center gap-1">
            View all <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {priorities.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08 * i, ease: easeOutExpo }}
              whileHover={{ y: -2, boxShadow: '0px 4px 12px rgba(0,0,0,0.06)' }}
              className="bg-white border border-border-light rounded-card p-6 shadow-card transition-all duration-250"
            >
              <div className="flex items-center gap-2 mb-3">
                <StatusBadge status={p.status === 'urgent' ? 'urgent' : 'upcoming'}>{p.badge}</StatusBadge>
              </div>
              <h3 className="font-medium text-[15px] text-text-primary mb-1.5">{p.title}</h3>
              <p className="text-[13px] text-text-secondary line-clamp-2 mb-4">{p.description}</p>
              <div className="flex items-center gap-2">
                <img src={p.assigneeAvatar} alt={p.assigneeName} className="w-5 h-5 rounded-full object-cover" />
                <span className="text-[11px] text-text-secondary font-medium">{p.assigneeName}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Overview Modules ─────────────────────────────────────── */}
      <section>
        <h2 className="font-semibold text-lg text-text-primary tracking-tight mb-4">Overview</h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Money & Allowance */}
          <DashboardCard
            title="Money & Allowance"
            action={<Link to="/money" className="text-[13px] text-accent-blue font-medium hover:underline flex items-center gap-1">Open <ArrowRight className="w-3.5 h-3.5" /></Link>}
            delay={0}
          >
            <div className="mb-4">
              <p className="font-semibold text-[28px] text-accent-gold tracking-tight">
                ${totalFamilySavings.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </p>
              <p className="text-[11px] text-text-secondary mt-0.5">Combined Family Savings</p>
            </div>

            {/* Mini Bar Chart */}
            <div className="space-y-2.5 mb-4">
              <div className="flex items-center gap-3">
                <span className="text-[11px] text-text-secondary w-10 flex-shrink-0">Spend</span>
                <div className="flex-1">
                  <ProgressBar progress={75} color="#E87A5D" bgColor="#FDEBE6" height={8} delay={0.3} />
                </div>
                <span className="text-[11px] text-text-secondary w-8 text-right">75%</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[11px] text-text-secondary w-10 flex-shrink-0">Save</span>
                <div className="flex-1">
                  <ProgressBar progress={85} color="#D4A843" bgColor="#FDF6E3" height={8} delay={0.4} />
                </div>
                <span className="text-[11px] text-text-secondary w-8 text-right">85%</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[11px] text-text-secondary w-10 flex-shrink-0">Give</span>
                <div className="flex-1">
                  <ProgressBar progress={60} color="#4CAF7A" bgColor="#E8F5E9" height={8} delay={0.5} />
                </div>
                <span className="text-[11px] text-text-secondary w-8 text-right">60%</span>
              </div>
            </div>

            {/* Member Balances */}
            <div className="space-y-1">
              {balances.map((b) => (
                <div
                  key={b.memberId}
                  className={`flex items-center justify-between px-2.5 py-2 rounded-btn ${b.isActive ? 'bg-accent-blue-soft' : ''}`}
                >
                  <div className="flex items-center gap-2">
                    <img src={b.avatar} alt={b.name} className="w-5 h-5 rounded-full object-cover" />
                    <span className="text-[13px] text-text-primary">{b.name}</span>
                  </div>
                  <span className="text-[13px] font-medium text-accent-gold">
                    ${b.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              ))}
            </div>
          </DashboardCard>

          {/* Goals & Progress */}
          <DashboardCard
            title="Goals & Progress"
            action={<Link to="/goals" className="text-[13px] text-accent-blue font-medium hover:underline flex items-center gap-1">Open <ArrowRight className="w-3.5 h-3.5" /></Link>}
            delay={0.08}
          >
            <div className="flex justify-center mb-5">
              <CircularProgress
                percentage={overallProgress}
                size={120}
                strokeWidth={8}
                color="#4A7CFF"
                value={`${overallProgress}%`}
                label="On Track"
                delay={0.3}
              />
            </div>
            <div className="space-y-3">
              <ProgressBar
                progress={(3.8 / 4.0) * 100}
                color="#8E6BC9"
                bgColor="#F0EBF8"
                label="Academic GPA"
                value="3.8/4.0"
                delay={0.5}
              />
              <ProgressBar
                progress={(4 / 5) * 100}
                color="#4A7CFF"
                bgColor="#EBF0FF"
                label="Fitness Goal"
                value="4/5 workouts"
                delay={0.6}
              />
              <ProgressBar
                progress={(450 / 600) * 100}
                color="#D4A843"
                bgColor="#FDF6E3"
                label="Savings Target"
                value="$450/$600"
                delay={0.7}
              />
            </div>
          </DashboardCard>

          {/* Upcoming & Reminders */}
          <DashboardCard
            title="Upcoming & Reminders"
            action={<Link to="/calendar" className="text-[13px] text-accent-blue font-medium hover:underline flex items-center gap-1">Open <ArrowRight className="w-3.5 h-3.5" /></Link>}
            delay={0.16}
          >
            <div className="space-y-0">
              {calendarEvents.slice(0, 4).map((event, i) => {
                const colors = categoryColors[event.category] || categoryColors.family;
                return (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.05 * i, ease: easeOutExpo }}
                    className="flex items-center gap-3 py-3 border-b border-border-light last:border-0 group hover:bg-surface-overlay rounded-lg px-2 -mx-2 transition-colors cursor-pointer"
                  >
                    <div
                      className="w-[2px] h-4 rounded-tag flex-shrink-0 group-hover:w-[3px] transition-all"
                      style={{ backgroundColor: colors.bg }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] text-text-primary truncate">{event.title}</p>
                      <p className="text-[11px] text-text-secondary">{event.time}{event.location ? ` · ${event.location}` : ''}</p>
                    </div>
                    <span
                      className="text-[11px] font-medium px-2 py-0.5 rounded-tag flex-shrink-0"
                      style={{ backgroundColor: colors.soft, color: colors.bg }}
                    >
                      {event.category.charAt(0).toUpperCase() + event.category.slice(1)}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          </DashboardCard>
        </div>
      </section>

      {/* ── Recent Activity ──────────────────────────────────────── */}
      <section>
        <h2 className="font-semibold text-lg text-text-primary tracking-tight mb-4">Recent Activity</h2>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="bg-white border border-border-light rounded-card shadow-card overflow-hidden"
        >
          {activityFeed.slice(0, 5).map((activity, i) => (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.04 * i, ease: easeOutExpo }}
              className="flex items-center gap-3 px-6 py-3.5 border-b border-border-light last:border-0 hover:bg-surface-overlay transition-colors cursor-pointer"
            >
              <div
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: activity.color }}
              />
              <img
                src={activity.memberAvatar}
                alt={activity.memberName}
                className="w-6 h-6 rounded-full object-cover flex-shrink-0"
              />
              <div className="flex-1 min-w-0">
                <p className="text-[13px] text-text-primary">
                  <span className="font-medium">{activity.memberName}</span> {activity.action}
                </p>
              </div>
              <span className="text-[11px] text-text-muted flex-shrink-0">{activity.timestamp}</span>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── Quick Access ─────────────────────────────────────────── */}
      <section>
        <h2 className="font-semibold text-lg text-text-primary tracking-tight mb-4">Quick Access</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {quickAccessItems.map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.06 * i, ease: easeOutExpo }}
              whileHover={{ y: -2, boxShadow: '0px 4px 12px rgba(0,0,0,0.06)' }}
            >
              <Link
                to={item.path}
                className="flex flex-col items-center text-center p-6 bg-white border border-border-light rounded-card shadow-card hover:shadow-card-hover transition-all duration-200"
              >
                <div className={`${item.bg} p-3 rounded-btn mb-3`}>
                  <item.icon className={`w-8 h-8 ${item.accent}`} />
                </div>
                <span className="font-medium text-[15px] text-text-primary">{item.label}</span>
                <span className="text-[11px] text-text-secondary mt-1">{item.subLabel}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
