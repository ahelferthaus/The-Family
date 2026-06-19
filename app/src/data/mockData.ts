// ─── Family Members ───────────────────────────────────────────────

export interface FamilyMember {
  id: string;
  name: string;
  firstName: string;
  role: 'parent' | 'child';
  age?: number;
  avatar: string;
  color: string;
}

export const familyMembers: FamilyMember[] = [
  { id: 'mom', name: 'Sarah Hartley', firstName: 'Mom', role: 'parent', age: 47, avatar: '/family-avatar.jpg', color: '#E87A5D' },
  { id: 'dad', name: 'Mike Hartley', firstName: 'Dad', role: 'parent', age: 48, avatar: '/family-avatar.jpg', color: '#4A7CFF' },
  { id: 'ethan', name: 'Ethan Hartley', firstName: 'Ethan', role: 'child', age: 16, avatar: '/ethan-avatar.jpg', color: '#4CAF7A' },
  { id: 'livvy', name: 'Livvy Hartley', firstName: 'Livvy', role: 'child', age: 14, avatar: '/livvy-avatar.jpg', color: '#8E6BC9' },
];

// ─── Money & Allowance ────────────────────────────────────────────

export interface Balance {
  memberId: string;
  name: string;
  avatar: string;
  balance: number;
  spend: number;
  save: number;
  give: number;
  isActive?: boolean;
}

export const balances: Balance[] = [
  { memberId: 'dad', name: 'Dad', avatar: '/family-avatar.jpg', balance: 1250.0, spend: 65, save: 80, give: 40 },
  { memberId: 'mom', name: 'Mom', avatar: '/family-avatar.jpg', balance: 980.5, spend: 70, save: 85, give: 50 },
  { memberId: 'ethan', name: 'Ethan', avatar: '/ethan-avatar.jpg', balance: 842.82, spend: 75, save: 85, give: 60, isActive: true },
  { memberId: 'livvy', name: 'Livvy', avatar: '/livvy-avatar.jpg', balance: 772.0, spend: 80, save: 90, give: 55 },
];

export const totalFamilySavings = balances.reduce((sum, b) => sum + b.balance, 0);

export interface Transaction {
  id: string;
  memberId: string;
  name: string;
  avatar: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  description: string;
  date: string;
}

export const recentTransactions: Transaction[] = [
  { id: 't1', memberId: 'ethan', name: 'Ethan', avatar: '/ethan-avatar.jpg', amount: 75.0, type: 'income', category: 'Allowance', description: 'Weekly allowance', date: '2025-12-15' },
  { id: 't2', memberId: 'livvy', name: 'Livvy', avatar: '/livvy-avatar.jpg', amount: 60.0, type: 'income', category: 'Allowance', description: 'Weekly allowance', date: '2025-12-15' },
  { id: 't3', memberId: 'ethan', name: 'Ethan', avatar: '/ethan-avatar.jpg', amount: -34.99, type: 'expense', category: 'Entertainment', description: 'Video game purchase', date: '2025-12-14' },
  { id: 't4', memberId: 'mom', name: 'Mom', avatar: '/family-avatar.jpg', amount: -120.0, type: 'expense', category: 'Groceries', description: 'Weekly groceries', date: '2025-12-14' },
  { id: 't5', memberId: 'dad', name: 'Dad', avatar: '/family-avatar.jpg', amount: 200.0, type: 'income', category: 'Bonus', description: 'Side project payment', date: '2025-12-13' },
  { id: 't6', memberId: 'livvy', name: 'Livvy', avatar: '/livvy-avatar.jpg', amount: -22.5, type: 'expense', category: 'Sports', description: 'New volleyball socks', date: '2025-12-12' },
  { id: 't7', memberId: 'ethan', name: 'Ethan', avatar: '/ethan-avatar.jpg', amount: -15.0, type: 'expense', category: 'Food', description: 'Lunch with team', date: '2025-12-12' },
  { id: 't8', memberId: 'ethan', name: 'Ethan', avatar: '/ethan-avatar.jpg', amount: -50.0, type: 'expense', category: 'Give', description: 'Charity donation', date: '2025-12-10' },
];

export interface SavingsGoal {
  id: string;
  title: string;
  target: number;
  current: number;
  memberId: string;
  deadline: string;
  image?: string;
}

