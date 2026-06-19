import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Send,
  BarChart3,
  DollarSign,
  Target,
  Calendar,
  BookOpen,
  TrendingUp,
  Zap,
  ChevronDown,
  ChevronUp,
  Paperclip,
  User,
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

interface SuggestedAction {
  id: string;
  text: string;
  icon: typeof DollarSign;
  iconColor: string;
  bgColor: string;
}

interface GeneratedReport {
  id: string;
  title: string;
  date: string;
  snippet: string;
  icon: typeof BarChart3;
  iconColor: string;
}

// ─── Mock Data ────────────────────────────────────────────────────

const initialMessages: ChatMessage[] = [
  {
    id: 'm1',
    role: 'assistant',
    content: "Good morning! ☀️ I'm Aethelgard, your family's intelligent assistant. Here's what caught my attention this week:\n\n• Ethan had a standout week — scored the winning goal in soccer and hit 50% of his savings goal! 🏆\n• Livvy raised her Math grade from B to A-. Great progress! 📈\n• You have 2 pending requests awaiting your decision.\n• Family meeting is scheduled for Sunday at 10 AM.",
    timestamp: '9:00 AM',
  },
];

const suggestedActions: SuggestedAction[] = [
  { id: 'sa1', text: "Approve Ethan's $50 cleat request", icon: DollarSign, iconColor: 'text-accent-gold', bgColor: 'bg-accent-gold-soft' },
  { id: 'sa2', text: "Review Livvy's updated savings goal", icon: Target, iconColor: 'text-accent-blue', bgColor: 'bg-accent-blue-soft' },
  { id: 'sa3', text: 'Schedule family meeting for Sunday', icon: Calendar, iconColor: 'text-accent-green', bgColor: 'bg-accent-green-soft' },
  { id: 'sa4', text: "Check Ethan's college essay draft", icon: BookOpen, iconColor: 'text-accent-purple', bgColor: 'bg-accent-purple-soft' },
];

const quickPrompts = [
  'Summarize the week',
  'Suggest meeting agenda',
  'Find scheduling conflicts',
  'Check allowance status',
  'Draft a coach email',
  'Help Ethan budget',
  'Plan study schedule',
  'Celebrate a win',
];

const weeklyStats = [
  { label: 'Chores Done', value: '23/28', color: '#4CAF7A', sub: '82%' },
  { label: 'Money Saved', value: '$75', color: '#D4A843', sub: 'This week' },
  { label: 'Goals Progress', value: '+8%', color: '#4A7CFF', sub: 'vs last week' },
  { label: 'Streaks Active', value: '3', color: '#E87A5D', sub: 'Days' },
];

const generatedReports: GeneratedReport[] = [
  { id: 'r1', title: 'Weekly Family Summary — Dec 15–21', date: 'Dec 21', snippet: '3 highlights, 2 alerts, 1 milestone reached', icon: BarChart3, iconColor: 'text-accent-blue' },
  { id: 'r2', title: 'Monthly Spending Report — November', date: 'Dec 1', snippet: 'Spending breakdown + trends vs October', icon: TrendingUp, iconColor: 'text-accent-green' },
  { id: 'r3', title: 'College Planning Status — Ethan', date: 'Dec 18', snippet: 'Application progress + next steps', icon: BookOpen, iconColor: 'text-accent-purple' },
  { id: 'r4', title: 'Q4 Goals Review — Family', date: 'Dec 15', snippet: 'Goal completion rates + Q1 planning', icon: Target, iconColor: 'text-accent-gold' },
];

// ─── AI Responses ─────────────────────────────────────────────────

