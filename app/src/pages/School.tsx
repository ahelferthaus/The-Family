import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  TrendingUp,
  TrendingDown,
  Minus,
  AlertCircle,
  CheckCircle2,
  GraduationCap,
  Calendar,
  ChevronRight,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from 'recharts';
import DashboardCard from '@/components/DashboardCard';
import ProgressBar from '@/components/ProgressBar';

const easeOutExpo = [0.16, 1, 0.3, 1] as [number, number, number, number];

// ─── Types ──────────────────────────────────────────────────────

type StudentId = 'ethan' | 'livvy';
type AssignmentStatus = 'pending' | 'submitted' | 'graded' | 'overdue';
type AssignmentFilter = 'all' | 'pending' | 'submitted' | 'graded';

// ─── Mock Data ──────────────────────────────────────────────────

interface ClassData {
  id: string;
  name: string;
  teacher: string;
  grade: string;
  percentage: number;
  trend: number[];
  status: 'On Track' | 'At Risk' | 'Excelling';
  color: string;
  memberId: StudentId;
}

const classesData: ClassData[] = [
  { id: 'c1', name: 'AP Calculus BC', teacher: 'Mr. Rodriguez', grade: 'A', percentage: 94, trend: [88, 90, 92, 93, 94], status: 'Excelling', color: '#4A7CFF', memberId: 'ethan' },
  { id: 'c2', name: 'AP Biology', teacher: 'Dr. Chen', grade: 'B+', percentage: 88, trend: [85, 86, 87, 88, 88], status: 'On Track', color: '#4CAF7A', memberId: 'ethan' },
  { id: 'c3', name: 'Honors English', teacher: 'Ms. Patel', grade: 'A-', percentage: 91, trend: [87, 88, 90, 91, 91], status: 'On Track', color: '#8E6BC9', memberId: 'ethan' },
  { id: 'c4', name: 'US History', teacher: 'Mr. Johnson', grade: 'B', percentage: 85, trend: [88, 87, 86, 85, 85], status: 'At Risk', color: '#D4A843', memberId: 'ethan' },
  { id: 'c5', name: 'Spanish 3', teacher: 'Señora Garcia', grade: 'A', percentage: 93, trend: [90, 91, 92, 92, 93], status: 'On Track', color: '#E87A5D', memberId: 'ethan' },
  { id: 'c6', name: 'Algebra II', teacher: 'Ms. Wong', grade: 'A', percentage: 95, trend: [92, 93, 94, 95, 95], status: 'Excelling', color: '#4A7CFF', memberId: 'livvy' },
  { id: 'c7', name: 'Biology', teacher: 'Dr. Chen', grade: 'A-', percentage: 90, trend: [87, 88, 89, 90, 90], status: 'On Track', color: '#4CAF7A', memberId: 'livvy' },
  { id: 'c8', name: 'English 9', teacher: 'Ms. Davis', grade: 'A', percentage: 93, trend: [90, 91, 92, 93, 93], status: 'Excelling', color: '#8E6BC9', memberId: 'livvy' },
  { id: 'c9', name: 'World History', teacher: 'Mr. Lee', grade: 'B+', percentage: 88, trend: [85, 86, 87, 88, 88], status: 'On Track', color: '#D4A843', memberId: 'livvy' },
  { id: 'c10', name: 'Art I', teacher: 'Ms. Rivera', grade: 'A', percentage: 96, trend: [93, 94, 95, 96, 96], status: 'Excelling', color: '#E87A5D', memberId: 'livvy' },
];

interface AssignmentData {
  id: string;
  title: string;
  className: string;
  dueDate: string;
  status: AssignmentStatus;
  points: string;
  memberId: StudentId;
}

const assignmentsData: AssignmentData[] = [
  { id: 'a1', title: 'Biology Lab Report', className: 'AP Biology', dueDate: 'Dec 19', status: 'submitted', points: '40/50', memberId: 'ethan' },
  { id: 'a2', title: 'Calc Problem Set 12', className: 'AP Calculus BC', dueDate: 'Dec 18', status: 'pending', points: '0/30', memberId: 'ethan' },
  { id: 'a3', title: 'English Essay Draft', className: 'Honors English', dueDate: 'Dec 20', status: 'graded', points: '85/100', memberId: 'ethan' },
  { id: 'a4', title: 'History Reading Qs', className: 'US History', dueDate: 'Dec 17', status: 'overdue', points: '0/20', memberId: 'ethan' },
  { id: 'a5', title: 'Spanish Dialogue', className: 'Spanish 3', dueDate: 'Dec 21', status: 'pending', points: '0/25', memberId: 'ethan' },
  { id: 'a6', title: 'Algebra Quiz Prep', className: 'Algebra II', dueDate: 'Dec 19', status: 'pending', points: '0/40', memberId: 'livvy' },
  { id: 'a7', title: 'Biology Worksheet', className: 'Biology', dueDate: 'Dec 20', status: 'pending', points: '0/15', memberId: 'livvy' },
  { id: 'a8', title: 'English Reading Log', className: 'English 9', dueDate: 'Dec 18', status: 'submitted', points: '20/20', memberId: 'livvy' },
];

