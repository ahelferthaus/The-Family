import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  MapPin,
  Users,
  X,
  Calendar as CalendarIcon,
} from 'lucide-react';
import {
  format,
  addMonths,
  subMonths,
  addWeeks,
  subWeeks,
  addDays,
  subDays,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  parseISO,
} from 'date-fns';
import { calendarEvents, familyMembers } from '@/data/mockData';

// ─── Types ────────────────────────────────────────────────────────

type ViewMode = 'month' | 'week' | 'day';
type EventCategory = 'all' | 'sports' | 'school' | 'family' | 'money' | 'chore' | 'college' | 'meeting';

// ─── Category Config ──────────────────────────────────────────────

const categoryConfig: Record<string, { bg: string; text: string; label: string }> = {
  sports: { bg: 'bg-accent-blue-soft', text: 'text-accent-blue', label: 'Sports' },
  school: { bg: 'bg-accent-purple-soft', text: 'text-accent-purple', label: 'School' },
  family: { bg: 'bg-accent-green-soft', text: 'text-accent-green', label: 'Family' },
  money: { bg: 'bg-accent-gold-soft', text: 'text-accent-gold', label: 'Money' },
  chore: { bg: 'bg-[#F5F5F0]', text: 'text-[#6B6B6B]', label: 'Chores' },
  college: { bg: 'bg-accent-purple-soft', text: 'text-accent-purple', label: 'College' },
  meeting: { bg: 'bg-[#F5F5F0]', text: 'text-[#6B6B6B]', label: 'Meeting' },
};

const filterCategories: { key: EventCategory; label: string; color: string }[] = [
  { key: 'sports', label: 'Sports', color: '#4A7CFF' },
  { key: 'school', label: 'School', color: '#8E6BC9' },
  { key: 'family', label: 'Family', color: '#4CAF7A' },
  { key: 'money', label: 'Money', color: '#D4A843' },
  { key: 'chore', label: 'Chores', color: '#9E9E9E' },
  { key: 'college', label: 'College', color: '#8E6BC9' },
  { key: 'meeting', label: 'Meeting', color: '#6B6B6B' },
];

// ─── Helpers ──────────────────────────────────────────────────────

function getEventsForDate(date: Date, events: typeof calendarEvents, categoryFilter: EventCategory[]) {
  return events.filter((e) => {
    const eventDate = parseISO(e.date);
    const matchesDate = isSameDay(eventDate, date);
    const matchesCategory = categoryFilter.length === 0 || categoryFilter.includes(e.category as EventCategory);
    return matchesDate && matchesCategory;
  });
}

function getMemberAvatar(id: string) {
  return familyMembers.find((m) => m.id === id)?.avatar || '/family-avatar.jpg';
}

// ─── Main Component ───────────────────────────────────────────────

