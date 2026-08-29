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
  UserCircle,
  LogOut,
  ChevronDown,
  ChevronUp,
  Star,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '@/lib/authContext';

// The weekly meeting + money/chores loop is the heart of the app,
// so those live right under Home. College stays, but lower down.
const navItems = [
  { path: '/', label: 'Home', icon: LayoutDashboard },
  { path: '/me', label: 'My Section', icon: UserCircle },
  { path: '/meetings', label: 'Meetings', icon: Users },
  { path: '/money', label: 'Money', icon: Wallet },
  { path: '/chores', label: 'Chores', icon: CheckSquare },
  { path: '/goals', label: 'Goals', icon: Target },
  { path: '/calendar', label: 'Calendar', icon: Calendar },
  { path: '/school', label: 'School', icon: GraduationCap },
  { path: '/sports', label: 'Sports', icon: Trophy },
  { path: '/requests', label: 'Requests', icon: Inbox },
  { path: '/college', label: 'College', icon: BookOpen },
  { path: '/ai', label: 'AI Assistant', icon: Sparkles },
];

const bottomNavItems = [
  { path: '/family', label: 'Family', icon: Users },
  { path: '/settings', label: 'Settings', icon: Settings },
  { path: '/help', label: 'Help', icon: HelpCircle },
];

export default function Navbar() {
  const { members, currentMember, signOut } = useAuth();
  const [membersOpen, setMembersOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMobile = () => setMobileOpen(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3 py-2 rounded-btn text-[13px] font-medium transition-colors duration-200 ${
      isActive
        ? 'bg-accent-blue-soft text-accent-blue'
        : 'text-text-secondary hover:bg-surface-overlay'
    }`;

  return (
    <>
      {/* Mobile top bar */}
      <header className="lg:hidden fixed top-0 inset-x-0 z-50 h-14 bg-bg-card/95 backdrop-blur border-b border-border-light flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <Star className="w-4 h-4 text-accent-gold fill-accent-gold" aria-hidden="true" />
          <span className="font-serif text-lg text-text-primary tracking-tight">The Family</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          aria-controls="app-sidebar"
          className="p-2 -mr-2 rounded-btn text-text-secondary hover:bg-surface-overlay transition-colors"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/30"
          onClick={closeMobile}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        id="app-sidebar"
        aria-label="Main navigation"
        className={`fixed left-0 top-0 h-[100dvh] w-sidebar bg-bg-card border-r border-border-light flex flex-col z-50 overflow-y-auto transform transition-transform duration-200 ease-out lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0 shadow-card-hover' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className="pt-6 pb-4 px-4 flex flex-col items-center">
          <div className="flex items-center gap-1.5 mb-3">
            <Star className="w-4 h-4 text-accent-gold fill-accent-gold" aria-hidden="true" />
          </div>
          <h1 className="font-serif text-2xl text-text-primary tracking-tight">The Family</h1>
          {currentMember && (
            <div className="mt-4 flex flex-col items-center">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-semibold text-white border-2 border-border-light"
                style={{ backgroundColor: currentMember.color }}
                aria-hidden="true"
              >
                {currentMember.firstName.charAt(0).toUpperCase()}
              </div>
              <span className="text-[13px] text-text-secondary mt-2 font-medium">
                {currentMember.firstName}
              </span>
              <button
                type="button"
                onClick={signOut}
                className="mt-1 flex items-center gap-1 text-[11px] text-text-muted hover:text-text-primary transition-colors"
              >
                <LogOut className="w-3 h-3" aria-hidden="true" />
                Switch member
              </button>
            </div>
          )}
        </div>

        {/* Nav Items */}
        <nav className="flex-1 px-3 py-2 space-y-0.5">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              onClick={closeMobile}
              className={navLinkClass}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Bottom Section */}
        <div className="px-3 py-4 border-t border-border-light space-y-1">
          {/* Family Members Collapsible */}
          <button
            type="button"
            onClick={() => setMembersOpen(!membersOpen)}
            aria-expanded={membersOpen}
            className="flex items-center justify-between w-full px-3 py-2 rounded-btn text-[13px] text-text-secondary hover:bg-surface-overlay transition-colors"
          >
            <span className="font-medium">Family Members</span>
            {membersOpen ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          {membersOpen && (
            <div className="ml-2 space-y-0.5">
              {members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-btn text-[13px] text-text-secondary"
                >
                  <div
                    className="w-5 h-5 rounded-full flex-shrink-0 border border-white"
                    style={{ backgroundColor: member.color }}
                    aria-hidden="true"
                  />
                  <span className="flex-1">{member.firstName}</span>
                  {member.id === currentMember?.id && (
                    <span className="text-[10px] text-text-muted">you</span>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Bottom Nav */}
          {bottomNavItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={closeMobile}
              className={navLinkClass}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </aside>
    </>
  );
}