export const savingsGoals: SavingsGoal[] = [
  { id: 'sg1', title: 'Aspen Ski Trip', target: 3000, current: 2100, memberId: 'family', deadline: '2026-02-15', image: '/savings-goal-travel.jpg' },
  { id: 'sg2', title: 'New Laptop', target: 1200, current: 600, memberId: 'ethan', deadline: '2026-01-30' },
  { id: 'sg3', title: 'Volleyball Camp', target: 450, current: 150, memberId: 'livvy', deadline: '2026-03-01' },
  { id: 'sg4', title: 'Summer Europe', target: 8000, current: 3200, memberId: 'family', deadline: '2026-06-15' },
];

// ─── Goals ────────────────────────────────────────────────────────

export interface Goal {
  id: string;
  title: string;
  category: 'academic' | 'fitness' | 'savings' | 'personal' | 'sports';
  current: number;
  target: number;
  unit: string;
  memberId: string;
  dueDate: string;
  status: 'on-track' | 'at-risk' | 'completed';
}

export const goals: Goal[] = [
  { id: 'g1', title: 'Academic GPA', category: 'academic', current: 3.8, target: 4.0, unit: 'GPA', memberId: 'ethan', dueDate: '2026-05-30', status: 'on-track' },
  { id: 'g2', title: 'Fitness Goal', category: 'fitness', current: 4, target: 5, unit: 'workouts/week', memberId: 'ethan', dueDate: '2025-12-31', status: 'on-track' },
  { id: 'g3', title: 'Savings Target', category: 'savings', current: 450, target: 600, unit: 'dollars', memberId: 'ethan', dueDate: '2026-01-15', status: 'on-track' },
  { id: 'g4', title: 'Volleyball Skills', category: 'sports', current: 12, target: 20, unit: 'practices', memberId: 'livvy', dueDate: '2026-01-15', status: 'on-track' },
  { id: 'g5', title: 'Reading List', category: 'personal', current: 8, target: 12, unit: 'books', memberId: 'livvy', dueDate: '2026-06-01', status: 'on-track' },
  { id: 'g6', title: 'College Essays', category: 'academic', current: 2, target: 6, unit: 'essays', memberId: 'ethan', dueDate: '2026-01-01', status: 'at-risk' },
  { id: 'g7', title: 'Soccer Training', category: 'sports', current: 3, target: 4, unit: 'sessions/week', memberId: 'ethan', dueDate: '2025-12-31', status: 'on-track' },
];

// ─── School ───────────────────────────────────────────────────────

export interface Class {
  id: string;
  name: string;
  teacher: string;
  grade: string;
  gpa: number;
  assignmentsDue: number;
  memberId: string;
  color: string;
}

export const classes: Class[] = [
  { id: 'c1', name: 'AP Biology', teacher: 'Dr. Chen', grade: 'A-', gpa: 3.7, assignmentsDue: 2, memberId: 'ethan', color: '#4CAF7A' },
  { id: 'c2', name: 'AP Calculus BC', teacher: 'Mr. Rodriguez', grade: 'B+', gpa: 3.3, assignmentsDue: 3, memberId: 'ethan', color: '#4A7CFF' },
  { id: 'c3', name: 'English Literature', teacher: 'Ms. Patel', grade: 'A', gpa: 4.0, assignmentsDue: 1, memberId: 'ethan', color: '#8E6BC9' },
  { id: 'c4', name: 'US History', teacher: 'Mr. Johnson', grade: 'A-', gpa: 3.7, assignmentsDue: 2, memberId: 'ethan', color: '#D4A843' },
  { id: 'c5', name: 'Spanish III', teacher: 'Señora Garcia', grade: 'B+', gpa: 3.3, assignmentsDue: 1, memberId: 'ethan', color: '#E87A5D' },
  { id: 'c6', name: 'Algebra II', teacher: 'Ms. Wong', grade: 'A', gpa: 4.0, assignmentsDue: 1, memberId: 'livvy', color: '#4A7CFF' },
  { id: 'c7', name: 'Biology', teacher: 'Dr. Chen', grade: 'A-', gpa: 3.7, assignmentsDue: 2, memberId: 'livvy', color: '#4CAF7A' },
  { id: 'c8', name: 'English 9', teacher: 'Ms. Davis', grade: 'A', gpa: 4.0, assignmentsDue: 0, memberId: 'livvy', color: '#8E6BC9' },
];

export interface Assignment {
  id: string;
  title: string;
  className: string;
  dueDate: string;
  status: 'pending' | 'submitted' | 'graded' | 'overdue';
  memberId: string;
  priority: 'high' | 'medium' | 'low';
}

