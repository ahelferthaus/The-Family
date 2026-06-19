import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  CheckCircle2,
  Circle,
  BookOpen,
  FileText,
  Clock,
  TrendingUp,
  MapPin,
  PenTool,
  Send,
  Search,
  Award,
} from 'lucide-react';
import DashboardCard from '@/components/DashboardCard';
import CircularProgress from '@/components/CircularProgress';

const easeOutExpo = [0.16, 1, 0.3, 1] as [number, number, number, number];

// ─── Types ──────────────────────────────────────────────────────

type SchoolTier = 'reach' | 'target' | 'safety';
type SchoolStatus = 'applied' | 'in-progress' | 'not-started';
type SchoolFilter = 'all' | 'reach' | 'target' | 'safety' | 'applied';
type EssayStatus = 'final' | 'review' | 'draft' | 'not-started';

// ─── Mock Data ──────────────────────────────────────────────────

interface SchoolData {
  id: string;
  name: string;
  location: string;
  tier: SchoolTier;
  acceptanceRate: number;
  fitScore: number;
  interestLevel: 'High' | 'Medium' | 'Low';
  status: SchoolStatus;
  segmentsFilled: number;
}

const schoolsData: SchoolData[] = [
  { id: 's1', name: 'UCLA', location: 'Los Angeles, CA', tier: 'reach', acceptanceRate: 18, fitScore: 8.5, interestLevel: 'High', status: 'in-progress', segmentsFilled: 3 },
  { id: 's2', name: 'UC Berkeley', location: 'Berkeley, CA', tier: 'reach', acceptanceRate: 15, fitScore: 9.0, interestLevel: 'High', status: 'in-progress', segmentsFilled: 2 },
  { id: 's3', name: 'UC San Diego', location: 'La Jolla, CA', tier: 'target', acceptanceRate: 34, fitScore: 8.0, interestLevel: 'Medium', status: 'applied', segmentsFilled: 4 },
  { id: 's4', name: 'Cal Poly SLO', location: 'San Luis Obispo, CA', tier: 'target', acceptanceRate: 38, fitScore: 7.5, interestLevel: 'Medium', status: 'applied', segmentsFilled: 4 },
  { id: 's5', name: 'San Diego State', location: 'San Diego, CA', tier: 'safety', acceptanceRate: 61, fitScore: 7.0, interestLevel: 'Low', status: 'not-started', segmentsFilled: 1 },
];

interface TimelineEvent {
  id: string;
  date: string;
  label: string;
  state: 'completed' | 'current' | 'upcoming' | 'urgent';
}

const timelineData: TimelineEvent[] = [
  { id: 't1', date: 'Aug 2025', label: 'Start College Research', state: 'completed' },
  { id: 't2', date: 'Sep 2025', label: 'Take SAT', state: 'completed' },
  { id: 't3', date: 'Oct 2025', label: 'Draft Personal Statement', state: 'completed' },
  { id: 't4', date: 'Nov 2025', label: 'Request Teacher Recommendations', state: 'current' },
  { id: 't5', date: 'Dec 2025', label: 'Finalize School List', state: 'upcoming' },
  { id: 't6', date: 'Jan 2026', label: 'Submit UC Applications', state: 'urgent' },
  { id: 't7', date: 'Feb 2026', label: 'Submit FAFSA', state: 'upcoming' },
  { id: 't8', date: 'Mar 2026', label: 'Hear Back from Schools', state: 'upcoming' },
];

interface TestScore {
  id: string;
  name: string;
  score: number;
  target: number;
  percentage: number;
  color: string;
}

const testScores: TestScore[] = [
  { id: 'ts1', name: 'SAT', score: 1420, target: 1450, percentage: 98, color: '#D4A843' },
  { id: 'ts2', name: 'ACT', score: 31, target: 32, percentage: 97, color: '#D4A843' },
  { id: 'ts3', name: 'SAT Math', score: 720, target: 750, percentage: 96, color: '#4A7CFF' },
  { id: 'ts4', name: 'SAT Reading', score: 700, target: 700, percentage: 100, color: '#4CAF7A' },
];

interface EssayData {
  id: string;
  name: string;
  status: EssayStatus;
  wordCount: number;
  wordTarget: number;
}