export default function Calendar() {
  const [currentDate, setCurrentDate] = useState(new Date(2025, 11, 18)); // Dec 18, 2025
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [selectedEvent, setSelectedEvent] = useState<(typeof calendarEvents)[0] | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeFilters, setActiveFilters] = useState<EventCategory[]>([
    'sports', 'school', 'family', 'money', 'chore', 'college', 'meeting',
  ]);

  // Navigation
  const goPrev = () => {
    if (viewMode === 'month') setCurrentDate(subMonths(currentDate, 1));
    else if (viewMode === 'week') setCurrentDate(subWeeks(currentDate, 1));
    else setCurrentDate(subDays(currentDate, 1));
  };

  const goNext = () => {
    if (viewMode === 'month') setCurrentDate(addMonths(currentDate, 1));
    else if (viewMode === 'week') setCurrentDate(addWeeks(currentDate, 1));
    else setCurrentDate(addDays(currentDate, 1));
  };

  const goToday = () => setCurrentDate(new Date(2025, 11, 18));

  const toggleFilter = (cat: EventCategory) => {
    setActiveFilters((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  // Grid data
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
  const calendarDays = eachDayOfInterval({ start: calStart, end: calEnd });

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 0 });
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 0 });
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

  // Upcoming events (next 4 from current date)
  const upcomingEvents = useMemo(() => {
    return [...calendarEvents]
      .sort((a, b) => parseISO(a.date).getTime() - parseISO(b.date).getTime())
      .filter((e) => {
        const ed = parseISO(e.date);
        return ed >= currentDate || isSameDay(ed, currentDate);
      })
      .slice(0, 4);
  }, [currentDate]);

  // Mini calendar dots
  const getDayDots = (date: Date) => {
    const dayEvents = getEventsForDate(date, calendarEvents, activeFilters);
    return dayEvents.slice(0, 3).map((e) => categoryConfig[e.category]?.bg || 'bg-gray-300');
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
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6"
      >
        <div>
          <h1 className="text-[28px] font-semibold text-text-primary tracking-tight">Family Calendar</h1>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {/* Navigation */}
          <div className="flex items-center gap-1 bg-white border border-border-light rounded-btn px-2">
            <button onClick={goPrev} className="p-1.5 hover:bg-surface-overlay rounded-md transition-colors">
              <ChevronLeft className="w-5 h-5 text-text-secondary" />
            </button>
            <button onClick={goToday} className="px-3 py-1.5 text-[13px] font-medium text-text-secondary hover:text-text-primary transition-colors">
              {viewMode === 'month' ? format(currentDate, 'MMMM yyyy') : viewMode === 'week' ? `Week of ${format(weekStart, 'MMM d')}` : format(currentDate, 'EEEE, MMM d')}
            </button>
            <button onClick={goNext} className="p-1.5 hover:bg-surface-overlay rounded-md transition-colors">
              <ChevronRight className="w-5 h-5 text-text-secondary" />
            </button>
          </div>

          {/* View Toggles */}
          <div className="flex items-center bg-white border border-border-light rounded-btn overflow-hidden">
            {(['month', 'week', 'day'] as ViewMode[]).map((v) => (
              <button
                key={v}
                onClick={() => setViewMode(v)}
                className={`px-4 py-1.5 text-[13px] font-medium capitalize transition-all duration-200 ${
                  viewMode === v
                    ? 'bg-bg-dark text-white'
                    : 'text-text-secondary hover:bg-surface-overlay'
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-accent-blue text-white rounded-btn text-[13px] font-medium hover:opacity-90 transition-opacity"
          >
            <Plus className="w-4 h-4" />
            Add Event
          </button>
        </div>
      </motion.div>

      {/* ── Main Content: Calendar + Sidebar ── */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Calendar Grid */}
        <div className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            {viewMode === 'month' && (
              <motion.div
                key="month"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                {/* Day headers */}
                <div className="grid grid-cols-7 mb-2">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                    <div key={d} className="text-[11px] font-medium text-text-muted text-center py-2 uppercase tracking-wider">
                      {d}
                    </div>
                  ))}
                </div>
                {/* Days grid */}
                <div className="grid grid-cols-7 border border-border-light rounded-card overflow-hidden bg-white">
                  {calendarDays.map((day, idx) => {
                    const dayEvents = getEventsForDate(day, calendarEvents, activeFilters);
                    const inMonth = isSameMonth(day, currentDate);
                    return (
                      <motion.div
                        key={day.toISOString()}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.3, delay: Math.floor(idx / 7) * 0.05 }}
                        onClick={() => {
                          setCurrentDate(day);
                          setViewMode('day');
                        }}
                        className={`min-h-[100px] border-r border-b border-border-light p-1.5 cursor-pointer transition-colors hover:bg-surface-overlay ${
                          !inMonth ? 'bg-[#FAFAFA]' : ''
                        }`}
                      >
                        <div className="flex items-center justify-center w-6 h-6 mb-1">
                          {isToday(day) ? (
                            <span className="w-6 h-6 rounded-full bg-accent-blue text-white text-[11px] font-bold flex items-center justify-center">
                              {format(day, 'd')}
                            </span>
                          ) : (
                            <span className={`text-[11px] ${inMonth ? 'text-text-secondary' : 'text-text-muted'}`}>
                              {format(day, 'd')}
                            </span>
                          )}
                        </div>
                        <div className="space-y-0.5">
                          {dayEvents.slice(0, 3).map((evt) => {
                            const cfg = categoryConfig[evt.category] || categoryConfig.meeting;
                            return (
                              <motion.div
                                key={evt.id}
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ duration: 0.3 }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedEvent(evt);
                                }}
                                className={`${cfg.bg} ${cfg.text} rounded-tag px-2 py-0.5 text-[10px] truncate cursor-pointer hover:brightness-95 transition-all`}
                              >
                                {evt.title}
                              </motion.div>
                            );
                          })}
                          {dayEvents.length > 3 && (
                            <div className="text-[10px] text-text-muted pl-1">+{dayEvents.length - 3} more</div>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {viewMode === 'week' && (
              <motion.div
                key="week"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="bg-white border border-border-light rounded-card overflow-hidden"
              >
                <div className="grid grid-cols-7 border-b border-border-light">
                  {weekDays.map((d) => (
                    <div key={d.toISOString()} className="text-center py-3 border-r border-border-light last:border-r-0">
                      <div className="text-[11px] text-text-muted uppercase">{format(d, 'EEE')}</div>
                      <div className={`text-[13px] font-semibold mt-0.5 ${isToday(d) ? 'text-accent-blue' : 'text-text-primary'}`}>
                        {format(d, 'd')}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-4 min-h-[400px]">
                  {weekDays.map((d) => {
                    const dayEvents = getEventsForDate(d, calendarEvents, activeFilters);
                    if (dayEvents.length === 0) return null;
                    return (
                      <div key={d.toISOString()} className="mb-4">
                        <div className="text-[11px] font-medium text-text-muted mb-2">{format(d, 'EEEE, MMM d')}</div>
                        <div className="space-y-2">
                          {dayEvents.map((evt) => {
                            const cfg = categoryConfig[evt.category] || categoryConfig.meeting;
                            return (
                              <motion.div
                                key={evt.id}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className={`flex items-center gap-3 p-3 ${cfg.bg} rounded-btn cursor-pointer hover:brightness-95 transition-all`}
                                onClick={() => setSelectedEvent(evt)}
                              >
                                <div className="flex items-center gap-1.5 min-w-[80px]">
                                  <Clock className="w-3 h-3 text-text-muted" />
                                  <span className="text-[11px] text-text-secondary">{evt.time}</span>
                                </div>
                                <span className={`text-[13px] font-medium ${cfg.text}`}>{evt.title}</span>
                                {evt.location && (
                                  <span className="flex items-center gap-1 text-[11px] text-text-muted ml-auto">
                                    <MapPin className="w-3 h-3" />
                                    {evt.location}
                                  </span>
                                )}
                              </motion.div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {viewMode === 'day' && (
              <motion.div
                key="day"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="bg-white border border-border-light rounded-card overflow-hidden"
              >
                <div className="p-4 border-b border-border-light">
                  <h2 className="text-lg font-semibold text-text-primary">
                    {format(currentDate, 'EEEE, MMMM d, yyyy')}
                  </h2>
                  {isToday(currentDate) && (
                    <span className="text-[11px] text-accent-blue font-medium">Today</span>
                  )}
                </div>
                <div className="p-4 min-h-[400px]">
                  {(() => {
                    const dayEvents = getEventsForDate(currentDate, calendarEvents, activeFilters);
                    if (dayEvents.length === 0) {
                      return (
                        <div className="flex flex-col items-center justify-center py-16 text-text-muted">
                          <CalendarIcon className="w-10 h-10 mb-3 opacity-30" />
                          <p className="text-[13px]">No events scheduled</p>
                        </div>
                      );
                    }
                    return (
                      <div className="space-y-3">
                        {dayEvents.map((evt, idx) => {
                          const cfg = categoryConfig[evt.category] || categoryConfig.meeting;
                          return (
                            <motion.div
                              key={evt.id}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.4, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
                              onClick={() => setSelectedEvent(evt)}
                              className="p-4 border border-border-light rounded-card hover:shadow-card-hover transition-all cursor-pointer"
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <span className={`px-2 py-0.5 rounded-tag text-[10px] font-medium ${cfg.bg} ${cfg.text}`}>
                                      {cfg.label}
                                    </span>
                                  </div>
                                  <h3 className="text-[15px] font-medium text-text-primary mb-1">{evt.title}</h3>
                                  <div className="flex items-center gap-4 text-[12px] text-text-secondary">
                                    <span className="flex items-center gap-1">
                                      <Clock className="w-3.5 h-3.5" />
                                      {evt.time}{evt.endTime ? ` - ${evt.endTime}` : ''}
                                    </span>
                                    {evt.location && (
                                      <span className="flex items-center gap-1">
                                        <MapPin className="w-3.5 h-3.5" />
                                        {evt.location}
                                      </span>
                                    )}
                                  </div>
                                  {evt.attendees && evt.attendees.length > 0 && (
                                    <div className="flex items-center gap-1.5 mt-3">
                                      <Users className="w-3.5 h-3.5 text-text-muted" />
                                      <div className="flex -space-x-1.5">
                                        {evt.attendees.map((a) => (
                                          <img
                                            key={a}
                                            src={getMemberAvatar(a)}
                                            alt={a}
                                            className="w-5 h-5 rounded-full border border-white object-cover"
                                          />
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Mini Sidebar ── */}
        <motion.aside
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
          className="w-full lg:w-[280px] flex-shrink-0 space-y-4"
        >
          {/* Mini Month Calendar */}
          <div className="bg-white border border-border-light rounded-card p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[14px] font-semibold text-text-primary">{format(currentDate, 'MMMM yyyy')}</h3>
            </div>
            <div className="grid grid-cols-7 gap-0 mb-1">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <div key={i} className="text-[10px] text-text-muted text-center py-1 font-medium">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-0">
              {calendarDays.slice(0, 42).map((day) => {
                const inMonth = isSameMonth(day, currentDate);
                const dots = getDayDots(day);
                return (
                  <button
                    key={day.toISOString()}
                    onClick={() => {
                      setCurrentDate(day);
                      setViewMode('day');
                    }}
                    className={`py-1 flex flex-col items-center justify-center rounded-md hover:bg-surface-overlay transition-colors ${
                      isToday(day) ? 'bg-accent-blue text-white hover:bg-accent-blue' : ''
                    } ${!inMonth && !isToday(day) ? 'text-text-muted' : isToday(day) ? '' : 'text-text-primary'}`}
                  >
                    <span className="text-[11px]">{format(day, 'd')}</span>
                    {dots.length > 0 && !isToday(day) && (
                      <div className="flex gap-0.5 mt-0.5">
                        {dots.map((d, i) => (
                          <div key={i} className={`w-1 h-1 rounded-full ${d.replace('bg-', 'bg-') === d ? d : 'bg-gray-300'}`} style={{ backgroundColor: d.startsWith('bg-') ? undefined : '#4A7CFF' }} />
                        ))}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Up Next */}
          <div className="bg-white border border-border-light rounded-card p-4">
            <h3 className="text-[14px] font-semibold text-text-primary mb-3">Up Next</h3>
            <div className="space-y-3">
              {upcomingEvents.map((evt, idx) => {
                const cfg = categoryConfig[evt.category] || categoryConfig.meeting;
                return (
                  <motion.div
                    key={evt.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: idx * 0.06 }}
                    onClick={() => setSelectedEvent(evt)}
                    className="flex items-center gap-3 cursor-pointer group"
                  >
                    <div className={`w-2 h-2 rounded-full flex-shrink-0 ${cfg.bg.replace('-soft', '').replace('bg-accent-blue', 'bg-accent-blue').replace('bg-accent-purple', 'bg-accent-purple').replace('bg-accent-green', 'bg-accent-green').replace('bg-accent-gold', 'bg-accent-gold').replace('bg-[#F5F5F0]', 'bg-gray-300')}`} style={{ backgroundColor: '#4A7CFF' }} />
                    <div className="flex-1 min-w-0">
                      <div className="text-[12px] font-medium text-text-primary truncate group-hover:text-accent-blue transition-colors">
                        {evt.title}
                      </div>
                      <div className="text-[11px] text-text-secondary">
                        {format(parseISO(evt.date), 'MMM d')} · {evt.time}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
              {upcomingEvents.length === 0 && (
                <p className="text-[12px] text-text-muted py-4 text-center">No upcoming events</p>
              )}
            </div>
          </div>

          {/* Category Filters */}
          <div className="bg-white border border-border-light rounded-card p-4">
            <h3 className="text-[14px] font-semibold text-text-primary mb-3">Show</h3>
            <div className="space-y-2">
              {filterCategories.map((cat) => (
                <label
                  key={cat.key}
                  className="flex items-center gap-2.5 cursor-pointer group"
                >
                  <div
                    onClick={() => toggleFilter(cat.key)}
                    className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all duration-200 ${
                      activeFilters.includes(cat.key)
                        ? 'bg-accent-blue border-accent-blue'
                        : 'border-border-light group-hover:border-text-muted'
                    }`}
                  >
                    {activeFilters.includes(cat.key) && (
                      <motion.svg
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-2.5 h-2.5 text-white"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={3}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </motion.svg>
                    )}
                  </div>
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                  <span className="text-[12px] text-text-primary">{cat.label}</span>
                </label>
              ))}
            </div>
          </div>
        </motion.aside>
      </div>

      {/* ── Event Detail Modal ── */}
      <AnimatePresence>
        {selectedEvent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(26,26,26,0.4)' }}
            onClick={() => setSelectedEvent(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-card p-6 w-full max-w-[480px] shadow-lg"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  {(() => {
                    const cfg = categoryConfig[selectedEvent.category] || categoryConfig.meeting;
                    return (
                      <span className={`inline-flex px-2.5 py-0.5 rounded-tag text-[11px] font-medium ${cfg.bg} ${cfg.text} mb-2`}>
                        {cfg.label}
                      </span>
                    );
                  })()}
                  <h2 className="text-[20px] font-semibold text-text-primary mt-1">{selectedEvent.title}</h2>
                </div>
                <button
                  onClick={() => setSelectedEvent(null)}
                  className="p-1 hover:bg-surface-overlay rounded-md transition-colors"
                >
                  <X className="w-5 h-5 text-text-secondary" />
                </button>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-2 text-[13px] text-text-secondary">
                  <Clock className="w-4 h-4 text-text-muted" />
                  {format(parseISO(selectedEvent.date), 'EEEE, MMMM d, yyyy')} at {selectedEvent.time}
                  {selectedEvent.endTime && ` - ${selectedEvent.endTime}`}
                </div>
                {selectedEvent.location && (
                  <div className="flex items-center gap-2 text-[13px] text-text-secondary">
                    <MapPin className="w-4 h-4 text-text-muted" />
                    {selectedEvent.location}
                  </div>
                )}
                {selectedEvent.attendees && selectedEvent.attendees.length > 0 && (
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-text-muted" />
                    <div className="flex -space-x-2">
                      {selectedEvent.attendees.map((a) => (
                        <img
                          key={a}
                          src={getMemberAvatar(a)}
                          alt={a}
                          className="w-7 h-7 rounded-full border-2 border-white object-cover"
                        />
                      ))}
                    </div>
                    <span className="text-[12px] text-text-secondary ml-1">
                      {selectedEvent.attendees.map((a) => familyMembers.find((m) => m.id === a)?.firstName || a).join(', ')}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex gap-3 mt-6">
                <button className="flex-1 px-4 py-2.5 bg-accent-blue text-white rounded-btn text-[13px] font-medium hover:opacity-90 transition-opacity">
                  Edit
                </button>
                <button
                  onClick={() => setSelectedEvent(null)}
                  className="flex-1 px-4 py-2.5 border border-border-light text-text-secondary rounded-btn text-[13px] font-medium hover:bg-surface-overlay transition-colors"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Add Event Modal ── */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(26,26,26,0.4)' }}
            onClick={() => setShowAddModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-card p-6 w-full max-w-[480px] shadow-lg"
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-[20px] font-semibold text-text-primary">Add Event</h2>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-1 hover:bg-surface-overlay rounded-md transition-colors"
                >
                  <X className="w-5 h-5 text-text-secondary" />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-[12px] font-medium text-text-secondary mb-1.5 block">Title</label>
                  <input
                    type="text"
                    placeholder="Event title"
                    className="w-full h-11 px-3 border border-border-light rounded-btn text-[13px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20 transition-all"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[12px] font-medium text-text-secondary mb-1.5 block">Date</label>
                    <input
                      type="date"
                      className="w-full h-11 px-3 border border-border-light rounded-btn text-[13px] text-text-primary focus:outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20 transition-all"
                    />
                  </div>
                  <div>
                    <label className="text-[12px] font-medium text-text-secondary mb-1.5 block">Time</label>
                    <input
                      type="time"
                      className="w-full h-11 px-3 border border-border-light rounded-btn text-[13px] text-text-primary focus:outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20 transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[12px] font-medium text-text-secondary mb-1.5 block">Category</label>
                  <div className="flex flex-wrap gap-2">
                    {filterCategories.map((cat) => {
                      const cfg = categoryConfig[cat.key] || categoryConfig.meeting;
                      return (
                        <button
                          key={cat.key}
                          className={`px-3 py-1.5 rounded-tag text-[11px] font-medium ${cfg.bg} ${cfg.text} hover:opacity-80 transition-opacity`}
                        >
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <label className="text-[12px] font-medium text-text-secondary mb-1.5 block">Location</label>
                  <input
                    type="text"
                    placeholder="Add location"
                    className="w-full h-11 px-3 border border-border-light rounded-btn text-[13px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20 transition-all"
                  />
                </div>
                <div>
                  <label className="text-[12px] font-medium text-text-secondary mb-1.5 block">Attendees</label>
                  <div className="flex gap-2">
                    {familyMembers.map((m) => (
                      <button
                        key={m.id}
                        className="flex items-center gap-1.5 px-3 py-1.5 border border-border-light rounded-tag text-[11px] text-text-secondary hover:bg-surface-overlay transition-colors"
                      >
                        <div className="w-4 h-4 rounded-full" style={{ backgroundColor: m.color }} />
                        {m.firstName}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2.5 bg-accent-blue text-white rounded-btn text-[13px] font-medium hover:opacity-90 transition-opacity"
                >
                  Save Event
                </button>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2.5 border border-border-light text-text-secondary rounded-btn text-[13px] font-medium hover:bg-surface-overlay transition-colors"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// Need Calendar icon for empty state