export const assignments: Assignment[] = [
  { id: 'a1', title: 'Calculus Problem Set Ch. 7', className: 'AP Calculus BC', dueDate: '2025-12-19', status: 'pending', memberId: 'ethan', priority: 'high' },
  { id: 'a2', title: 'Biology Lab Report', className: 'AP Biology', dueDate: '2025-12-20', status: 'pending', memberId: 'ethan', priority: 'high' },
  { id: 'a3', title: 'Essay Outline: Macbeth', className: 'English Literature', dueDate: '2025-12-18', status: 'pending', memberId: 'ethan', priority: 'medium' },
  { id: 'a4', title: 'History Research Draft', className: 'US History', dueDate: '2025-12-22', status: 'pending', memberId: 'ethan', priority: 'medium' },
  { id: 'a5', title: 'Spanish Dialogue', className: 'Spanish III', dueDate: '2025-12-18', status: 'pending', memberId: 'ethan', priority: 'low' },
  { id: 'a6', title: 'Algebra Quiz Prep', className: 'Algebra II', dueDate: '2025-12-19', status: 'pending', memberId: 'livvy', priority: 'medium' },
  { id: 'a7', title: 'Biology Worksheet', className: 'Biology', dueDate: '2025-12-20', status: 'pending', memberId: 'livvy', priority: 'medium' },
];

// ─── Sports ───────────────────────────────────────────────────────

export interface Sport {
  id: string;
  name: string;
  position: string;
  memberId: string;
  team: string;
  stats: { label: string; value: string }[];
  upcomingGames: { opponent: string; date: string; location: string }[];
  color: string;
}

export const sports: Sport[] = [
  {
    id: 's1',
    name: 'Soccer',
    position: 'Midfielder',
    memberId: 'ethan',
    team: 'Varsity',
    stats: [
      { label: 'Goals', value: '8' },
      { label: 'Assists', value: '12' },
      { label: 'Games', value: '14' },
    ],
    upcomingGames: [
      { opponent: 'Westfield HS', date: '2025-12-21', location: 'Home' },
      { opponent: 'Oak Ridge', date: '2026-01-08', location: 'Away' },
    ],
    color: '#4A7CFF',
  },
  {
    id: 's2',
    name: 'Volleyball',
    position: 'Outside Hitter',
    memberId: 'livvy',
    team: 'JV',
    stats: [
      { label: 'Kills', value: '45' },
      { label: 'Aces', value: '18' },
      { label: 'Games', value: '10' },
    ],
    upcomingGames: [
      { opponent: 'Springfield Academy', date: '2025-12-21', location: 'Away' },
      { opponent: 'Riverside Prep', date: '2026-01-06', location: 'Home' },
    ],
    color: '#8E6BC9',
  },
];

// ─── Chores ───────────────────────────────────────────────────────

export interface Chore {
  id: string;
  title: string;
  assigneeId: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  status: 'pending' | 'completed' | 'verified';
  dueDate: string;
  points: number;
  category: string;
}

export const chores: Chore[] = [
  { id: 'ch1', title: 'Take out trash', assigneeId: 'ethan', frequency: 'weekly', status: 'completed', dueDate: '2025-12-17', points: 10, category: 'Cleanup' },
  { id: 'ch2', title: 'Vacuum living room', assigneeId: 'livvy', frequency: 'weekly', status: 'pending', dueDate: '2025-12-20', points: 15, category: 'Cleanup' },
  { id: 'ch3', title: 'Load dishwasher', assigneeId: 'ethan', frequency: 'daily', status: 'completed', dueDate: '2025-12-17', points: 5, category: 'Kitchen' },
  { id: 'ch4', title: 'Fold laundry', assigneeId: 'livvy', frequency: 'weekly', status: 'pending', dueDate: '2025-12-19', points: 10, category: 'Laundry' },
  { id: 'ch5', title: 'Mow lawn', assigneeId: 'ethan', frequency: 'weekly', status: 'pending', dueDate: '2025-12-21', points: 20, category: 'Yard' },
  { id: 'ch6', title: 'Clean bathroom', assigneeId: 'livvy', frequency: 'weekly', status: 'pending', dueDate: '2025-12-20', points: 15, category: 'Cleanup' },
  { id: 'ch7', title: 'Walk Max', assigneeId: 'ethan', frequency: 'daily', status: 'completed', dueDate: '2025-12-17', points: 5, category: 'Pets' },
  { id: 'ch8', title: 'Set dinner table', assigneeId: 'livvy', frequency: 'daily', status: 'completed', dueDate: '2025-12-17', points: 5, category: 'Kitchen' },
];