const essaysData: EssayData[] = [
  { id: 'es1', name: 'Common App Personal Statement', status: 'final', wordCount: 650, wordTarget: 650 },
  { id: 'es2', name: 'UC Personal Insight #1', status: 'review', wordCount: 320, wordTarget: 350 },
  { id: 'es3', name: 'UC Personal Insight #2', status: 'draft', wordCount: 180, wordTarget: 350 },
  { id: 'es4', name: 'UC Personal Insight #3', status: 'draft', wordCount: 90, wordTarget: 350 },
  { id: 'es5', name: 'UC Personal Insight #4', status: 'not-started', wordCount: 0, wordTarget: 350 },
  { id: 'es6', name: 'Supplement: UCLA', status: 'not-started', wordCount: 0, wordTarget: 500 },
];

interface DeadlineData {
  id: string;
  daysRemaining: number;
  label: string;
  date: string;
  category: string;
  color: string;
}

const deadlinesData: DeadlineData[] = [
  { id: 'd1', daysRemaining: 47, label: 'UC Application Deadline', date: 'Jan 31, 2026', category: 'Applications', color: '#E87A5D' },
  { id: 'd2', daysRemaining: 62, label: 'FAFSA Opens', date: 'Jan 1, 2026', category: 'Financial', color: '#4CAF7A' },
  { id: 'd3', daysRemaining: 12, label: 'Teacher Rec Due', date: 'Dec 30, 2025', category: 'Applications', color: '#E87A5D' },
  { id: 'd4', daysRemaining: 89, label: 'Hear from UC Schools', date: 'Mar 15, 2026', category: 'Decisions', color: '#4A7CFF' },
];

// ─── Helpers ────────────────────────────────────────────────────

function getTierPill(tier: SchoolTier) {
  switch (tier) {
    case 'reach': return { bg: 'bg-accent-coral-soft', text: 'text-accent-coral', label: 'Reach' };
    case 'target': return { bg: 'bg-accent-gold-soft', text: 'text-accent-gold', label: 'Target' };
    case 'safety': return { bg: 'bg-accent-green-soft', text: 'text-accent-green', label: 'Safety' };
  }
}

function getStatusConfig(status: SchoolStatus) {
  switch (status) {
    case 'applied': return { color: '#4CAF7A', label: 'Applied', icon: CheckCircle2 };
    case 'in-progress': return { color: '#4A7CFF', label: 'In Progress', icon: PenTool };
    case 'not-started': return { color: '#9E9E9E', label: 'Not Started', icon: Circle };
  }
}

function getEssayStatusConfig(status: EssayStatus) {
  switch (status) {
    case 'final': return { bg: 'bg-accent-green-soft', text: 'text-accent-green', label: 'Final' };
    case 'review': return { bg: 'bg-accent-gold-soft', text: 'text-accent-gold', label: 'Review' };
    case 'draft': return { bg: 'bg-accent-blue-soft', text: 'text-accent-blue', label: 'Draft' };
    case 'not-started': return { bg: 'bg-border-light', text: 'text-text-muted', label: 'Not Started' };
  }
}

function getDeadlineColor(days: number): string {
  if (days < 15) return '#E87A5D';
  if (days <= 30) return '#D4A843';
  return '#4CAF7A';
}

const segmentLabels = ['Research', 'Visit', 'Essay', 'Apply', 'Decision'];

const schoolFilters: SchoolFilter[] = ['all', 'reach', 'target', 'safety', 'applied'];

// ─── Component ──────────────────────────────────────────────────

