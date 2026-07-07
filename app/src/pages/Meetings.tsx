import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Square,
  Trophy,
  TrendingUp,
  BookOpen,
  Dumbbell,
  Heart,
  DollarSign,
  GraduationCap,
  Calendar,
  CheckSquare,
  Target,
  MessageCircle,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Plus,
  Star,
  Flame,
  ArrowRight,
  GripVertical,
  Sparkles,
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { familyMembers, sports } from '@/data/mockData';

// ─── Types ────────────────────────────────────────────────────────

type MeetingPhase = 'ready' | 'active' | 'complete';
type SectionStatus = 'locked' | 'current' | 'completed';

interface WinCard {
  id: string;
  title: string;
  person: string;
  category: string;
  icon: typeof Trophy;
  iconColor: string;
  bgColor: string;
}

interface IssueItem {
  id: string;
  text: string;
  raisedBy: string;
  discussed: boolean;
}

interface ActionItem {
  id: string;
  text: string;
  assignee: string;
  assigneeColor: string;
  dueDate: string;
  done: boolean;
}

// ─── Mock Data ────────────────────────────────────────────────────

const winsData: WinCard[] = [
  { id: 'w1', title: 'Ethan scored the winning goal in the league semifinal!', person: 'Ethan', category: 'Sports', icon: Trophy, iconColor: 'text-accent-blue', bgColor: 'bg-accent-blue-soft' },
  { id: 'w2', title: "Livvy raised her Math grade from B to A-!", person: 'Livvy', category: 'School', icon: TrendingUp, iconColor: 'text-accent-purple', bgColor: 'bg-accent-purple-soft' },
  { id: 'w3', title: 'Ethan hit 50% of his savings goal for the trip!', person: 'Ethan', category: 'Money', icon: DollarSign, iconColor: 'text-accent-gold', bgColor: 'bg-accent-gold-soft' },
  { id: 'w4', title: "Livvy finished her 8th book of the year!", person: 'Livvy', category: 'Reading', icon: BookOpen, iconColor: 'text-accent-green', bgColor: 'bg-accent-green-soft' },
  { id: 'w5', title: 'The whole family volunteered at the food bank!', person: 'Everyone', category: 'Family', icon: Heart, iconColor: 'text-accent-coral', bgColor: 'bg-accent-coral-soft' },
];

const allowanceData = [
  { name: 'Ethan', amount: 50, earned: true, color: '#4CAF7A' },
  { name: 'Livvy', amount: 40, earned: true, color: '#8E6BC9' },
];

const initialIssues: IssueItem[] = [
  { id: 'i1', text: 'Ethan wants to switch to a different soccer club — discuss pros/cons', raisedBy: 'Ethan', discussed: false },
  { id: 'i2', text: "Livvy's phone usage has been high — set new boundaries?", raisedBy: 'Mom', discussed: false },
  { id: 'i3', text: 'Plan spring break trip — destination options', raisedBy: 'Dad', discussed: false },
];

const initialActionItems: ActionItem[] = [
  { id: 'a1', text: 'Research new soccer clubs and costs', assignee: 'Ethan', assigneeColor: '#4CAF7A', dueDate: 'Dec 29', done: false },
  { id: 'a2', text: "Set up screen time limits on Livvy's phone", assignee: 'Mom', assigneeColor: '#E87A5D', dueDate: 'Dec 24', done: false },
  { id: 'a3', text: 'Book spring break flights by Jan 15', assignee: 'Dad', assigneeColor: '#4A7CFF', dueDate: 'Jan 15', done: false },
  { id: 'a4', text: 'Submit UC Personal Insight #2 draft', assignee: 'Ethan', assigneeColor: '#4CAF7A', dueDate: 'Dec 27', done: false },
];

const weekSchedule = [
  { day: 'Mon', date: '23', events: [{ color: '#4A7CFF' }, { color: '#8E6BC9' }] },
  { day: 'Tue', date: '24', events: [{ color: '#4CAF7A' }, { color: '#D4A843' }, { color: '#E87A5D' }] },
  { day: 'Wed', date: '25', events: [{ color: '#4CAF7A' }] },
  { day: 'Thu', date: '26', events: [{ color: '#4A7CFF' }, { color: '#4CAF7A' }] },
  { day: 'Fri', date: '27', events: [{ color: '#8E6BC9' }] },
  { day: 'Sat', date: '28', events: [{ color: '#4A7CFF' }, { color: '#4A7CFF' }] },
  { day: 'Sun', date: '29', events: [{ color: '#4A7CFF' }] },
];