export const getChoresCompletedToday = () => chores.filter(c => c.status === 'completed' || c.status === 'verified').length;
export const getChoresTotal = () => chores.length;

// ─── Calendar ─────────────────────────────────────────────────────

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  endTime?: string;
  category: 'sports' | 'school' | 'family' | 'money' | 'chore' | 'college' | 'meeting';
  attendees?: string[];
  location?: string;
}

export const calendarEvents: CalendarEvent[] = [
  { id: 'e1', title: 'Soccer Practice', date: '2025-12-18', time: '4:00 PM', endTime: '5:30 PM', category: 'sports', attendees: ['ethan'], location: 'School Field' },
  { id: 'e2', title: 'Math Exam Review', date: '2025-12-18', time: '6:00 PM', endTime: '7:30 PM', category: 'school', attendees: ['ethan'], location: 'Library' },
  { id: 'e3', title: "Livvy's Allowance", date: '2025-12-20', time: '9:00 AM', category: 'money', attendees: ['livvy'] },
  { id: 'e4', title: 'Family Meeting', date: '2025-12-21', time: '10:00 AM', endTime: '11:00 AM', category: 'meeting', attendees: ['mom', 'dad', 'ethan', 'livvy'] },
  { id: 'e5', title: 'Volleyball Tournament', date: '2025-12-21', time: '8:00 AM', endTime: '2:00 PM', category: 'sports', attendees: ['livvy'], location: 'Springfield Academy' },
  { id: 'e6', title: 'Soccer Game vs Westfield', date: '2025-12-21', time: '2:00 PM', endTime: '4:00 PM', category: 'sports', attendees: ['ethan'], location: 'Home Field' },
  { id: 'e7', title: 'Winter Break Starts', date: '2025-12-22', time: '3:00 PM', category: 'school', attendees: ['ethan', 'livvy'] },
  { id: 'e8', title: 'Aspen Trip', date: '2025-12-26', time: '6:00 AM', category: 'family', attendees: ['mom', 'dad', 'ethan', 'livvy'], location: 'Aspen, CO' },
];

// ─── College ──────────────────────────────────────────────────────

export interface CollegeSchool {
  id: string;
  name: string;
  location: string;
  reach: 'safety' | 'target' | 'reach';
  probability: number;
  deadline: string;
  status: 'researching' | 'applying' | 'applied' | 'decision';
  notes: string;
  memberId: string;
}

export const collegeSchools: CollegeSchool[] = [
  { id: 'col1', name: 'UCLA', location: 'Los Angeles, CA', reach: 'target', probability: 65, deadline: '2026-11-30', status: 'applying', notes: 'Great engineering program', memberId: 'ethan' },
  { id: 'col2', name: 'UC Berkeley', location: 'Berkeley, CA', reach: 'reach', probability: 45, deadline: '2026-11-30', status: 'applying', notes: 'Top ranked CS program', memberId: 'ethan' },
  { id: 'col3', name: 'UC San Diego', location: 'La Jolla, CA', reach: 'safety', probability: 80, deadline: '2026-11-30', status: 'researching', notes: 'Strong biology and engineering', memberId: 'ethan' },
  { id: 'col4', name: 'Stanford', location: 'Stanford, CA', reach: 'reach', probability: 25, deadline: '2026-01-02', status: 'researching', notes: 'Dream school — need essays', memberId: 'ethan' },
  { id: 'col5', name: 'Cal Poly SLO', location: 'San Luis Obispo, CA', reach: 'target', probability: 70, deadline: '2026-11-30', status: 'applying', notes: 'Learn by doing philosophy', memberId: 'ethan' },
];

// ─── Purchase Requests ────────────────────────────────────────────

export interface PurchaseRequest {
  id: string;
  title: string;
  amount: number;
  requesterId: string;
  requesterName: string;
  requesterAvatar: string;
  status: 'pending' | 'approved' | 'denied';
  date: string;
  description: string;
  category: string;
}

