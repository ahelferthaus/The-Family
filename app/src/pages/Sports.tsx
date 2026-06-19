import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  Trophy,
  Flame,
  Calendar,
  Plus,
  Heart,
  Timer,
  Footprints,
  Dumbbell,
  TrendingUp,
  Minus,
  MapPin,
  ChevronDown,
} from 'lucide-react';
import { familyMembers } from '@/data/mockData';
import DashboardCard from '@/components/DashboardCard';
import ProgressBar from '@/components/ProgressBar';

// ─── Types ────────────────────────────────────────────────────────
type AthleteId = 'ethan' | 'livvy';

interface DayWorkout {
  day: string;
  completed: boolean;
  type: string;
  duration: string;
  intensity: number;
  notes: string;
}

interface UpcomingEvent {
  date: string;
  dayOfWeek: string;
  dayNum: string;
  title: string;
  type: string;
  typeColor: string;
  time: string;
  location: string;
}

interface FitnessGoal {
  icon: string;
  name: string;
  target: string;
  current: string;
  progress: number;
  color: string;
}

// ─── Data: Ethan (Soccer) ────────────────────────────────────────

const ethanWeeklyWorkouts: DayWorkout[] = [
  { day: 'Mon', completed: true, type: 'Conditioning', duration: '45 min', intensity: 4, notes: 'Sprint intervals + core' },
  { day: 'Tue', completed: true, type: 'Skills', duration: '60 min', intensity: 3, notes: 'Ball control and passing drills' },
  { day: 'Wed', completed: true, type: 'Game', duration: '90 min', intensity: 5, notes: 'League match — 1 assist' },
  { day: 'Thu', completed: true, type: 'Conditioning', duration: '40 min', intensity: 3, notes: 'Light recovery run' },
  { day: 'Fri', completed: false, type: 'Skills', duration: '50 min', intensity: 3, notes: 'Set piece practice' },
  { day: 'Sat', completed: false, type: 'Rest', duration: '-', intensity: 0, notes: 'Active recovery' },
  { day: 'Sun', completed: false, type: 'Rest', duration: '-', intensity: 0, notes: 'Rest day' },
];

const ethanEvents: UpcomingEvent[] = [
  { date: '2025-12-19', dayOfWeek: 'Thu', dayNum: '19', title: 'League Game vs. FC United', type: 'Game', typeColor: '#E87A5D', time: '4:00 PM', location: 'City Stadium' },
  { date: '2025-12-21', dayOfWeek: 'Sat', dayNum: '21', title: 'Team Practice', type: 'Practice', typeColor: '#4A7CFF', time: '3:30 PM', location: 'School Field' },
  { date: '2025-12-28', dayOfWeek: 'Sat', dayNum: '28', title: 'Winter Camp — Day 1', type: 'Camp', typeColor: '#D4A843', time: '9:00 AM', location: 'Sports Complex' },
];

const ethanGoals: FitnessGoal[] = [
  { icon: 'timer', name: 'Mile Time', target: '6:00', current: '6:24', progress: 60, color: '#4A7CFF' },
  { icon: 'dumbbell', name: 'Push-ups (max)', target: '50', current: '42', progress: 84, color: '#4CAF7A' },
  { icon: 'footprints', name: 'Weekly Running', target: '15 mi', current: '12.5 mi', progress: 83, color: '#D4A843' },
];

const ethanPerformanceMini = [
  { label: 'Passing Accuracy', value: '78%', trend: 'up' },
  { label: 'Shots on Target', value: '65%', trend: 'flat' },
  { label: 'Tackles Won', value: '42', trend: 'up' },
  { label: 'Minutes Played', value: '840', trend: 'up' },
];