const gpaDataEthan = [
  { month: 'Aug', gpa: 3.4 },
  { month: 'Sep', gpa: 3.5 },
  { month: 'Oct', gpa: 3.6 },
  { month: 'Nov', gpa: 3.7 },
  { month: 'Dec', gpa: 3.78 },
];

const gpaDataLivvy = [
  { month: 'Aug', gpa: 3.6 },
  { month: 'Sep', gpa: 3.7 },
  { month: 'Oct', gpa: 3.8 },
  { month: 'Nov', gpa: 3.85 },
  { month: 'Dec', gpa: 3.92 },
];

interface ExamData {
  id: string;
  className: string;
  examName: string;
  date: string;
  studyProgress: number;
  color: string;
  memberId: StudentId;
}

const examsData: ExamData[] = [
  { id: 'e1', className: 'AP Biology', examName: 'Final Exam', date: 'Dec 20', studyProgress: 75, color: '#4CAF7A', memberId: 'ethan' },
  { id: 'e2', className: 'US History', examName: 'Unit Test', date: 'Dec 18', studyProgress: 40, color: '#E87A5D', memberId: 'ethan' },
  { id: 'e3', className: 'AP Calculus BC', examName: 'Midterm', date: 'Dec 22', studyProgress: 90, color: '#4A7CFF', memberId: 'ethan' },
  { id: 'e4', className: 'Algebra II', examName: 'Chapter Test', date: 'Dec 19', studyProgress: 60, color: '#4A7CFF', memberId: 'livvy' },
  { id: 'e5', className: 'Biology', examName: 'Lab Practical', date: 'Dec 21', studyProgress: 80, color: '#4CAF7A', memberId: 'livvy' },
];

const readinessChecklist = [
  { id: 'r1', label: 'Take SAT/ACT', category: 'Test Prep', done: true },
  { id: 'r2', label: 'Draft Personal Statement', category: 'Essays', done: true },
  { id: 'r3', label: 'Request 2 Teacher Recs', category: 'Applications', done: false },
  { id: 'r4', label: 'Finalize School List', category: 'Research', done: false },
  { id: 'r5', label: 'Submit FAFSA', category: 'Financial', done: false },
  { id: 'r6', label: 'Schedule Campus Visit', category: 'Visits', done: false },
];

// ─── Helpers ────────────────────────────────────────────────────

function getGradeColor(grade: string): string {
  if (grade.startsWith('A')) return '#4CAF7A';
  if (grade.startsWith('B')) return '#D4A843';
  return '#E87A5D';
}

function getStatusPill(status: string) {
  switch (status) {
    case 'Excelling':
      return { bg: 'bg-accent-purple-soft', text: 'text-accent-purple' };
    case 'On Track':
      return { bg: 'bg-accent-green-soft', text: 'text-accent-green' };
    case 'At Risk':
      return { bg: 'bg-accent-coral-soft', text: 'text-accent-coral' };
    default:
      return { bg: 'bg-border-light', text: 'text-text-secondary' };
  }
}

function getAssignmentDot(status: AssignmentStatus) {
  switch (status) {
    case 'pending': return { color: '#E87A5D', bg: '#FDEBE6' };
    case 'submitted': return { color: '#4A7CFF', bg: '#EBF0FF' };
    case 'graded': return { color: '#4CAF7A', bg: '#E8F5E9' };
    case 'overdue': return { color: '#E87A5D', bg: '#FDEBE6' };
  }
}

// ─── Mini Sparkline ─────────────────────────────────────────────

