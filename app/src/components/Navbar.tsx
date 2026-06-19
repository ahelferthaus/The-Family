import { useState } from 'react';
import { NavLink } from 'react-router';
import {
  LayoutDashboard,
  Wallet,
  Target,
  GraduationCap,
  Trophy,
  CheckSquare,
  Calendar,
  BookOpen,
  Inbox,
  Users,
  Sparkles,
  Settings,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Star,
} from 'lucide-react';
import { familyMembers } from '@/data/mockData';

const navItems = [
  { path: '/', label: 'Home', icon: LayoutDashboard },
  { path: '/money', label: 'Money', icon: Wallet },
  { path: '/goals', label: 'Goals', icon: Target },
  { path: '/school', label: 'School', icon: GraduationCap },
  { path: '/sports', label: 'Sports', icon: Trophy },
  { path: '/chores', label: 'Chores', icon: CheckSquare },
  { path: '/calendar', label: 'Calendar', icon: Calendar },
  { path: '/college', label: 'College', icon: BookOpen },
  { path: '/requests', label: 'Requests', icon: Inbox },
  { path: '/meetings', label: 'Meetings', icon: Users },
  { path: '/ai', label: 'AI Assistant', icon: Sparkles },
];

const bottomNavItems = [
  { path: '/settings', label: 'Settings', icon: Settings },
  { path: '/help', label: 'Help', icon: HelpCircle },
];

export default function Navbar() {
  const [membersOpen, setMembersOpen] = useState(false);

  return (
    <aside className="fixed left-0 top-0 h-screen w-sidebar bg-bg-card border-r border-border-light flex flex-col z-50 overflow-y-auto">
      {/* Logo */}
      <div className="pt-6 pb-4 px-4 flex flex-col items-center">
        <div className="flex items-center gap-1.5 mb-3">
          <Star className="w-4 h-4 text-accent-gold fill-accent-gold" />
        </div>
        <h1 className="font-serif text-2xl text-text-primary tracking-tight">The Family</h1>
        <div className="mt-4 flex flex-col items-center">
          <img
            src="/family-avatar.jpg"
            alt="The Hartleys"
            className="w-12 h-12 rounded-full object-cover border-2 border-border-light"
          />
          <span className="text-[13px] text-text-secondary mt-2 font-medium">The Hartleys</span>
        </div>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-3 py-2 space-y-0.5">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-btn text-[13px] font-medium transition-colors duration-200 ${
                isActive
                  ? 'bg-accent-blue-soft text-accent-blue'
                  : 'text-text-secondary hover:bg-surface-overlay'
              }`
            }
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Bottom Section */}
      <div className="px-3 py-4 border-t border-border-light space-y-1">
        {/* Family Members Collapsible */}
        <button
          onClick={() => setMembersOpen(!membersOpen)}
          className="flex items-center justify-between w-full px-3 py-2 rounded-btn text-[13px] text-text-secondary hover:bg-surface-overlay transition-colors"
        >
          <span className="font-medium">Family Members</span>
          {membersOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {membersOpen && (
          <div className="ml-2 space-y-0.5">
            {familyMembers.map((member) => (
              <div
                key={member.id}
                className="flex items-center gap-2.5 px-3 py-2 rounded-btn text-[13px] text-text-secondary hover:bg-surface-overlay transition-colors cursor-pointer"
              >
                <div
                  className="w-5 h-5 rounded-full flex-shrink-0 border border-white"
                  style={{ backgroundColor: member.color }}
                />
                <span>{member.firstName}</span>
              </div>
            ))}
          </div>
        )}

        {/* Bottom Nav */}
        {bottomNavItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-btn text-[13px] font-medium transition-colors duration-200 ${
                isActive
                  ? 'bg-accent-blue-soft text-accent-blue'
                  : 'text-text-secondary hover:bg-surface-overlay'
              }`
            }
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </div>
    </aside>
  );
}