export const purchaseRequests: PurchaseRequest[] = [
  { id: 'pr1', title: 'New Soccer Cleats', amount: 85.0, requesterId: 'ethan', requesterName: 'Ethan', requesterAvatar: '/ethan-avatar.jpg', status: 'pending', date: '2025-12-16', description: 'Nike Mercurial for upcoming season', category: 'Sports' },
  { id: 'pr2', title: 'Volleyball Shoes', amount: 75.0, requesterId: 'livvy', requesterName: 'Livvy', requesterAvatar: '/livvy-avatar.jpg', status: 'approved', date: '2025-12-14', description: 'ASICS Gel-Rocket for better court grip', category: 'Sports' },
  { id: 'pr3', title: 'Scientific Calculator', amount: 50.0, requesterId: 'ethan', requesterName: 'Ethan', requesterAvatar: '/ethan-avatar.jpg', status: 'pending', date: '2025-12-15', description: 'TI-84 Plus CE for Calculus class', category: 'School' },
  { id: 'pr4', title: 'Art Supplies Set', amount: 32.0, requesterId: 'livvy', requesterName: 'Livvy', requesterAvatar: '/livvy-avatar.jpg', status: 'pending', date: '2025-12-16', description: 'Watercolor set for art elective', category: 'School' },
];

// ─── Meeting Notes ────────────────────────────────────────────────

export interface MeetingNote {
  id: string;
  date: string;
  title: string;
  attendees: string[];
  wins: string[];
  actionItems: { text: string; assignee: string; done: boolean }[];
  topics: string[];
}

export const meetingNotes: MeetingNote[] = [
  {
    id: 'm1',
    date: '2025-12-14',
    title: 'Weekly Family Meeting',
    attendees: ['Mom', 'Dad', 'Ethan', 'Livvy'],
    wins: ['Ethan got an A on his Biology exam', 'Livvy finished her volleyball tournament', 'Mom closed a big work deal'],
    actionItems: [
      { text: 'Finalize Aspen trip bookings', assignee: 'Mom', done: false },
      { text: 'Review college essay draft', assignee: 'Dad', done: false },
      { text: 'Complete chore chart for break', assignee: 'Ethan', done: true },
    ],
    topics: ['Winter break schedule', 'Holiday gift planning', 'New year goals'],
  },
  {
    id: 'm2',
    date: '2025-12-07',
    title: 'Weekly Family Meeting',
    attendees: ['Mom', 'Dad', 'Ethan', 'Livvy'],
    wins: ['Livvy aced her Algebra test', 'Ethan scored 2 goals in soccer', 'Dad finished the patio project'],
    actionItems: [
      { text: 'Sign up for winter camps', assignee: 'Mom', done: true },
      { text: 'Clean out garage', assignee: 'Dad', done: false },
      { text: 'Start college essay draft', assignee: 'Ethan', done: true },
    ],
    topics: ['Allowance reviews', 'Sports schedules', 'Family movie night'],
  },
];

// ─── Achievements ─────────────────────────────────────────────────

export interface Achievement {
  id: string;
  title: string;
  description: string;
  memberId: string;
  memberName: string;
  memberAvatar: string;
  icon: string;
  color: string;
  earnedAt: string;
  category: string;
}

export const achievements: Achievement[] = [
  { id: 'ach1', title: 'Goal Crusher', description: 'Completed 5 goals on time', memberId: 'ethan', memberName: 'Ethan', memberAvatar: '/ethan-avatar.jpg', icon: 'Target', color: '#4CAF7A', earnedAt: '2025-12-10', category: 'Goals' },
  { id: 'ach2', title: 'Streak Keeper', description: '30-day chore completion streak', memberId: 'livvy', memberName: 'Livvy', memberAvatar: '/livvy-avatar.jpg', icon: 'Flame', color: '#E87A5D', earnedAt: '2025-12-08', category: 'Chores' },
  { id: 'ach3', title: 'Honor Roll', description: 'GPA above 3.5 for the semester', memberId: 'ethan', memberName: 'Ethan', memberAvatar: '/ethan-avatar.jpg', icon: 'GraduationCap', color: '#8E6BC9', earnedAt: '2025-12-05', category: 'School' },
  { id: 'ach4', title: 'Super Saver', description: 'Saved 50% of allowance for 3 months', memberId: 'ethan', memberName: 'Ethan', memberAvatar: '/ethan-avatar.jpg', icon: 'Wallet', color: '#D4A843', earnedAt: '2025-12-01', category: 'Money' },
  { id: 'ach5', title: 'Team Player', description: 'Perfect attendance at practice', memberId: 'livvy', memberName: 'Livvy', memberAvatar: '/livvy-avatar.jpg', icon: 'Users', color: '#4A7CFF', earnedAt: '2025-11-28', category: 'Sports' },
];

// ─── Activity Feed ────────────────────────────────────────────────