function MiniSparkline({ data, color }: { data: number[]; color: string }) {
  const chartData = data.map((v, i) => ({ i: i.toString(), v }));
  const min = Math.min(...data) - 2;
  const max = Math.max(...data) + 2;

  return (
    <div className="w-[50px] h-[18px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <Line
            type="monotone"
            dataKey="v"
            stroke={color}
            strokeWidth={2}
            dot={false}
            isAnimationActive={true}
            animationDuration={800}
          />
          <XAxis dataKey="i" hide />
          <YAxis domain={[min, max]} hide />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── Component ──────────────────────────────────────────────────

export default function School() {
  const [activeStudent, setActiveStudent] = useState<StudentId>('ethan');
  const [assignmentFilter, setAssignmentFilter] = useState<AssignmentFilter>('all');

  const studentClasses = classesData.filter((c) => c.memberId === activeStudent);
  const studentAssignments = assignmentsData.filter((a) => a.memberId === activeStudent);
  const studentExams = examsData.filter((e) => e.memberId === activeStudent);

  const filteredAssignments = assignmentFilter === 'all'
    ? studentAssignments
    : studentAssignments.filter((a) => a.status === assignmentFilter);

  const gpaData = activeStudent === 'ethan' ? gpaDataEthan : gpaDataLivvy;
  const currentGPA = gpaData[gpaData.length - 1].gpa;
  const weightedGPA = activeStudent === 'ethan' ? 4.12 : 4.25;

  const assignmentsDue = studentAssignments.filter(
    (a) => a.status === 'pending' || a.status === 'overdue'
  ).length;
  const overdueCount = studentAssignments.filter((a) => a.status === 'overdue').length;
  const examsThisWeek = studentExams.length;

  const assignmentTabs: AssignmentFilter[] = ['all', 'pending', 'submitted', 'graded'];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* ── Header ─────────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: easeOutExpo }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="font-semibold text-[28px] text-text-primary tracking-tight">
            School &amp; Academics
          </h1>
          <p className="text-[13px] text-text-secondary mt-1">
            Grades, assignments, and college readiness
          </p>
        </div>

        {/* Student Selector */}
        <div className="flex items-center bg-white border border-border-light rounded-btn p-0.5">
          {(['ethan', 'livvy'] as StudentId[]).map((s) => (
            <button
              key={s}
              onClick={() => setActiveStudent(s)}
              className={`px-4 py-1.5 rounded-[7px] text-[13px] font-medium transition-all duration-200 ${
                activeStudent === s
                  ? 'bg-bg-dark text-white'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {s === 'ethan' ? 'Ethan' : 'Livvy'}
            </button>
          ))}
        </div>
      </motion.div>

      {/* ── Summary Bar ────────────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            label: 'CURRENT GPA',
            value: currentGPA.toFixed(2),
            sub: `Weighted: ${weightedGPA}`,
            color: 'text-accent-purple',
            bg: 'bg-accent-purple-soft',
            icon: GraduationCap,
          },
          {
            label: 'ASSIGNMENTS DUE',
            value: assignmentsDue.toString(),
            sub: `${overdueCount} overdue`,
            color: 'text-accent-coral',
            bg: 'bg-accent-coral-soft',
            icon: AlertCircle,
          },
          {
            label: 'EXAMS THIS WEEK',
            value: examsThisWeek.toString(),
            sub: examsThisWeek > 0 ? studentExams.map((e) => e.className.split(' ')[0]).join(', ') : 'None',
            color: 'text-accent-blue',
            bg: 'bg-accent-blue-soft',
            icon: Calendar,
          },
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
              <p className="text-[11px] text-text-muted">{stat.sub}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* ── Primary Content (2-column grid) ────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── Left Column ────────────────────────────────────── */}
        <div className="space-y-6">
          {/* Current Classes */}
          <DashboardCard
            title="Current Classes"
            action={
              <button className="flex items-center gap-1 text-[13px] text-accent-blue font-medium hover:underline">
                <Plus className="w-3.5 h-3.5" />
                Add Class
              </button>
            }
            delay={0.2}
          >
            {/* Table Header */}
            <div className="hidden sm:grid grid-cols-[1fr_80px_60px_90px] gap-2 px-2 pb-2 border-b border-border-light">
              <span className="text-[11px] text-text-secondary font-medium uppercase tracking-wide">Class</span>
              <span className="text-[11px] text-text-secondary font-medium uppercase tracking-wide text-center">Grade</span>
              <span className="text-[11px] text-text-secondary font-medium uppercase tracking-wide text-center">Trend</span>
              <span className="text-[11px] text-text-secondary font-medium uppercase tracking-wide text-right">Status</span>
            </div>

            {/* Class Rows */}
            <div className="space-y-0">
              {studentClasses.map((cls, i) => {
                const gradeColor = getGradeColor(cls.grade);
                const trendLast = cls.trend[cls.trend.length - 1];
                const trendPrev = cls.trend[cls.trend.length - 2];
                const TrendIcon = trendLast > trendPrev ? TrendingUp : trendLast < trendPrev ? TrendingDown : Minus;
                const statusPill = getStatusPill(cls.status);

                return (
                  <motion.div
                    key={cls.id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 0.2 + i * 0.06, ease: easeOutExpo }}
                    className="grid grid-cols-[1fr_80px_60px_90px] gap-2 items-center px-2 py-3 border-b border-border-light last:border-b-0 hover:bg-surface-overlay transition-colors rounded-sm"
                  >
                    {/* Class */}
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2 h-2 rounded-full flex-shrink-0"
                        style={{ backgroundColor: cls.color }}
                      />
                      <div>
                        <p className="text-[13px] font-medium text-text-primary">{cls.name}</p>
                        <p className="text-[11px] text-text-secondary">{cls.teacher}</p>
                      </div>
                    </div>

                    {/* Grade */}
                    <div className="text-center">
                      <span className="text-[13px] font-semibold" style={{ color: gradeColor }}>{cls.grade}</span>
                      <span className="text-[11px] text-text-secondary ml-1">({cls.percentage}%)</span>
                    </div>

                    {/* Trend */}
                    <div className="flex items-center justify-center gap-1">
                      <MiniSparkline data={cls.trend} color={cls.color} />
                      <TrendIcon className="w-3 h-3 flex-shrink-0" style={{ color: cls.color }} />
                    </div>

                    {/* Status */}
                    <div className="text-right">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-tag text-[10px] font-medium ${statusPill.bg} ${statusPill.text}`}>
                        {cls.status}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </DashboardCard>

          {/* Assignment Tracker */}
          <DashboardCard
            title="Assignment Tracker"
            action={
              <button className="flex items-center gap-1 text-[13px] text-accent-blue font-medium hover:underline">
                <Plus className="w-3.5 h-3.5" />
                Add Assignment
              </button>
            }
            delay={0.3}
          >
            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-2 mb-4">
              {assignmentTabs.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setAssignmentFilter(tab)}
                  className={`px-3 py-1 rounded-tag text-[12px] font-medium transition-all duration-200 ${
                    assignmentFilter === tab
                      ? 'bg-bg-dark text-white'
                      : 'bg-surface-overlay text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            {/* Assignment List */}
            <div className="space-y-1">
              {filteredAssignments.map((a, i) => {
                const dot = getAssignmentDot(a.status);
                const isOverdue = a.status === 'overdue';

                return (
                  <motion.div
                    key={a.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.3 + i * 0.04, ease: easeOutExpo }}
                    className="flex items-center gap-3 px-2 py-2.5 rounded-sm hover:bg-surface-overlay transition-colors"
                  >
                    {/* Status dot */}
                    <motion.div
                      animate={isOverdue ? { opacity: [0.5, 1, 0.5] } : {}}
                      transition={isOverdue ? { duration: 2, repeat: Infinity } : {}}
                      className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: dot.color }}
                    />

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className={`text-[13px] ${isOverdue ? 'font-semibold text-accent-coral' : 'text-text-primary'}`}>
                        {a.title}
                      </p>
                      <p className="text-[11px] text-text-secondary">{a.className}</p>
                    </div>

                    {/* Due & Points */}
                    <div className="text-right flex-shrink-0">
                      <p className={`text-[11px] ${isOverdue ? 'text-accent-coral font-medium' : 'text-text-secondary'}`}>
                        {isOverdue ? 'Overdue' : `Due ${a.dueDate}`}
                      </p>
                      <p className="text-[11px] text-text-muted font-mono">{a.points}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </DashboardCard>
        </div>

        {/* ── Right Column ───────────────────────────────────── */}
        <div className="space-y-6">
          {/* GPA Progress */}
          <DashboardCard
            title="GPA Progress"
            action={
              <span className="text-[13px] text-text-secondary cursor-pointer hover:text-text-primary transition-colors">
                This Year <span className="text-[10px]">&#9662;</span>
              </span>
            }
            delay={0.3}
          >
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={gpaData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gpaGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#8E6BC9" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#8E6BC9" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFEFEF" horizontal={true} vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 11, fill: '#9E9E9E' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[3.0, 4.0]}
                    tick={{ fontSize: 11, fill: '#9E9E9E' }}
                    axisLine={false}
                    tickLine={false}
                    tickCount={5}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #EFEFEF',
                      borderRadius: '8px',
                      fontSize: '13px',
                      padding: '8px 12px',
                    }}
                    formatter={(value: number) => [`GPA: ${value.toFixed(2)}`, '']}
                    labelStyle={{ color: '#9E9E9E', fontSize: '11px' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="gpa"
                    stroke="#8E6BC9"
                    strokeWidth={2}
                    fill="url(#gpaGradient)"
                    animationDuration={1200}
                    animationEasing="ease-out"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Goal line */}
            <div className="mt-2 flex items-center justify-between px-2">
              <div className="flex items-center gap-2">
                <div className="w-4 border-t-2 border-dashed border-accent-purple" />
                <span className="text-[11px] text-text-secondary">Semester Goal: 3.8</span>
              </div>
              <span className="text-[11px] font-medium text-accent-purple">
                Current: {currentGPA.toFixed(2)}
              </span>
            </div>
          </DashboardCard>

          {/* Upcoming Exams */}
          <DashboardCard title="Upcoming Exams" delay={0.4}>
            <div className="space-y-3">
              {studentExams.map((exam, i) => (
                <motion.div
                  key={exam.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 + i * 0.08, ease: easeOutExpo }}
                  className="bg-white border border-border-light rounded-card p-4 hover:shadow-card-hover transition-shadow duration-250"
                >
                  {/* Top row */}
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: exam.color }}
                      />
                      <span className="text-[13px] font-medium text-text-primary">{exam.className}</span>
                    </div>
                    <span className="text-[11px] text-text-secondary border border-border-light px-2 py-0.5 rounded-tag">
                      {exam.date}
                    </span>
                  </div>

                  {/* Exam name */}
                  <p className="text-[15px] font-medium text-text-primary mb-2">{exam.examName}</p>

                  {/* Study progress */}
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <ProgressBar
                        progress={exam.studyProgress}
                        color={exam.color}
                        bgColor={`${exam.color}20`}
                        height={8}
                        delay={0.5 + i * 0.1}
                      />
                    </div>
                    <span className="text-[11px] text-text-secondary flex-shrink-0">{exam.studyProgress}% studied</span>
                  </div>

                  {/* Study button */}
                  <button className="mt-2 px-3 py-1 text-[12px] font-medium text-accent-blue border border-accent-blue rounded-btn hover:bg-accent-blue-soft transition-colors">
                    Study
                  </button>
                </motion.div>
              ))}
            </div>
          </DashboardCard>
        </div>
      </div>

      {/* ── College Readiness Checklist (Ethan only) ───────────── */}
      {activeStudent === 'ethan' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5, ease: easeOutExpo }}
        >
          <DashboardCard
            title="College Readiness Checklist"
            action={
              <a
                href="/college"
                className="text-[13px] text-accent-blue font-medium hover:underline flex items-center gap-1"
              >
                View Full Planner <ChevronRight className="w-3.5 h-3.5" />
              </a>
            }
            delay={0.5}
          >
            <div className="flex gap-3 overflow-x-auto pb-2">
              {readinessChecklist.map((item, i) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.5 + i * 0.06, ease: easeOutExpo }}
                  className="flex-shrink-0 w-[140px] bg-white border border-border-light rounded-[12px] p-3 flex flex-col items-center text-center"
                >
                  {/* Checkmark */}
                  <motion.div
                    initial={item.done ? { scale: 0 } : { scale: 1 }}
                    animate={{ scale: 1 }}
                    transition={item.done ? { type: 'spring', stiffness: 300, damping: 20, delay: 0.6 + i * 0.06 } : {}}
                    className={`w-6 h-6 rounded-full flex items-center justify-center mb-2 ${
                      item.done ? 'bg-accent-green' : 'border-2 border-border-light'
                    }`}
                  >
                    {item.done && <CheckCircle2 className="w-4 h-4 text-white" />}
                  </motion.div>

                  {/* Label */}
                  <p className="text-[11px] text-text-primary font-medium leading-tight mb-1.5 line-clamp-2">
                    {item.label}
                  </p>

                  {/* Category */}
                  <span className="text-[10px] text-text-muted px-2 py-0.5 bg-surface-overlay rounded-tag">
                    {item.category}
                  </span>
                </motion.div>
              ))}
            </div>
          </DashboardCard>
        </motion.div>
      )}
    </div>
  );
}