const aiResponses: Record<string, string> = {
  'summarize the week': "Here's your weekly summary:\n\n🏆 **Wins:**\n• Ethan scored the winning goal in the league semifinal!\n• Livvy raised her Math grade from B to A-.\n• Ethan hit 50% of his savings goal for the Aspen trip.\n\n📋 **Action Items:**\n• 2 purchase requests pending your approval\n• Family meeting scheduled for Sunday 10 AM\n• Livvy's winter camp permission slip needs signing\n\n📊 **Stats:**\n• 23 of 28 chores completed (82%)\n• $312.50 spent this week, $75 saved\n• 3 active streaks",
  'suggest meeting agenda': "Here's a suggested agenda for Sunday's family meeting:\n\n1. **Wins of the Week** (5 min)\n   - Celebrate Ethan's soccer win and Livvy's grade improvement\n\n2. **Money Review** (5 min)\n   - Allowance status, spending review\n\n3. **School & Sports** (10 min)\n   - Upcoming exams, tournament prep\n\n4. **Schedule Check** (5 min)\n   - Winter break plans, camp registrations\n\n5. **Issues to Discuss** (10 min)\n   - Ethan's soccer club switch\n   - Livvy's screen time boundaries\n\n6. **Action Items** (5 min)\n   - Set goals for next week\n\nEstimated time: ~40 minutes",
  'find scheduling conflicts': "I checked the schedule and found 1 conflict:\n\n⚠️ **Thursday, Dec 19:**\n• Ethan has Soccer Practice (4:00 PM - 5:30 PM)\n• Ethan has Math Exam Review (6:00 PM - 7:30 PM)\n\nThe exam review is virtual, so he could join from home after practice. Would you like me to suggest moving the review session?",
  'check allowance status': "Here's the allowance status for this week:\n\n💰 **Ethan:** $50 — Earned ✅\n   All chores completed on time\n\n💰 **Livvy:** $40 — Earned ✅\n   All chores completed on time\n\nBoth kids earned their full allowance this week! Would you like to see the breakdown?",
  'draft a coach email': "Here's a draft email to the soccer coach:\n\n---\n\nSubject: Winter Camp Registration — Ethan Hartley\n\nHi Coach,\n\nI hope you're doing well! Ethan is excited about the upcoming winter soccer camp (Dec 28–30).\n\nCould you please confirm:\n1. What gear/equipment he should bring?\n2. Daily schedule and pick-up times?\n3. Any paperwork we need to complete beforehand?\n\nEthan has been working hard on his conditioning and can't wait to learn from you and the team.\n\nThanks so much!\n\nBest,\nThe Hartleys\n\n---\n\nWould you like me to adjust the tone or add anything?",
  'help ethan budget': "Here's a budgeting plan for Ethan:\n\n📊 **Current Balance:** $842.82\n\n**50/30/20 Rule:**\n• 50% Needs ($421): Soccer gear, school supplies\n• 30% Wants ($253): Games, snacks, entertainment\n• 20% Save ($169): Aspen trip fund\n\n**Big Goal — Aspen Trip:**\nTarget: $3,000 (family) / $600 (Ethan's share)\nCurrent: $450 saved (75% of goal!)\n\nAt his current savings rate, Ethan will reach his goal by mid-January. 💪",
  'plan study schedule': "Here's a study schedule for exam week:\n\n📚 **Monday, Dec 18:**\n• 3:30 PM — History review (1 hr)\n• 6:00 PM — Biology flashcards (45 min)\n\n📚 **Tuesday, Dec 19:**\n• 4:00 PM — Soccer practice\n• 7:00 PM — Math practice problems (1 hr)\n\n📚 **Wednesday, Dec 20:**\n• 3:00 PM — Spanish dialogue practice (30 min)\n• 4:00 PM — Biology lab report finish\n\n📚 **Thursday, Dec 21:**\n• Light review day — 30 min max\n• Volleyball tournament in morning\n\nWould you like me to adjust based on Ethan's energy levels?",
  'celebrate a win': "🎉 Let's celebrate!\n\nHere's what the family accomplished this week:\n\n⭐ **Ethan** scored the winning goal in the league semifinal — what a clutch performance!\n\n⭐ **Livvy** raised her Math grade from B to A- — hard work paying off!\n\n⭐ **Ethan** hit 50% of his savings goal for the Aspen trip!\n\n⭐ **Livvy** finished her 8th book of the year!\n\n⭐ The **whole family** volunteered at the food bank together!\n\nThis was truly a remarkable week. Shall I draft a family celebration post? 🏆",
};

const defaultResponse = "That's a great question! I'm here to help your family stay organized and connected. I can help you with:\n\n• Weekly summaries and highlights\n• Meeting agenda suggestions\n• Schedule conflict detection\n• Allowance and budgeting help\n• Study schedule planning\n• Drafting emails\n• Celebrating wins!\n\nWhat would you like to explore?";