const ethanChartData = [
  { week: '1', passing: 62, shots: 55, tackles: 48 },
  { week: '2', passing: 65, shots: 58, tackles: 50 },
  { week: '3', passing: 68, shots: 60, tackles: 52 },
  { week: '4', passing: 66, shots: 62, tackles: 55 },
  { week: '5', passing: 70, shots: 58, tackles: 53 },
  { week: '6', passing: 72, shots: 61, tackles: 56 },
  { week: '7', passing: 71, shots: 63, tackles: 58 },
  { week: '8', passing: 74, shots: 60, tackles: 55 },
  { week: '9', passing: 75, shots: 62, tackles: 60 },
  { week: '10', passing: 73, shots: 64, tackles: 62 },
  { week: '11', passing: 76, shots: 63, tackles: 60 },
  { week: '12', passing: 77, shots: 65, tackles: 58 },
  { week: '13', passing: 78, shots: 64, tackles: 61 },
  { week: '14', passing: 78, shots: 65, tackles: 60 },
];

// ─── Data: Livvy (Volleyball) ────────────────────────────────────

const livvyWeeklyWorkouts: DayWorkout[] = [
  { day: 'Mon', completed: true, type: 'Serving Drills', duration: '45 min', intensity: 3, notes: 'Float serves, 82% accuracy' },
  { day: 'Tue', completed: true, type: 'Team Practice', duration: '90 min', intensity: 4, notes: 'Scrimmage — 6 kills' },
  { day: 'Wed', completed: true, type: 'Conditioning', duration: '40 min', intensity: 4, notes: 'Plyometrics + agility ladder' },
  { day: 'Thu', completed: true, type: 'Skills', duration: '60 min', intensity: 3, notes: 'Blocking technique work' },
  { day: 'Fri', completed: false, type: 'Team Practice', duration: '90 min', intensity: 4, notes: 'Game prep' },
  { day: 'Sat', completed: false, type: 'Rest', duration: '-', intensity: 0, notes: 'Light stretching' },
  { day: 'Sun', completed: false, type: 'Rest', duration: '-', intensity: 0, notes: 'Rest day' },
];

const livvyEvents: UpcomingEvent[] = [
  { date: '2025-12-20', dayOfWeek: 'Fri', dayNum: '20', title: 'Match vs. Westview', type: 'Match', typeColor: '#E87A5D', time: '5:00 PM', location: 'Gymnasium' },
  { date: '2025-12-22', dayOfWeek: 'Sun', dayNum: '22', title: 'Volleyball Clinic', type: 'Clinic', typeColor: '#8E6BC9', time: '10:00 AM', location: 'Community Center' },
];

const livvyGoals: FitnessGoal[] = [
  { icon: 'timer', name: 'Vertical Jump', target: '22"', current: '19"', progress: 65, color: '#4A7CFF' },
  { icon: 'heart', name: 'Plank Hold', target: '3:00', current: '2:15', progress: 75, color: '#4CAF7A' },
  { icon: 'dumbbell', name: 'Weekly Practice', target: '4 hrs', current: '3.5 hrs', progress: 88, color: '#D4A843' },
];

const livvyPerformanceMini = [
  { label: 'Serve Accuracy', value: '82%', trend: 'up' },
  { label: 'Attack Kills', value: '34', trend: 'up' },
  { label: 'Blocks', value: '18', trend: 'flat' },
  { label: 'Reception', value: '91%', trend: 'up' },
];

const livvyChartData = [
  { week: '1', serving: 70, kills: 45, blocks: 50 },
  { week: '2', serving: 72, kills: 48, blocks: 52 },
  { week: '3', serving: 74, kills: 50, blocks: 51 },
  { week: '4', serving: 73, kills: 52, blocks: 53 },
  { week: '5', serving: 75, kills: 55, blocks: 55 },
  { week: '6', serving: 76, kills: 53, blocks: 56 },
  { week: '7', serving: 77, kills: 56, blocks: 54 },
  { week: '8', serving: 78, kills: 58, blocks: 57 },
  { week: '9', serving: 79, kills: 60, blocks: 58 },
  { week: '10', serving: 80, kills: 62, blocks: 56 },
  { week: '11', serving: 81, kills: 60, blocks: 58 },
  { week: '12', serving: 82, kills: 63, blocks: 60 },
];