const keyEvents = [
  { title: "Dec 24 — Christmas Eve Dinner @ Grandma's", color: '#4CAF7A' },
  { title: 'Dec 28–30 — Winter Soccer Camp', color: '#4A7CFF' },
  { title: 'Jan 2 — School Resumes', color: '#8E6BC9' },
];

const chorePeople = [
  { name: 'Ethan', completed: 12, total: 14, color: '#4CAF7A' },
  { name: 'Livvy', completed: 11, total: 14, color: '#8E6BC9' },
];

const goalsCheckin = [
  { label: "Ethan's GPA goal", current: 3.78, target: 3.80, unit: 'GPA', progress: 95, color: '#8E6BC9' },
  { label: "Livvy's savings goal", current: 450, target: 600, unit: 'dollars', progress: 75, color: '#D4A843' },
  { label: "Ethan's mile time", current: 6.24, target: 6.0, unit: 'min', progress: 60, color: '#4A7CFF' },
  { label: 'Family travel fund', current: 2400, target: 3000, unit: 'dollars', progress: 80, color: '#4CAF7A' },
];

// ─── Constants ────────────────────────────────────────────────────

const SECTIONS = [
  { id: 0, title: 'Wins of the Week', icon: Star, color: 'text-accent-gold', bg: 'bg-accent-gold-soft' },
  { id: 1, title: 'Money Review', icon: DollarSign, color: 'text-accent-gold', bg: 'bg-accent-gold-soft' },
  { id: 2, title: 'School Review', icon: GraduationCap, color: 'text-accent-purple', bg: 'bg-accent-purple-soft' },
  { id: 3, title: 'Sports Review', icon: Dumbbell, color: 'text-accent-blue', bg: 'bg-accent-blue-soft' },
  { id: 4, title: 'Upcoming Schedule', icon: Calendar, color: 'text-accent-blue', bg: 'bg-accent-blue-soft' },
  { id: 5, title: 'Chores Review', icon: CheckSquare, color: 'text-accent-green', bg: 'bg-accent-green-soft' },
  { id: 6, title: 'Issues to Discuss', icon: MessageCircle, color: 'text-accent-coral', bg: 'bg-accent-coral-soft' },
  { id: 7, title: 'Goals for Next Week', icon: Target, color: 'text-accent-blue', bg: 'bg-accent-blue-soft' },
];

// ─── Confetti ─────────────────────────────────────────────────────

const CONFETTI_COLORS = ['#D4A843', '#4A7CFF', '#4CAF7A', '#E87A5D', '#8E6BC9'];

interface ConfettiPiece {
  x: number;
  y: number;
  scale: number;
  rotate: number;
  color: string;
  shape: 'square' | 'circle' | 'strip';
  delay: number;
}

const CONFETTI_SHAPES: ConfettiPiece['shape'][] = ['square', 'circle', 'strip'];

// Generated in the start/end handlers (not during render) so pieces
// don't re-randomize on every timer re-render.
const makeConfettiPieces = (count = 60): ConfettiPiece[] =>
  Array.from({ length: count }, (_, i) => ({
    x: (Math.random() - 0.5) * (typeof window !== 'undefined' ? window.innerWidth : 1200),
    y: (Math.random() - 0.5) * (typeof window !== 'undefined' ? window.innerHeight : 800),
    scale: Math.random() * 0.9 + 0.4,
    rotate: (Math.random() - 0.5) * 1080,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    shape: CONFETTI_SHAPES[i % CONFETTI_SHAPES.length],
    delay: Math.random() * 0.25,
  }));

const confettiShapeClass = (shape: ConfettiPiece['shape']) => {
  switch (shape) {
    case 'circle': return 'w-2 h-2 rounded-full';
    case 'strip': return 'w-1.5 h-3.5 rounded-sm';
    default: return 'w-2 h-2 rounded-sm';
  }
};

// ─── Main Component ───────────────────────────────────────────────