// ─── Main Component ───────────────────────────────────────────────

export default function AIAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [reportsOpen, setReportsOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = (text: string) => {
    if (!text.trim()) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: formatTime(new Date()),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const lower = text.toLowerCase();
      let response = defaultResponse;
      for (const [key, value] of Object.entries(aiResponses)) {
        if (lower.includes(key)) {
          response = value;
          break;
        }
      }

      const aiMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: response,
        timestamp: formatTime(new Date()),
      };
      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 1200 + Math.random() * 800);
  };

  const handleQuickPrompt = (prompt: string) => {
    handleSend(prompt);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="h-full"
    >
      {/* ── Header ── */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        className="flex items-center justify-between mb-6"
      >
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-[28px] font-semibold text-text-primary tracking-tight">
              Aethelgard <span className="text-accent-blue">AI</span>
            </h1>
          </div>
          <div className="flex items-center gap-2 mt-1">
            <motion.span
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-1.5 h-1.5 rounded-full bg-accent-green inline-block"
            />
            <span className="text-[11px] text-accent-green font-medium">Online</span>
            <span className="text-[13px] text-text-secondary ml-2">Your family's intelligent assistant</span>
          </div>
        </div>
      </motion.div>

      {/* ── Main Content: Chat + Insights ── */}
      <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-200px)] min-h-[500px]">
        {/* Chat Interface */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
          className="flex-1 min-w-0 bg-white border border-border-light rounded-card flex flex-col overflow-hidden"
        >
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <AnimatePresence>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, x: msg.role === 'assistant' ? -10 : 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
                  className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  {/* Avatar */}
                  <div className="flex-shrink-0">
                    {msg.role === 'assistant' ? (
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-blue to-accent-purple flex items-center justify-center">
                        <Sparkles className="w-4 h-4 text-white" />
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-accent-gold-soft flex items-center justify-center">
                        <User className="w-4 h-4 text-accent-gold" />
                      </div>
                    )}
                  </div>

                  {/* Bubble */}
                  <div
                    className={`max-w-[80%] px-4 py-3 rounded-2xl ${
                      msg.role === 'assistant'
                        ? 'bg-white border border-border-light rounded-tl-none'
                        : 'bg-accent-blue-soft rounded-tr-none'
                    }`}
                  >
                    <div className="text-[13px] text-text-primary whitespace-pre-line leading-relaxed">
                      {msg.content}
                    </div>
                    <div className={`text-[10px] text-text-muted mt-1.5 ${msg.role === 'user' ? 'text-right' : ''}`}>
                      {msg.timestamp}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Typing Indicator */}
            <AnimatePresence>
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex gap-2.5"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-blue to-accent-purple flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-white border border-border-light rounded-2xl rounded-tl-none px-4 py-3">
                    <div className="flex gap-1">
                      {[0, 1, 2].map((i) => (
                        <motion.div
                          key={i}
                          animate={{ y: [0, -4, 0] }}
                          transition={{ duration: 0.4, repeat: Infinity, delay: i * 0.12 }}
                          className="w-1.5 h-1.5 rounded-full bg-accent-blue"
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts */}
          {messages.length <= 2 && (
            <div className="px-4 pb-2">
              <div className="flex flex-wrap gap-1.5">
                {['Summarize this week', 'Suggest meeting agenda', 'Check schedule conflicts', 'Help with budget', 'Study plan', 'Draft coach email'].map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => handleQuickPrompt(prompt)}
                    className="px-3 py-1.5 border border-border-light rounded-tag text-[11px] text-text-secondary hover:bg-surface-overlay hover:border-accent-blue hover:text-accent-blue transition-all"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Area */}
          <div className="p-4 border-t border-border-light">
            <div className="flex items-center gap-2">
              <button className="p-2 text-text-muted hover:text-text-secondary transition-colors flex-shrink-0">
                <Paperclip className="w-4 h-4" />
              </button>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend(input)}
                placeholder="Ask Aethelgard anything..."
                className="flex-1 h-12 px-4 border border-border-light rounded-btn text-[13px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20 transition-all"
              />
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => handleSend(input)}
                disabled={!input.trim() || isTyping}
                className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
                  input.trim() && !isTyping
                    ? 'bg-accent-blue text-white hover:opacity-90'
                    : 'bg-border-light text-text-muted cursor-not-allowed'
                }`}
              >
                <Send className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* ── Smart Insights Panel ── */}
        <motion.aside
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
          className="w-full lg:w-[320px] flex-shrink-0 space-y-4 overflow-y-auto"
        >
          {/* Weekly Summary Card */}
          <div className="bg-white border border-border-light rounded-card p-4">
            <div className="flex items-center gap-2 mb-3">
              <BarChart3 className="w-4 h-4 text-accent-blue" />
              <h2 className="text-[14px] font-semibold text-text-primary">This Week at a Glance</h2>
            </div>
            <p className="text-[12px] text-text-secondary mb-3">
              Ethan had a standout week with soccer and savings!
            </p>
            <div className="grid grid-cols-2 gap-2">
              {weeklyStats.map((stat, idx) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-bg-primary rounded-btn p-2.5 text-center"
                >
                  <div className="text-[14px] font-semibold" style={{ color: stat.color }}>
                    {stat.value}
                  </div>
                  <div className="text-[10px] text-text-muted">{stat.label}</div>
                  <div className="text-[10px] text-text-secondary">{stat.sub}</div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Suggested Actions */}
          <div className="bg-white border border-border-light rounded-card p-4">
            <h2 className="text-[14px] font-semibold text-text-primary mb-3">Suggested Actions</h2>
            <div className="space-y-2.5">
              {suggestedActions.map((action, idx) => {
                const AIcon = action.icon;
                return (
                  <motion.div
                    key={action.id}
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + idx * 0.06 }}
                    className="flex items-center gap-2.5"
                  >
                    <div className={`w-7 h-7 ${action.bgColor} rounded-full flex items-center justify-center flex-shrink-0`}>
                      <AIcon className={`w-3.5 h-3.5 ${action.iconColor}`} />
                    </div>
                    <span className="flex-1 text-[12px] text-text-primary leading-snug">{action.text}</span>
                    <button className="px-2.5 py-1 border border-accent-blue text-accent-blue rounded-tag text-[10px] font-medium hover:bg-accent-blue-soft transition-colors flex-shrink-0">
                      Do it
                    </button>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Quick Prompts */}
          <div className="bg-white border border-border-light rounded-card p-4">
            <h2 className="text-[14px] font-semibold text-text-primary mb-3">Quick Prompts</h2>
            <div className="grid grid-cols-2 gap-2">
              {quickPrompts.map((prompt, idx) => (
                <motion.button
                  key={prompt}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 + idx * 0.04 }}
                  onClick={() => handleQuickPrompt(prompt)}
                  className="px-3 py-2 border border-border-light rounded-btn text-[11px] text-text-secondary hover:bg-surface-overlay hover:border-accent-blue hover:text-accent-blue transition-all text-left"
                >
                  {prompt}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Generated Reports */}
          <div className="bg-white border border-border-light rounded-card overflow-hidden">
            <button
              onClick={() => setReportsOpen(!reportsOpen)}
              className="w-full flex items-center justify-between p-4 hover:bg-surface-overlay transition-colors"
            >
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-accent-purple" />
                <h2 className="text-[14px] font-semibold text-text-primary">Generated Reports</h2>
              </div>
              {reportsOpen ? <ChevronUp className="w-4 h-4 text-text-secondary" /> : <ChevronDown className="w-4 h-4 text-text-secondary" />}
            </button>
            <AnimatePresence>
              {reportsOpen && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: 'auto' }}
                  exit={{ height: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="px-4 pb-4 space-y-3">
                    {generatedReports.map((report, idx) => {
                      const RIcon = report.icon;
                      return (
                        <motion.div
                          key={report.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: idx * 0.06 }}
                          className="border border-border-light rounded-btn p-3 hover:bg-surface-overlay transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <RIcon className={`w-4 h-4 ${report.iconColor}`} />
                            <span className="text-[12px] font-medium text-text-primary">{report.title}</span>
                          </div>
                          <p className="text-[11px] text-text-secondary mb-1">{report.snippet}</p>
                          <span className="text-[10px] text-text-muted">{report.date}</span>
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.aside>
      </div>
    </motion.div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────

function formatTime(date: Date): string {
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}