export interface ActivityItem {
  id: string;
  memberId: string;
  memberName: string;
  memberAvatar: string;
  action: string;
  category: 'academic' | 'fitness' | 'sports' | 'money' | 'chores' | 'family' | 'goals' | 'college';
  timestamp: string;
  color: string;
}

export const activityFeed: ActivityItem[] = [
  { id: 'act1', memberId: 'ethan', memberName: 'Ethan', memberAvatar: '/ethan-avatar.jpg', action: "completed 'Study for Biology'", category: 'academic', timestamp: '2h ago', color: '#4CAF7A' },
  { id: 'act2', memberId: 'mom', memberName: 'Mom', memberAvatar: '/family-avatar.jpg', action: 'approved a $50 purchase request', category: 'money', timestamp: '5h ago', color: '#D4A843' },
  { id: 'act3', memberId: 'livvy', memberName: 'Livvy', memberAvatar: '/livvy-avatar.jpg', action: 'added a new fitness goal', category: 'goals', timestamp: '1d ago', color: '#8E6BC9' },
  { id: 'act4', memberId: 'dad', memberName: 'Dad', memberAvatar: '/family-avatar.jpg', action: 'updated College Planning list', category: 'college', timestamp: '1d ago', color: '#4A7CFF' },
  { id: 'act5', memberId: 'ethan', memberName: 'Ethan', memberAvatar: '/ethan-avatar.jpg', action: "'s allowance is due tomorrow", category: 'money', timestamp: '2d ago', color: '#E87A5D' },
  { id: 'act6', memberId: 'livvy', memberName: 'Livvy', memberAvatar: '/livvy-avatar.jpg', action: 'completed all weekly chores', category: 'chores', timestamp: '2d ago', color: '#4CAF7A' },
  { id: 'act7', memberId: 'ethan', memberName: 'Ethan', memberAvatar: '/ethan-avatar.jpg', action: 'scored 2 goals in soccer game', category: 'sports', timestamp: '3d ago', color: '#4A7CFF' },
  { id: 'act8', memberId: 'mom', memberName: 'Mom', memberAvatar: '/family-avatar.jpg', action: 'scheduled family meeting for Dec 21', category: 'family', timestamp: '3d ago', color: '#E87A5D' },
];

// ─── Priority Cards ───────────────────────────────────────────────

export interface PriorityItem {
  id: string;
  title: string;
  description: string;
  status: 'urgent' | 'upcoming' | 'completed';
  badge: string;
  assigneeId: string;
  assigneeName: string;
  assigneeAvatar: string;
}

export const priorities: PriorityItem[] = [
  {
    id: 'p1',
    title: 'Finalize Winter Break Travel',
    description: 'Confirm flights and hotel for Aspen trip — 3 pending approvals',
    status: 'urgent',
    badge: 'Due Today',
    assigneeId: 'mom',
    assigneeName: 'Mom',
    assigneeAvatar: '/family-avatar.jpg',
  },
  {
    id: 'p2',
    title: 'Review College Essay Draft',
    description: "Ethan's UC application essay — needs feedback by Friday",
    status: 'upcoming',
    badge: 'Upcoming',
    assigneeId: 'dad',
    assigneeName: 'Dad',
    assigneeAvatar: '/family-avatar.jpg',
  },
  {
    id: 'p3',
    title: 'Volleyball Tournament Prep',
    description: 'Pack gear bag + confirm carpool for Saturday morning',
    status: 'upcoming',
    badge: 'Upcoming',
    assigneeId: 'livvy',
    assigneeName: 'Livvy',
    assigneeAvatar: '/livvy-avatar.jpg',
  },
];

// ─── Category Colors Map ──────────────────────────────────────────

export const categoryColors: Record<string, { bg: string; text: string; soft: string }> = {
  sports: { bg: '#4A7CFF', text: '#FFFFFF', soft: '#EBF0FF' },
  school: { bg: '#8E6BC9', text: '#FFFFFF', soft: '#F0EBF8' },
  money: { bg: '#D4A843', text: '#FFFFFF', soft: '#FDF6E3' },
  family: { bg: '#4CAF7A', text: '#FFFFFF', soft: '#E8F5E9' },
  chore: { bg: '#E87A5D', text: '#FFFFFF', soft: '#FDEBE6' },
  college: { bg: '#8E6BC9', text: '#FFFFFF', soft: '#F0EBF8' },
  meeting: { bg: '#6B6B6B', text: '#FFFFFF', soft: '#EFEFEF' },
};