export default function Meetings() {
  const [phase, setPhase] = useState<MeetingPhase>('ready');
  const [currentSection, setCurrentSection] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [completedSections, setCompletedSections] = useState<Set<number>>(new Set());
  const [issues, setIssues] = useState<IssueItem[]>(initialIssues);
  const [actionItems, setActionItems] = useState<ActionItem[]>(initialActionItems);
  const [notesOpen, setNotesOpen] = useState(false);
  const [meetingNotes, setMeetingNotes] = useState('');
  const [newIssueText, setNewIssueText] = useState('');
  const [newActionText, setNewActionText] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);
  const [confettiPieces, setConfettiPieces] = useState<ConfettiPiece[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Timer
  useEffect(() => {
    if (phase === 'active') {
      timerRef.current = setInterval(() => setElapsed((e) => e + 1), 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [phase]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const celebrate = () => {
    setConfettiPieces(makeConfettiPieces());
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 2500);
  };

  const startMeeting = () => {
    setPhase('active');
    setCurrentSection(0);
    setCompletedSections(new Set());
    celebrate();
  };

  const endMeeting = () => {
    setPhase('complete');
    setCompletedSections(new Set([0, 1, 2, 3, 4, 5, 6, 7]));
    celebrate();
  };

  const markSectionComplete = (sectionId: number) => {
    setCompletedSections((prev) => new Set([...prev, sectionId]));
    if (sectionId < 7) setCurrentSection(sectionId + 1);
  };

  const getSectionStatus = (sectionId: number): SectionStatus => {
    if (phase === 'ready') return 'locked';
    if (phase === 'complete') return 'completed';
    if (completedSections.has(sectionId)) return 'completed';
    if (sectionId === currentSection) return 'current';
    return 'locked';
  };

  const toggleIssue = (id: string) => {
    setIssues((prev) => prev.map((i) => (i.id === id ? { ...i, discussed: !i.discussed } : i)));
  };

  const addIssue = () => {
    if (!newIssueText.trim()) return;
    setIssues((prev) => [...prev, { id: `i-${Date.now()}`, text: newIssueText, raisedBy: 'Mom', discussed: false }]);
    setNewIssueText('');
  };

  const toggleAction = (id: string) => {
    setActionItems((prev) => prev.map((a) => (a.id === id ? { ...a, done: !a.done } : a)));
  };

  const addAction = () => {
    if (!newActionText.trim()) return;
    setActionItems((prev) => [...prev, { id: `a-${Date.now()}`, text: newActionText, assignee: 'Mom', assigneeColor: '#E87A5D', dueDate: 'TBD', done: false }]);
    setNewActionText('');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="h-full max-w-[900px] mx-auto"
    >
      {/* ── Confetti Overlay ── */}
      <AnimatePresence>
        {showConfetti && (
          <motion.div
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2.5 }}
            className="fixed inset-0 z-50 pointer-events-none overflow-hidden"
          >
            {confettiPieces.map((piece, i) => (
              <motion.div
                key={i}
                initial={{
                  x: typeof window !== 'undefined' ? window.innerWidth / 2 : 600,
                  y: typeof window !== 'undefined' ? window.innerHeight / 2 : 400,
                  scale: 0,
                  opacity: 1,
                }}
                animate={{
                  x: piece.x,
                  y: piece.y + 120, // gentle gravity drift as pieces settle
                  scale: piece.scale,
                  opacity: 0,
                  rotate: piece.rotate,
                }}
                transition={{ duration: 2.2, delay: piece.delay, ease: 'easeOut' }}
                className={`absolute ${confettiShapeClass(piece.shape)}`}
                style={{ backgroundColor: piece.color }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        className="text-center mb-8"
      >
        <h1 className="text-[28px] font-semibold text-text-primary tracking-tight">Family Meeting</h1>
        <p className="text-[13px] text-text-secondary mt-1">
          Sunday, December 22, 2025 — Week 51
        </p>

        {/* Start/End Meeting Button */}
        <div className="mt-5">
          {phase === 'ready' && (
            <div className="flex flex-col items-center gap-2">
              <motion.button
                initial={{ scale: 1 }}
                animate={{ scale: [1, 1.03, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                onClick={startMeeting}
                className="inline-flex items-center gap-2 px-6 py-3 bg-accent-green text-white rounded-btn text-[14px] font-semibold hover:opacity-90 transition-opacity shadow-lg"
              >
                <Play className="w-5 h-5 fill-white" aria-hidden="true" />
                Start Meeting
              </motion.button>
              <p className="text-[11px] text-text-muted">
                8 quick sections &middot; about 30 minutes &middot; everyone gets a turn
              </p>
            </div>
          )}
          {phase === 'active' && (
            <button
              onClick={endMeeting}
              className="inline-flex items-center gap-2 px-6 py-3 bg-accent-coral text-white rounded-btn text-[14px] font-semibold hover:opacity-90 transition-opacity shadow-lg"
            >
              <Square className="w-5 h-5 fill-white" />
              End Meeting
            </button>
          )}
          {phase === 'complete' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
              className="inline-flex flex-col items-center gap-1 px-8 py-4 bg-accent-green-soft rounded-card"
            >
              <div className="flex items-center gap-2 text-accent-green text-[15px] font-semibold">
                <CheckCircle className="w-5 h-5" aria-hidden="true" />
                Great meeting, Hartleys!
              </div>
              <p className="text-[12px] text-text-secondary">
                {formatTime(elapsed)} together &middot; {actionItems.length} action item{actionItems.length === 1 ? '' : 's'} for the week &middot; see you next Sunday
              </p>
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* ── Meeting Status Bar ── */}
      <AnimatePresence>
        {phase === 'active' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="mb-8 bg-white border border-border-light rounded-card p-4"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] text-accent-blue font-medium">
                Section {currentSection + 1} of 8: {SECTIONS[currentSection].title}
              </span>
              <span className="text-[13px] font-mono text-text-secondary">
                Elapsed: {formatTime(elapsed)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              {SECTIONS.map((s, i) => {
                const status = getSectionStatus(i);
                return (
                  <div key={s.id} className="flex-1 flex flex-col items-center gap-1">
                    <motion.div
                      animate={status === 'current' ? { scale: [1, 1.15, 1] } : {}}
                      transition={{ duration: 1.5, repeat: Infinity }}
                      className={`w-3 h-3 rounded-full ${
                        status === 'completed' ? 'bg-accent-green' :
                        status === 'current' ? 'bg-accent-blue' :
                        'bg-border-light'
                      }`}
                    />
                    <span className="text-[9px] text-text-muted hidden sm:block">{i + 1}</span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Section 1: Wins of the Week ── */}
      <MeetingSection
        sectionId={0}
        status={getSectionStatus(0)}
        onComplete={() => markSectionComplete(0)}
        phase={phase}
      >
        <div className="flex items-center gap-2 mb-4">
          <Star className="w-5 h-5 text-accent-gold fill-accent-gold" />
          <h2 className="text-[18px] font-semibold text-text-primary">Wins of the Week</h2>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 -mx-1 px-1">
          {winsData.map((win, idx) => {
            const Icon = win.icon;
            return (
              <motion.div
                key={win.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="min-w-[200px] bg-white border border-border-light rounded-card p-4 flex-shrink-0"
              >
                <motion.div
                  initial={{ rotate: -10 }}
                  animate={{ rotate: [0, -10, 10, 0] }}
                  transition={{ duration: 0.5 }}
                  className={`w-10 h-10 ${win.bgColor} rounded-full flex items-center justify-center mb-3`}
                >
                  <Icon className={`w-5 h-5 ${win.iconColor}`} />
                </motion.div>
                <p className="text-[13px] font-medium text-text-primary leading-snug mb-2">{win.title}</p>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] px-2 py-0.5 rounded-tag bg-border-light text-text-secondary">{win.category}</span>
                  <span className="text-[11px] text-text-muted">{win.person}</span>
                </div>
              </motion.div>
            );
          })}
          <button
            type="button"
            className="min-w-[100px] min-h-[120px] border-2 border-dashed border-border-light rounded-card flex flex-col items-center justify-center gap-1 text-text-muted hover:border-accent-gold hover:text-accent-gold transition-colors flex-shrink-0"
          >
            <Plus className="w-5 h-5" aria-hidden="true" />
            <span className="text-[11px] font-medium">Add a Win</span>
          </button>
        </div>
      </MeetingSection>

      {/* ── Section 2: Money Review ── */}
      <MeetingSection
        sectionId={1}
        status={getSectionStatus(1)}
        onComplete={() => markSectionComplete(1)}
        phase={phase}
      >
        <div className="flex items-center gap-2 mb-4">
          <DollarSign className="w-5 h-5 text-accent-gold" />
          <h2 className="text-[18px] font-semibold text-text-primary">Money Review</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
          <div className="text-center">
            <p className="text-[11px] text-text-muted uppercase tracking-wide mb-1">Spent This Week</p>
            <p className="text-[20px] font-semibold text-accent-coral">$312.50</p>
          </div>
          <div className="text-center">
            <p className="text-[11px] text-text-muted uppercase tracking-wide mb-1">Saved</p>
            <p className="text-[20px] font-semibold text-accent-green">$75.00</p>
          </div>
          <div className="text-center">
            <p className="text-[11px] text-text-muted uppercase tracking-wide mb-1">Net Flow</p>
            <p className="text-[20px] font-semibold text-text-primary">-$237.50</p>
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-[12px] font-medium text-text-secondary mb-2">Allowance Status</p>
          {allowanceData.map((a) => (
            <div key={a.name} className="flex items-center justify-between py-2 border-b border-border-light last:border-0">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full flex-shrink-0" style={{ backgroundColor: a.color }} />
                <span className="text-[13px] text-text-primary">{a.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[13px] font-mono font-medium text-accent-gold">${a.amount}</span>
                {a.earned ? (
                  <span className="text-[11px] text-accent-green font-medium flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" /> Earned
                  </span>
                ) : (
                  <span className="text-[11px] text-accent-gold font-medium">Partial</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </MeetingSection>

      {/* ── Section 3: School Review ── */}
      <MeetingSection
        sectionId={2}
        status={getSectionStatus(2)}
        onComplete={() => markSectionComplete(2)}
        phase={phase}
      >
        <div className="flex items-center gap-2 mb-4">
          <GraduationCap className="w-5 h-5 text-accent-purple" />
          <h2 className="text-[18px] font-semibold text-text-primary">School Review</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { name: 'Ethan', gpa: 3.78, status: 'On Track', color: '#4CAF7A', exams: ['History Unit Test - Dec 18', 'Biology Final - Dec 19'] },
            { name: 'Livvy', gpa: 3.65, status: 'On Track', color: '#8E6BC9', exams: ['Algebra Quiz - Dec 19', 'Biology Worksheet - Dec 20'] },
          ].map((student) => (
            <motion.div
              key={student.name}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4 }}
              className="border border-border-light rounded-card p-4"
            >
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 rounded-full" style={{ backgroundColor: student.color }} />
                <span className="text-[14px] font-medium text-text-primary">{student.name}</span>
                <span className="ml-auto text-[11px] text-accent-green font-medium flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" /> {student.status}
                </span>
              </div>
              <div className="mb-3">
                <span className="text-[24px] font-semibold text-text-primary">{student.gpa}</span>
                <span className="text-[11px] text-text-muted ml-1">GPA</span>
              </div>
              <div>
                <p className="text-[11px] text-text-muted mb-1.5">Upcoming</p>
                {student.exams.map((e, i) => (
                  <div key={i} className="text-[12px] text-text-secondary py-0.5">{e}</div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </MeetingSection>

      {/* ── Section 4: Sports Review ── */}
      <MeetingSection
        sectionId={3}
        status={getSectionStatus(3)}
        onComplete={() => markSectionComplete(3)}
        phase={phase}
      >
        <div className="flex items-center gap-2 mb-4">
          <Dumbbell className="w-5 h-5 text-accent-blue" />
          <h2 className="text-[18px] font-semibold text-text-primary">Sports Review</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {sports.map((sport) => (
            <motion.div
              key={sport.id}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4 }}
              className="border border-border-light rounded-card p-4"
            >
              <div className="flex items-center gap-2 mb-3">
                <div className="w-6 h-6 rounded-full" style={{ backgroundColor: sport.color }} />
                <span className="text-[14px] font-medium text-text-primary">{sport.name}</span>
                <span className="text-[11px] text-text-muted ml-1">— {sport.memberId === 'ethan' ? 'Ethan' : 'Livvy'}</span>
              </div>
              <div className="grid grid-cols-3 gap-2 mb-3">
                {sport.stats.map((s) => (
                  <div key={s.label} className="text-center bg-bg-primary rounded-btn p-2">
                    <div className="text-[14px] font-semibold text-text-primary">{s.value}</div>
                    <div className="text-[10px] text-text-muted">{s.label}</div>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-1 text-[11px] text-accent-coral">
                <Flame className="w-3 h-3 fill-accent-coral" />
                <span>{sport.memberId === 'ethan' ? '6' : '4'}-day streak</span>
              </div>
              {sport.upcomingGames.length > 0 && (
                <div className="mt-2 pt-2 border-t border-border-light">
                  <p className="text-[11px] text-text-muted mb-1">Next Game</p>
                  <p className="text-[12px] text-text-secondary">
                    vs {sport.upcomingGames[0].opponent} — {format(parseISO(sport.upcomingGames[0].date), 'MMM d')}
                  </p>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </MeetingSection>

      {/* ── Section 5: Upcoming Schedule ── */}
      <MeetingSection
        sectionId={4}
        status={getSectionStatus(4)}
        onComplete={() => markSectionComplete(4)}
        phase={phase}
      >
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-5 h-5 text-accent-blue" />
          <h2 className="text-[18px] font-semibold text-text-primary">Upcoming Schedule</h2>
        </div>
        <div className="flex gap-2 mb-5 overflow-x-auto pb-2">
          {weekSchedule.map((day, idx) => (
            <motion.div
              key={day.day}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: idx * 0.04 }}
              className="min-w-[72px] bg-white border border-border-light rounded-card p-2 text-center flex-shrink-0"
            >
              <p className="text-[10px] text-text-muted uppercase">{day.day}</p>
              <p className="text-[14px] font-semibold text-text-primary mt-0.5">{day.date}</p>
              <div className="flex justify-center gap-0.5 mt-1.5">
                {day.events.slice(0, 3).map((e, i) => (
                  <div key={i} className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: e.color }} />
                ))}
                {day.events.length > 3 && <span className="text-[8px] text-text-muted">+</span>}
              </div>
            </motion.div>
          ))}
        </div>
        <div className="space-y-2">
          {keyEvents.map((evt, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 + idx * 0.1 }}
              className="flex items-center gap-2.5 py-2"
            >
              <ArrowRight className="w-3.5 h-3.5 text-text-muted flex-shrink-0" />
              <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: evt.color }} />
              <span className="text-[13px] text-text-secondary">{evt.title}</span>
            </motion.div>
          ))}
        </div>
      </MeetingSection>

      {/* ── Section 6: Chores Review ── */}
      <MeetingSection
        sectionId={5}
        status={getSectionStatus(5)}
        onComplete={() => markSectionComplete(5)}
        phase={phase}
      >
        <div className="flex items-center gap-2 mb-4">
          <CheckSquare className="w-5 h-5 text-accent-green" />
          <h2 className="text-[18px] font-semibold text-text-primary">Chores &amp; Responsibilities</h2>
        </div>
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[13px] text-text-primary">23 of 28 chores completed this week</span>
            <span className="text-[13px] font-medium text-accent-green">82%</span>
          </div>
          <div className="w-full h-3 bg-accent-green-soft rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: '82%' }}
              transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
              className="h-full bg-accent-green rounded-full"
            />
          </div>
        </div>
        <div className="space-y-3">
          {chorePeople.map((person) => (
            <div key={person.name} className="flex items-center gap-3">
              <div className="w-6 h-6 rounded-full flex-shrink-0" style={{ backgroundColor: person.color }} />
              <span className="text-[13px] text-text-primary w-16">{person.name}</span>
              <span className="text-[11px] text-text-secondary w-24">{person.completed}/{person.total} done</span>
              <div className="flex-1 h-2 bg-border-light rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(person.completed / person.total) * 100}%` }}
                  transition={{ duration: 0.8 }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: person.color }}
                />
              </div>
            </div>
          ))}
        </div>
      </MeetingSection>

      {/* ── Section 7: Issues to Discuss ── */}
      <MeetingSection
        sectionId={6}
        status={getSectionStatus(6)}
        onComplete={() => markSectionComplete(6)}
        phase={phase}
      >
        <div className="flex items-center gap-2 mb-4">
          <MessageCircle className="w-5 h-5 text-accent-coral" />
          <h2 className="text-[18px] font-semibold text-text-primary">Issues to Discuss</h2>
        </div>
        <div className="space-y-2 mb-4">
          <AnimatePresence>
            {issues.map((issue) => (
              <motion.div
                key={issue.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`flex items-center gap-2 p-3 border border-border-light rounded-btn transition-all ${
                  issue.discussed ? 'opacity-50' : ''
                }`}
              >
                <GripVertical className="w-3.5 h-3.5 text-text-muted flex-shrink-0 cursor-grab" />
                <button
                  type="button"
                  onClick={() => toggleIssue(issue.id)}
                  aria-pressed={issue.discussed}
                  aria-label={`Mark "${issue.text}" as discussed`}
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                    issue.discussed
                      ? 'bg-accent-green border-accent-green'
                      : 'border-border-light hover:border-accent-green'
                  }`}
                >
                  {issue.discussed && (
                    <CheckCircle className="w-3 h-3 text-white" />
                  )}
                </button>
                <span className={`flex-1 text-[13px] ${issue.discussed ? 'line-through text-text-muted' : 'text-text-primary'}`}>
                  {issue.text}
                </span>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{
                      backgroundColor: familyMembers.find((m) => m.firstName === issue.raisedBy)?.color || '#9E9E9E',
                    }}
                  />
                  <span className="text-[11px] text-text-muted">{issue.raisedBy}</span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newIssueText}
            onChange={(e) => setNewIssueText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addIssue()}
            placeholder="Add a topic..."
            aria-label="Add a topic to discuss"
            className="flex-1 h-10 px-3 border border-border-light rounded-btn text-[13px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-coral focus:ring-2 focus:ring-accent-coral/20 transition-all"
          />
          <button
            type="button"
            onClick={addIssue}
            aria-label="Add topic"
            className="p-2.5 bg-accent-coral text-white rounded-btn hover:opacity-90 transition-opacity"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </MeetingSection>

      {/* ── Section 8: Goals for Next Week ── */}
      <MeetingSection
        sectionId={7}
        status={getSectionStatus(7)}
        onComplete={() => markSectionComplete(7)}
        phase={phase}
      >
        <div className="flex items-center gap-2 mb-4">
          <Target className="w-5 h-5 text-accent-blue" />
          <h2 className="text-[18px] font-semibold text-text-primary">Goals for Next Week</h2>
        </div>
        <div className="space-y-4 mb-5">
          {goalsCheckin.map((goal, idx) => (
            <motion.div
              key={goal.label}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: idx * 0.1 }}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[13px] text-text-primary">{goal.label}</span>
                <span className="text-[11px] text-text-secondary">
                  {goal.current} / {goal.target} {goal.unit}
                </span>
              </div>
              <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: `${goal.color}20` }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${goal.progress}%` }}
                  transition={{ duration: 0.8, delay: 0.3 + idx * 0.1 }}
                  className="h-full rounded-full"
                  style={{ backgroundColor: goal.color }}
                />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Action Items */}
        <div className="border-t border-border-light pt-4">
          <h3 className="text-[14px] font-semibold text-text-primary mb-3 flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4 text-accent-green" />
            Action Items
          </h3>
          <div className="space-y-2 mb-4">
            <AnimatePresence>
              {actionItems.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`flex items-center gap-2.5 py-2 transition-all ${item.done ? 'opacity-50' : ''}`}
                >
                  <button
                    type="button"
                    onClick={() => toggleAction(item.id)}
                    aria-pressed={item.done}
                    aria-label={`Mark "${item.text}" as done`}
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                      item.done
                        ? 'bg-accent-green border-accent-green'
                        : 'border-border-light hover:border-accent-green'
                    }`}
                  >
                    {item.done && <CheckCircle className="w-3 h-3 text-white" />}
                  </button>
                  <span className={`flex-1 text-[13px] ${item.done ? 'line-through text-text-muted' : 'text-text-primary'}`}>
                    {item.text}
                  </span>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <div className="w-4 h-4 rounded-full" style={{ backgroundColor: item.assigneeColor }} />
                    <span className="text-[11px] text-text-muted">{item.assignee}</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 border border-border-light rounded-tag text-text-muted">
                    {item.dueDate}
                  </span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newActionText}
              onChange={(e) => setNewActionText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addAction()}
              placeholder="Add an action item..."
              aria-label="Add an action item"
              className="flex-1 h-10 px-3 border border-border-light rounded-btn text-[13px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20 transition-all"
            />
            <button
              type="button"
              onClick={addAction}
              aria-label="Add action item"
              className="p-2.5 bg-accent-blue text-white rounded-btn hover:opacity-90 transition-opacity"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </MeetingSection>

      {/* ── Meeting Notes (Collapsible) ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="bg-white border border-border-light rounded-card overflow-hidden"
      >
        <button
          onClick={() => setNotesOpen(!notesOpen)}
          className="w-full flex items-center justify-between p-5 hover:bg-surface-overlay transition-colors"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-accent-purple" />
            <h2 className="text-[18px] font-semibold text-text-primary">Meeting Notes</h2>
          </div>
          {notesOpen ? <ChevronUp className="w-5 h-5 text-text-secondary" /> : <ChevronDown className="w-5 h-5 text-text-secondary" />}
        </button>
        <AnimatePresence>
          {notesOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="px-5 pb-5">
                <textarea
                  value={meetingNotes}
                  onChange={(e) => setMeetingNotes(e.target.value)}
                  placeholder="Take notes during the meeting..."
                  rows={6}
                  className="w-full px-4 py-3 border border-border-light rounded-card text-[13px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-purple focus:ring-2 focus:ring-accent-purple/20 transition-all resize-none leading-relaxed"
                />
                <p className="text-[11px] text-text-muted mt-2">Auto-saving...</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

// ─── Meeting Section Wrapper ──────────────────────────────────────

function MeetingSection({
  sectionId,
  status,
  onComplete,
  phase,
  children,
}: {
  sectionId: number;
  status: SectionStatus;
  onComplete: () => void;
  phase: MeetingPhase;
  children: React.ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  const section = SECTIONS[sectionId];
  const SIcon = section.icon;

  // Gently open the section when the meeting reaches it, so the family
  // never has to hunt for where they are in the agenda.
  useEffect(() => {
    if (phase === 'active' && status === 'current') setExpanded(true);
  }, [phase, status]);

  const isAccessible = phase === 'complete' || status !== 'locked';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: sectionId * 0.08, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
      className={`bg-white border rounded-card overflow-hidden mb-4 transition-all duration-200 ${
        status === 'current'
          ? 'border-accent-blue shadow-card-hover'
          : 'border-border-light shadow-card'
      } ${!isAccessible ? 'opacity-60' : ''}`}
    >
      {/* Section Header — expand toggle and Done are separate buttons (no nesting) */}
      <div className="w-full flex items-center justify-between gap-2 p-5">
        <button
          type="button"
          onClick={() => isAccessible && setExpanded(!expanded)}
          disabled={!isAccessible}
          aria-expanded={expanded}
          aria-label={`${section.title}${isAccessible ? '' : ' (locked until the meeting reaches it)'}`}
          className={`flex-1 min-w-0 flex items-center gap-3 -m-2 p-2 rounded-btn text-left transition-colors ${
            isAccessible ? 'hover:bg-surface-overlay cursor-pointer' : 'cursor-not-allowed'
          }`}
        >
          <div className={`w-8 h-8 ${section.bg} rounded-full flex items-center justify-center flex-shrink-0`}>
            <SIcon className={`w-4 h-4 ${section.color}`} aria-hidden="true" />
          </div>
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[11px] text-text-muted font-mono" aria-hidden="true">{sectionId + 1}</span>
            <h3 className="text-[15px] font-semibold text-text-primary truncate">{section.title}</h3>
          </div>
          {status === 'completed' && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 15 }}
              className="flex-shrink-0"
            >
              <CheckCircle className="w-5 h-5 text-accent-green" aria-label="Completed" />
            </motion.div>
          )}
          {status === 'current' && phase === 'active' && (
            <span className="px-2 py-0.5 rounded-tag bg-accent-blue-soft text-accent-blue text-[10px] font-medium flex-shrink-0">
              Current
            </span>
          )}
        </button>
        <div className="flex items-center gap-2 flex-shrink-0">
          {status === 'current' && phase === 'active' && (
            <button
              type="button"
              onClick={onComplete}
              aria-label={`Mark ${section.title} done and move on`}
              className="px-3 py-1.5 bg-accent-green text-white rounded-tag text-[11px] font-medium hover:opacity-90 transition-opacity flex items-center gap-1"
            >
              <CheckCircle className="w-3 h-3" aria-hidden="true" />
              Done
            </button>
          )}
          {expanded ? (
            <ChevronUp className="w-4 h-4 text-text-secondary" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4 text-text-secondary" aria-hidden="true" />
          )}
        </div>
      </div>

      {/* Section Content */}
      <AnimatePresence>
        {expanded && isAccessible && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="px-5 pb-5 border-t border-border-light pt-4">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