export default function College() {
  const [schoolFilter, setSchoolFilter] = useState<SchoolFilter>('all');

  const filteredSchools = schoolFilter === 'all'
    ? schoolsData
    : schoolsData.filter((s) => s.tier === schoolFilter || (schoolFilter === 'applied' && s.status === 'applied'));

  const schoolsCount = schoolsData.length;
  const appsSubmitted = schoolsData.filter((s) => s.status === 'applied').length;
  const essaysComplete = essaysData.filter((e) => e.status === 'final').length;
  const essaysTotal = essaysData.length;
  const daysToDeadline = Math.min(...deadlinesData.map((d) => d.daysRemaining));

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* ── Header ─────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: easeOutExpo }}
      >
        <h1 className="font-semibold text-[28px] text-text-primary tracking-tight">
          College Planning
        </h1>
        <p className="text-[13px] text-text-secondary mt-1">
          Ethan&apos;s path to higher education
        </p>
      </motion.div>

      {/* ── Summary Bar ────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'SCHOOLS ON LIST',
            value: schoolsCount.toString(),
            color: 'text-accent-purple',
            bg: 'bg-accent-purple-soft',
            icon: BookOpen,
          },
          {
            label: 'APPLICATIONS SUBMITTED',
            value: appsSubmitted.toString(),
            color: 'text-accent-green',
            bg: 'bg-accent-green-soft',
            icon: Send,
          },
          {
            label: 'ESSAYS COMPLETE',
            value: `${essaysComplete} / ${essaysTotal}`,
            color: 'text-accent-blue',
            bg: 'bg-accent-blue-soft',
            icon: FileText,
          },
          {
            label: 'DAYS TO DEADLINE',
            value: daysToDeadline.toString(),
            color: 'text-accent-coral',
            bg: 'bg-accent-coral-soft',
            icon: Clock,
            pulse: true,
          },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 + i * 0.08, ease: easeOutExpo }}
            className="bg-white border border-border-light rounded-card p-5 flex items-center gap-4"
          >
            <div className={`${stat.bg} p-3 rounded-btn`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <div>
              <p className="text-[11px] text-text-secondary font-medium uppercase tracking-wide">{stat.label}</p>
              <motion.p
                className={`text-2xl font-semibold ${stat.color} tracking-tight`}
                animate={stat.pulse ? { opacity: [1, 0.7, 1] } : {}}
                transition={stat.pulse ? { duration: 2, repeat: Infinity } : {}}
              >
                {stat.value}
              </motion.p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* ── Primary Content (2-column grid) ────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── Left Column ────────────────────────────────────── */}
        <div className="space-y-6">
          {/* School List */}
          <DashboardCard
            title="Schools of Interest"
            action={
              <button className="flex items-center gap-1 text-[13px] text-accent-blue font-medium hover:underline">
                <Plus className="w-3.5 h-3.5" />
                Add School
              </button>
            }
            delay={0.2}
          >
            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-2 mb-4">
              {schoolFilters.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setSchoolFilter(tab)}
                  className={`px-3 py-1 rounded-tag text-[12px] font-medium transition-all duration-200 ${
                    schoolFilter === tab
                      ? 'bg-bg-dark text-white'
                      : 'bg-surface-overlay text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {tab === 'all' ? 'All' : tab === 'applied' ? 'Applied' : tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            {/* School Cards */}
            <div className="space-y-3">
              {filteredSchools.map((school, i) => {
                const tierPill = getTierPill(school.tier);
                const statusConfig = getStatusConfig(school.status);
                const StatusIcon = statusConfig.icon;

                return (
                  <motion.div
                    key={school.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.2 + i * 0.08, ease: easeOutExpo }}
                    className="bg-white border border-border-light rounded-card p-4 hover:shadow-card-hover transition-shadow duration-250"
                  >
                    {/* Top row: Name + Tier */}
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-[13px] font-semibold text-text-primary">{school.name}</h3>
                          <span className={`px-2 py-0.5 rounded-tag text-[10px] font-medium ${tierPill.bg} ${tierPill.text}`}>
                            {tierPill.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-text-muted" />
                          <span className="text-[11px] text-text-muted">{school.location}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-[12px]" style={{ color: statusConfig.color }}>
                        <StatusIcon className="w-3.5 h-3.5" />
                        <span className="font-medium">{statusConfig.label}</span>
                      </div>
                    </div>

                    {/* Middle row: Metrics */}
                    <div className="flex flex-wrap gap-2 mb-3">
                      <span className="px-2 py-0.5 rounded-tag text-[11px] font-medium bg-surface-overlay text-text-secondary">
                        Acceptance: {school.acceptanceRate}%
                      </span>
                      <span className="px-2 py-0.5 rounded-tag text-[11px] font-medium bg-accent-purple-soft text-accent-purple">
                        Fit: {school.fitScore}/10
                      </span>
                      <span className="px-2 py-0.5 rounded-tag text-[11px] font-medium bg-accent-blue-soft text-accent-blue">
                        Interest: {school.interestLevel}
                      </span>
                    </div>

                    {/* Segmented progress bar */}
                    <div className="flex gap-1">
                      {segmentLabels.map((_, idx) => (
                        <motion.div
                          key={idx}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 0.3, delay: 0.4 + i * 0.1 + idx * 0.1, ease: easeOutExpo }}
                          className="h-1 flex-1 rounded-full origin-left"
                          style={{
                            backgroundColor: idx < school.segmentsFilled ? '#8E6BC9' : '#EFEFEF',
                          }}
                        />
                      ))}
                    </div>
                    <div className="flex justify-between mt-1">
                      {segmentLabels.map((label, idx) => (
                        <span
                          key={idx}
                          className="text-[9px] text-text-muted flex-1 text-center"
                        >
                          {label}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </DashboardCard>

          {/* Application Timeline */}
          <DashboardCard title="Application Timeline" delay={0.3}>
            <div className="relative pl-4">
              {/* Vertical line */}
              <div className="absolute left-[17px] top-2 bottom-2 w-0.5 bg-border-light" />

              <div className="space-y-4">
                {timelineData.map((event, i) => (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.3 + i * 0.15, ease: easeOutExpo }}
                    className="relative flex items-start gap-4"
                  >
                    {/* Node */}
                    <div className="relative z-10 flex-shrink-0">
                      {event.state === 'completed' && (
                        <div className="w-3.5 h-3.5 rounded-full bg-accent-green" />
                      )}
                      {event.state === 'current' && (
                        <div className="relative">
                          <div className="w-3.5 h-3.5 rounded-full bg-accent-blue" />
                          <motion.div
                            className="absolute inset-0 rounded-full border-2 border-accent-blue"
                            animate={{ scale: [1, 1.8], opacity: [0.6, 0] }}
                            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
                          />
                        </div>
                      )}
                      {event.state === 'upcoming' && (
                        <div className="w-3.5 h-3.5 rounded-full bg-white border-2 border-border-light" />
                      )}
                      {event.state === 'urgent' && (
                        <div className="w-3.5 h-3.5 rounded-full bg-accent-coral" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 -mt-0.5">
                      <p className="text-[11px] text-text-secondary">{event.date}</p>
                      <p className={`text-[13px] font-medium ${
                        event.state === 'completed' ? 'text-accent-green' :
                        event.state === 'current' ? 'text-accent-blue' :
                        event.state === 'urgent' ? 'text-accent-coral' :
                        'text-text-primary'
                      }`}>
                        {event.label}
                      </p>
                    </div>

                    {/* Status indicator */}
                    <div className="flex-shrink-0 mt-0.5">
                      {event.state === 'completed' && <CheckCircle2 className="w-4 h-4 text-accent-green" />}
                      {event.state === 'current' && <PenTool className="w-4 h-4 text-accent-blue" />}
                      {event.state === 'upcoming' && <Circle className="w-4 h-4 text-text-muted" />}
                      {event.state === 'urgent' && <Clock className="w-4 h-4 text-accent-coral" />}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </DashboardCard>
        </div>

        {/* ── Right Column ───────────────────────────────────── */}
        <div className="space-y-6">
          {/* Test Scores */}
          <DashboardCard title="Test Scores" delay={0.3}>
            <div className="grid grid-cols-2 gap-4">
              {testScores.map((test, i) => (
                <motion.div
                  key={test.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 + i * 0.08, ease: easeOutExpo }}
                  className="bg-surface-overlay rounded-card p-4 flex flex-col items-center text-center"
                >
                  <p className="text-[11px] text-text-secondary mb-1">{test.name}</p>
                  <motion.p
                    className="text-2xl font-semibold text-text-primary tracking-tight"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.4 + i * 0.1 }}
                  >
                    {test.score}
                  </motion.p>
                  <p className="text-[11px] text-text-muted mt-0.5">
                    Target: {test.target}
                  </p>
                  <div className="mt-3">
                    <CircularProgress
                      percentage={test.percentage}
                      size={50}
                      strokeWidth={5}
                      color={test.color}
                      delay={0.5 + i * 0.1}
                      value={`${test.percentage}%`}
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </DashboardCard>

          {/* Essay Tracker */}
          <DashboardCard title="Essay Tracker" delay={0.4}>
            <div className="space-y-3">
              {essaysData.map((essay, i) => {
                const config = getEssayStatusConfig(essay.status);
                const wordPercent = Math.round((essay.wordCount / essay.wordTarget) * 100);

                return (
                  <motion.div
                    key={essay.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.4 + i * 0.06, ease: easeOutExpo }}
                    className="flex items-center gap-3 py-1"
                  >
                    {/* Essay info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-[13px] text-text-primary truncate">{essay.name}</p>
                        <span className={`px-2 py-0.5 rounded-tag text-[10px] font-medium ${config.bg} ${config.text} flex-shrink-0`}>
                          {config.label}
                        </span>
                      </div>

                      {/* Mini progress bar */}
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1 bg-border-light rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${wordPercent}%` }}
                            transition={{ duration: 0.8, delay: 0.5 + i * 0.08, ease: [0.4, 0, 0.2, 1] }}
                            className="h-full rounded-full"
                            style={{ backgroundColor: essay.status === 'final' ? '#4CAF7A' : essay.status === 'review' ? '#D4A843' : essay.status === 'draft' ? '#4A7CFF' : '#EFEFEF' }}
                          />
                        </div>
                        <span className="text-[11px] text-text-muted font-mono flex-shrink-0">
                          {essay.wordCount} / {essay.wordTarget}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </DashboardCard>

          {/* Coach / Recruiting Notes */}
          <DashboardCard title="Soccer Recruiting Notes" delay={0.5}>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-accent-blue-soft rounded-card">
                <TrendingUp className="w-4 h-4 text-accent-blue flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-[13px] font-medium text-text-primary">Coach Martinez — UCLA</p>
                  <p className="text-[11px] text-text-secondary mt-0.5">
                    Impressed with Ethan&apos;s midfield vision. Wants to see more game footage from club season.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-accent-purple-soft rounded-card">
                <Award className="w-4 h-4 text-accent-purple flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-[13px] font-medium text-text-primary">Cal Poly Coach Call</p>
                  <p className="text-[11px] text-text-secondary mt-0.5">
                    Scheduled for Jan 15. Prepare highlight reel and transcript. Strong interest in engineering + athletics dual path.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-accent-green-soft rounded-card">
                <Search className="w-4 h-4 text-accent-green flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-[13px] font-medium text-text-primary">Action Item</p>
                  <p className="text-[11px] text-text-secondary mt-0.5">
                    Compile 5-minute highlight video by Dec 30. Focus on assists and defensive recoveries.
                  </p>
                </div>
              </div>
            </div>
          </DashboardCard>
        </div>
      </div>

      {/* ── Upcoming Deadlines (Full Width) ────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5, ease: easeOutExpo }}
      >
        <DashboardCard
          title="Upcoming Deadlines"
          delay={0.5}
        >
          <div className="flex gap-4 overflow-x-auto pb-2">
            {deadlinesData.map((dl, i) => {
              const color = getDeadlineColor(dl.daysRemaining);
              return (
                <motion.div
                  key={dl.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.5 + i * 0.08, ease: easeOutExpo }}
                  className="flex-shrink-0 w-[200px] bg-white border border-border-light rounded-[12px] p-4"
                >
                  <motion.p
                    className="text-xl font-semibold tracking-tight"
                    style={{ color }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.6 + i * 0.08 }}
                  >
                    {dl.daysRemaining} days
                  </motion.p>
                  <p className="text-[13px] font-medium text-text-primary mt-1">{dl.label}</p>
                  <p className="text-[11px] text-text-secondary mt-0.5">{dl.date}</p>
                  <span
                    className="inline-block mt-2 px-2 py-0.5 rounded-tag text-[10px] font-medium"
                    style={{ backgroundColor: `${color}20`, color }}
                  >
                    {dl.category}
                  </span>
                </motion.div>
              );
            })}
          </div>
        </DashboardCard>
      </motion.div>
    </div>
  );
}