// ─── Helpers ──────────────────────────────────────────────────────

const easeOutExpo = [0.16, 1, 0.3, 1] as [number, number, number, number];

function getGoalIcon(iconName: string) {
  switch (iconName) {
    case 'heart': return <Heart className="w-5 h-5 text-accent-coral" />;
    case 'timer': return <Timer className="w-5 h-5 text-accent-blue" />;
    case 'footprints': return <Footprints className="w-5 h-5 text-accent-gold" />;
    case 'dumbbell': return <Dumbbell className="w-5 h-5 text-accent-purple" />;
    default: return <Dumbbell className="w-5 h-5 text-accent-purple" />;
  }
}

function TrendIcon({ trend }: { trend: string }) {
  if (trend === 'up') return <TrendingUp className="w-3.5 h-3.5 text-accent-green" />;
  if (trend === 'flat') return <Minus className="w-3.5 h-3.5 text-text-muted" />;
  return <TrendingUp className="w-3.5 h-3.5 text-accent-coral rotate-180" />;
}

// ─── Components ───────────────────────────────────────────────────

function StatCard({
  label,
  value,
  color,
  delay,
  flame,
}: {
  label: string;
  value: string;
  color: string;
  delay: number;
  flame?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: easeOutExpo }}
      className="bg-white border border-border-light rounded-card p-5 shadow-card hover:shadow-card-hover transition-shadow duration-250"
    >
      <p className="text-[11px] font-medium tracking-wider text-text-secondary uppercase">{label}</p>
      <div className="flex items-center gap-2 mt-2">
        <span className="text-2xl font-semibold text-text-primary" style={{ color }}>
          {value}
        </span>
        {flame && (
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Flame className="w-5 h-5 text-accent-coral" />
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

function AthleteSelector({
  active,
  onChange,
}: {
  active: AthleteId;
  onChange: (id: AthleteId) => void;
}) {
  const ethan = familyMembers.find((m) => m.id === 'ethan');
  const livvy = familyMembers.find((m) => m.id === 'livvy');

  return (
    <div className="flex items-center gap-3">
      {[
        { id: 'ethan' as AthleteId, member: ethan, sport: 'Soccer' },
        { id: 'livvy' as AthleteId, member: livvy, sport: 'Volleyball' },
      ].map(({ id, member, sport }) => (
        <motion.button
          key={id}
          onClick={() => onChange(id)}
          whileTap={{ scale: 0.97 }}
          className={`flex items-center gap-3 px-4 py-3 rounded-card border-2 transition-all duration-200 ${
            active === id
              ? 'border-accent-blue bg-accent-blue-soft'
              : 'border-border-light bg-white hover:bg-surface-overlay'
          }`}
        >
          <img
            src={member?.avatar || ''}
            alt={member?.firstName || ''}
            className="w-8 h-8 rounded-full object-cover border border-border-light"
          />
          <div className="text-left">
            <p className="text-[13px] font-medium text-text-primary">{member?.firstName}</p>
            <p className="text-[11px] text-text-secondary">{sport}</p>
          </div>
        </motion.button>
      ))}
    </div>
  );
}

function WeekView({
  workouts,
  selectedDay,
  onSelectDay,
}: {
  workouts: DayWorkout[];
  selectedDay: number;
  onSelectDay: (i: number) => void;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        {workouts.map((w, i) => {
          const isToday = i === 4; // Friday is "today"
          const isCompleted = w.completed;
          const isRest = w.type === 'Rest';
          const isSelected = i === selectedDay;

          return (
            <motion.button
              key={w.day}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: i * 0.04, ease: easeOutExpo }}
              onClick={() => onSelectDay(i)}
              className={`flex-1 flex flex-col items-center justify-center py-2.5 rounded-btn text-[11px] font-medium transition-colors duration-200 border ${
                isSelected
                  ? 'border-accent-blue text-accent-blue bg-accent-blue-soft'
                  : isCompleted
                    ? 'border-accent-green bg-accent-green text-white'
                    : isRest
                      ? 'border-border-light bg-border-light text-text-muted'
                      : isToday
                        ? 'border-accent-blue text-accent-blue bg-white'
                        : 'border-border-light bg-white text-text-secondary'
              }`}
            >
              <span className="text-[10px] opacity-80">{w.day}</span>
              {isCompleted && (
                <motion.svg
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                  className="w-3 h-3 mt-0.5"
                  viewBox="0 0 12 12"
                  fill="none"
                >
                  <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </motion.svg>
              )}
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={selectedDay}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          className="bg-surface-overlay rounded-card p-4"
        >
          <div className="flex items-center justify-between mb-2">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-tag text-[11px] font-medium ${
                workouts[selectedDay].completed
                  ? 'bg-accent-green-soft text-accent-green'
                  : workouts[selectedDay].type === 'Rest'
                    ? 'bg-border-light text-text-muted'
                    : 'bg-accent-blue-soft text-accent-blue'
              }`}
            >
              {workouts[selectedDay].type}
            </span>
            <span className="text-[11px] text-text-secondary">
              {workouts[selectedDay].duration}
            </span>
          </div>
          {workouts[selectedDay].intensity > 0 && (
            <div className="flex items-center gap-1 mb-2">
              {[1, 2, 3, 4, 5].map((dot) => (
                <div
                  key={dot}
                  className={`w-2 h-2 rounded-full ${
                    dot <= workouts[selectedDay].intensity ? 'bg-accent-blue' : 'bg-border-light'
                  }`}
                />
              ))}
              <span className="text-[10px] text-text-muted ml-1">Intensity</span>
            </div>
          )}
          <p className="text-[13px] text-text-secondary">{workouts[selectedDay].notes}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function EventCard({ event, delay }: { event: UpcomingEvent; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: easeOutExpo }}
      className="flex items-start gap-3 py-3 border-b border-border-light last:border-0 hover:bg-surface-overlay rounded-lg px-2 -mx-2 transition-colors cursor-pointer"
    >
      <motion.div
        whileHover={{ scale: 1.02 }}
        className="flex-shrink-0 w-12 h-12 bg-border-light rounded-btn flex flex-col items-center justify-center"
      >
        <span className="text-[10px] text-text-secondary uppercase">{event.dayOfWeek}</span>
        <span className="text-lg font-semibold text-text-primary leading-tight">{event.dayNum}</span>
      </motion.div>
      <div className="flex-1 min-w-0">
        <p className="text-[13px] font-medium text-text-primary">{event.title}</p>
        <div className="flex items-center gap-2 mt-1">
          <span
            className="inline-flex items-center px-2 py-0.5 rounded-tag text-[10px] font-medium text-white"
            style={{ backgroundColor: event.typeColor }}
          >
            {event.type}
          </span>
          <span className="text-[11px] text-text-secondary">{event.time}</span>
        </div>
        <div className="flex items-center gap-1 mt-1">
          <MapPin className="w-3 h-3 text-text-muted" />
          <span className="text-[11px] text-text-secondary">{event.location}</span>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────

export default function Sports() {
  const [activeAthlete, setActiveAthlete] = useState<AthleteId>('ethan');
  const [selectedDay, setSelectedDay] = useState(4); // Friday default
  const [chartMetric, setChartMetric] = useState<string>('passing');
  const [chartMetricLivvy, setChartMetricLivvy] = useState<string>('serving');

  const isEthan = activeAthlete === 'ethan';

  const workouts = isEthan ? ethanWeeklyWorkouts : livvyWeeklyWorkouts;
  const events = isEthan ? ethanEvents : livvyEvents;
  const fitnessGoals = isEthan ? ethanGoals : livvyGoals;
  const performanceMini = isEthan ? ethanPerformanceMini : livvyPerformanceMini;
  const chartData = isEthan ? ethanChartData : livvyChartData;
  const activeChartMetric = isEthan ? chartMetric : chartMetricLivvy;
  const setActiveChartMetric = isEthan ? setChartMetric : setChartMetricLivvy;

  const chartMetrics = isEthan
    ? [
        { key: 'passing', label: 'Passing', color: '#4A7CFF' },
        { key: 'shots', label: 'Shots', color: '#4CAF7A' },
        { key: 'tackles', label: 'Tackles', color: '#D4A843' },
      ]
    : [
        { key: 'serving', label: 'Serving', color: '#4A7CFF' },
        { key: 'kills', label: 'Kills', color: '#4CAF7A' },
        { key: 'blocks', label: 'Blocks', color: '#D4A843' },
      ];

  return (
    <div className="space-y-6">
      {/* ── Header ─────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: easeOutExpo }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-[28px] font-semibold text-text-primary tracking-tight">Sports &amp; Activities</h1>
            <p className="text-[13px] text-text-secondary mt-1">Track performance, training, and team schedules</p>
          </div>
          <AthleteSelector active={activeAthlete} onChange={setActiveAthlete} />
        </div>
      </motion.div>

      {/* ── Summary Bar ────────────────────────────────────── */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeAthlete}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {isEthan ? (
            <>
              <StatCard label="GAMES PLAYED" value="14" color="#4A7CFF" delay={0} />
              <StatCard label="GOALS SCORED" value="8" color="#4CAF7A" delay={0.08} />
              <StatCard label="ASSISTS" value="12" color="#D4A843" delay={0.16} />
              <StatCard label="PRACTICE STREAK" value="6 days" color="#E87A5D" delay={0.24} flame />
            </>
          ) : (
            <>
              <StatCard label="MATCHES PLAYED" value="10" color="#4A7CFF" delay={0} />
              <StatCard label="ACES" value="24" color="#4CAF7A" delay={0.08} />
              <StatCard label="DIGS" value="86" color="#D4A843" delay={0.16} />
              <StatCard label="PRACTICE STREAK" value="4 days" color="#E87A5D" delay={0.24} flame />
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {/* ── Primary Content Grid ───────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Performance Stats */}
          <DashboardCard
            title="Performance Stats"
            delay={0.1}
            action={
              <button className="flex items-center gap-1 text-[11px] text-text-secondary hover:text-accent-blue transition-colors">
                This Season <ChevronDown className="w-3 h-3" />
              </button>
            }
          >
            {/* Mini Stats Grid */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              {performanceMini.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.2 + i * 0.06, ease: easeOutExpo }}
                  className="bg-surface-overlay rounded-btn p-3"
                >
                  <p className="text-[11px] text-text-secondary">{stat.label}</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="text-xl font-semibold text-text-primary">{stat.value}</span>
                    <TrendIcon trend={stat.trend} />
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Line Chart */}
            <div className="h-[180px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <XAxis dataKey="week" tick={{ fontSize: 11, fill: '#9E9E9E' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#9E9E9E' }} axisLine={false} tickLine={false} width={35} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #EFEFEF',
                      borderRadius: '8px',
                      fontSize: '11px',
                      padding: '8px 12px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey={activeChartMetric}
                    stroke={chartMetrics.find((m) => m.key === activeChartMetric)?.color || '#4A7CFF'}
                    strokeWidth={2}
                    dot={false}
                    animationDuration={1000}
                    animationEasing="ease-out"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Metric Toggles */}
            <div className="flex items-center gap-2 mt-3">
              {chartMetrics.map((metric) => (
                <button
                  key={metric.key}
                  onClick={() => setActiveChartMetric(metric.key)}
                  className={`px-3 py-1 rounded-tag text-[11px] font-medium transition-colors duration-200 ${
                    activeChartMetric === metric.key
                      ? 'text-white'
                      : 'bg-border-light text-text-secondary hover:bg-surface-overlay'
                  }`}
                  style={
                    activeChartMetric === metric.key ? { backgroundColor: metric.color } : undefined
                  }
                >
                  {metric.label}
                </button>
              ))}
            </div>
          </DashboardCard>

          {/* Training Log */}
          <DashboardCard
            title="Training Log"
            delay={0.2}
            action={
              <button className="flex items-center gap-1 text-[11px] text-accent-blue hover:opacity-80 transition-opacity">
                <Plus className="w-3.5 h-3.5" /> Log Workout
              </button>
            }
          >
            <WeekView workouts={workouts} selectedDay={selectedDay} onSelectDay={setSelectedDay} />
          </DashboardCard>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Upcoming Games & Practices */}
          <DashboardCard
            title="Upcoming Games &amp; Practices"
            delay={0.15}
            action={
              <button className="flex items-center gap-1 text-[11px] text-accent-blue hover:opacity-80 transition-opacity">
                <Plus className="w-3.5 h-3.5" /> Add Event
              </button>
            }
          >
            <div className="space-y-1">
              {events.map((event, i) => (
                <EventCard key={event.title + event.date} event={event} delay={0.2 + i * 0.08} />
              ))}
            </div>
          </DashboardCard>

          {/* Fitness Goals */}
          <DashboardCard title="Fitness Goals" delay={0.25}>
            <div className="space-y-4">
              {fitnessGoals.map((goal, i) => (
                <motion.div
                  key={goal.name}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 + i * 0.08, ease: easeOutExpo }}
                  className="flex items-center gap-3"
                >
                  <div className="flex-shrink-0 w-10 h-10 bg-surface-overlay rounded-btn flex items-center justify-center">
                    {getGoalIcon(goal.icon)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[13px] font-medium text-text-primary">{goal.name}</span>
                      <span className="text-[11px] text-text-secondary">
                        {goal.current} / {goal.target}
                      </span>
                    </div>
                    <ProgressBar
                      progress={goal.progress}
                      color={goal.color}
                      height={6}
                      delay={0.5 + i * 0.1}
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </DashboardCard>
        </div>
      </div>

      {/* ── Team & League Info ─────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.3, ease: easeOutExpo }}
        className="grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        <div className="bg-white border border-border-light rounded-card p-5 shadow-card">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-accent-blue-soft rounded-btn flex items-center justify-center">
              <Trophy className="w-5 h-5 text-accent-blue" />
            </div>
            <div>
              <p className="text-[13px] font-medium text-text-primary">Team</p>
              <p className="text-[11px] text-text-secondary">{isEthan ? 'Varsity Soccer' : 'JV Volleyball'}</p>
            </div>
          </div>
          <p className="text-[11px] text-text-secondary">
            {isEthan
              ? 'Springfield High School — League Division I'
              : 'Springfield High School — League Division II'}
          </p>
        </div>

        <div className="bg-white border border-border-light rounded-card p-5 shadow-card">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-accent-purple-soft rounded-btn flex items-center justify-center">
              <Calendar className="w-5 h-5 text-accent-purple" />
            </div>
            <div>
              <p className="text-[13px] font-medium text-text-primary">Position</p>
              <p className="text-[11px] text-text-secondary">{isEthan ? 'Midfielder' : 'Outside Hitter'}</p>
            </div>
          </div>
          <p className="text-[11px] text-text-secondary">
            {isEthan ? 'Jersey #8 — Captain' : 'Jersey #4 — Starter'}
          </p>
        </div>

        <div className="bg-white border border-border-light rounded-card p-5 shadow-card">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-accent-green-soft rounded-btn flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-accent-green" />
            </div>
            <div>
              <p className="text-[13px] font-medium text-text-primary">Season Record</p>
              <p className="text-[11px] text-text-secondary">
                {isEthan ? '9-3-2 (W-L-D)' : '7-3 (W-L)'}
              </p>
            </div>
          </div>
          <p className="text-[11px] text-text-secondary">
            {isEthan ? 'Currently 2nd in league standings' : 'Currently 3rd in league standings'}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
