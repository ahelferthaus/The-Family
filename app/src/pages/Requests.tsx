import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  DollarSign,
  ShoppingBag,
  Calendar,
  CheckCircle,
  X,
  Send,
  Plus,
  MessageCircle,
} from 'lucide-react';
import { familyMembers } from '@/data/mockData';

// ─── Types ────────────────────────────────────────────────────────

type RequestStatus = 'pending' | 'approved' | 'declined';
type RequestType = 'money' | 'purchase' | 'ride' | 'schedule' | 'sleepover' | 'activity' | 'travel' | 'school';

interface RequestComment {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  text: string;
  timestamp: string;
  isParent: boolean;
}

interface RequestItem {
  id: string;
  title: string;
  description: string;
  amount?: number;
  requestType: RequestType;
  status: RequestStatus;
  requesterId: string;
  requesterName: string;
  requesterAvatar: string;
  date: string;
  unread: boolean;
  comments: RequestComment[];
}

// ─── Request Type Config ──────────────────────────────────────────

const requestTypeConfig: Record<RequestType, { icon: typeof DollarSign; bg: string; iconColor: string; label: string }> = {
  money: { icon: DollarSign, bg: 'bg-accent-gold-soft', iconColor: 'text-accent-gold', label: 'Money' },
  purchase: { icon: ShoppingBag, bg: 'bg-accent-purple-soft', iconColor: 'text-accent-purple', label: 'Purchase' },
  ride: { icon: Calendar, bg: 'bg-accent-blue-soft', iconColor: 'text-accent-blue', label: 'Ride' },
  schedule: { icon: Calendar, bg: 'bg-accent-blue-soft', iconColor: 'text-accent-blue', label: 'Schedule Change' },
  sleepover: { icon: Calendar, bg: 'bg-accent-green-soft', iconColor: 'text-accent-green', label: 'Sleepover' },
  activity: { icon: Calendar, bg: 'bg-accent-blue-soft', iconColor: 'text-accent-blue', label: 'Activity' },
  travel: { icon: Calendar, bg: 'bg-accent-blue-soft', iconColor: 'text-accent-blue', label: 'Travel' },
  school: { icon: ShoppingBag, bg: 'bg-accent-purple-soft', iconColor: 'text-accent-purple', label: 'School Supplies' },
};

const statusConfig: Record<RequestStatus, { strip: string; pillBg: string; pillText: string; label: string }> = {
  pending: { strip: 'bg-accent-gold', pillBg: 'bg-accent-gold-soft', pillText: 'text-accent-gold', label: 'Pending' },
  approved: { strip: 'bg-accent-green', pillBg: 'bg-accent-green-soft', pillText: 'text-accent-green', label: 'Approved' },
  declined: { strip: 'bg-accent-coral', pillBg: 'bg-accent-coral-soft', pillText: 'text-accent-coral', label: 'Declined' },
};

// ─── Mock Data ────────────────────────────────────────────────────

const initialRequests: RequestItem[] = [
  {
    id: 'r1',
    title: 'Request for new soccer cleats',
    description: 'I need new soccer cleats for the upcoming tournament season. My current pair has a hole in the toe. I found a good pair for $50 at the sporting goods store.',
    amount: 50,
    requestType: 'purchase',
    status: 'pending',
    requesterId: 'ethan',
    requesterName: 'Ethan',
    requesterAvatar: '/ethan-avatar.jpg',
    date: '2h ago',
    unread: true,
    comments: [
      { id: 'c1', authorId: 'ethan', authorName: 'Ethan', authorAvatar: '/ethan-avatar.jpg', text: 'I really need these before the tournament on Jan 8. Can we go this weekend?', timestamp: '2h ago', isParent: false },
      { id: 'c2', authorId: 'mom', authorName: 'Mom', authorAvatar: '/family-avatar.jpg', text: 'Can you send me a picture of your current cleats? I want to see how bad they are.', timestamp: '1h ago', isParent: true },
    ],
  },
  {
    id: 'r2',
    title: "Can I go to Sarah's sleepover Friday?",
    description: "Sarah is having a sleepover this Friday night. Her parents will be home. Can I go? It starts at 6 PM and I'll be back by 10 AM Saturday.",
    requestType: 'sleepover',
    status: 'pending',
    requesterId: 'livvy',
    requesterName: 'Livvy',
    requesterAvatar: '/livvy-avatar.jpg',
    date: '5h ago',
    unread: true,
    comments: [
      { id: 'c3', authorId: 'livvy', authorName: 'Livvy', authorAvatar: '/livvy-avatar.jpg', text: 'Please please please! All my friends are going!', timestamp: '5h ago', isParent: false },
    ],
  },
  {
    id: 'r3',
    title: '$30 allowance advance',
    description: 'Can I get an advance on my allowance? I want to buy a gift for Livvy\'s birthday.',
    amount: 30,
    requestType: 'money',
    status: 'approved',
    requesterId: 'ethan',
    requesterName: 'Ethan',
    requesterAvatar: '/ethan-avatar.jpg',
    date: '1d ago',
    unread: false,
    comments: [
      { id: 'c4', authorId: 'ethan', authorName: 'Ethan', authorAvatar: '/ethan-avatar.jpg', text: 'Thanks Mom!', timestamp: '1d ago', isParent: false },
      { id: 'c5', authorId: 'mom', authorName: 'Mom', authorAvatar: '/family-avatar.jpg', text: 'Approved! Just remember it comes out of next week\'s allowance.', timestamp: '1d ago', isParent: true },
    ],
  },
  {
    id: 'r4',
    title: '$120 concert tickets',
    description: 'The Arctic Monkeys are coming to town! Tickets are $120 for general admission. Can I go with Jake and Tyler?',
    amount: 120,
    requestType: 'purchase',
    status: 'declined',
    requesterId: 'ethan',
    requesterName: 'Ethan',
    requesterAvatar: '/ethan-avatar.jpg',
    date: '2d ago',
    unread: false,
    comments: [
      { id: 'c6', authorId: 'ethan', authorName: 'Ethan', authorAvatar: '/ethan-avatar.jpg', text: 'It\'s going to be an amazing show! Jake\'s dad said he can drive us.', timestamp: '2d ago', isParent: false },
      { id: 'c7', authorId: 'dad', authorName: 'Dad', authorAvatar: '/family-avatar.jpg', text: 'Sorry buddy, $120 is too much for a concert ticket. Maybe we can find a cheaper option or wait for a streaming event.', timestamp: '2d ago', isParent: true },
    ],
  },
  {
    id: 'r5',
    title: 'Permission for winter camp',
    description: 'The ski club is organizing a winter camp at Mammoth from Dec 28-30. Cost is $350 including lodging, meals, and lift tickets.',
    amount: 350,
    requestType: 'activity',
    status: 'approved',
    requesterId: 'livvy',
    requesterName: 'Livvy',
    requesterAvatar: '/livvy-avatar.jpg',
    date: '3d ago',
    unread: false,
    comments: [
      { id: 'c8', authorId: 'mom', authorName: 'Mom', authorAvatar: '/family-avatar.jpg', text: 'This sounds like a great opportunity! Approved.', timestamp: '3d ago', isParent: true },
      { id: 'c9', authorId: 'livvy', authorName: 'Livvy', authorAvatar: '/livvy-avatar.jpg', text: 'Thank you!! I\'m so excited!', timestamp: '3d ago', isParent: false },
    ],
  },
  {
    id: 'r6',
    title: 'Ride to volleyball practice Tuesday',
    description: 'I need a ride to volleyball practice on Tuesday at 4:30 PM. Regular practice at the community center.',
    requestType: 'ride',
    status: 'pending',
    requesterId: 'livvy',
    requesterName: 'Livvy',
    requesterAvatar: '/livvy-avatar.jpg',
    date: '6h ago',
    unread: false,
    comments: [],
  },
  {
    id: 'r7',
    title: 'Switch chore schedule with Ethan',
    description: 'Can Ethan and I swap our dishwashing nights this week? I have a study group on my usual night.',
    requestType: 'schedule',
    status: 'pending',
    requesterId: 'livvy',
    requesterName: 'Livvy',
    requesterAvatar: '/livvy-avatar.jpg',
    date: '8h ago',
    unread: false,
    comments: [],
  },
];

const filterTabs: { key: 'all' | RequestStatus; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'approved', label: 'Approved' },
  { key: 'declined', label: 'Declined' },
];

// ─── Main Component ───────────────────────────────────────────────

export default function Requests() {
  const [requests, setRequests] = useState<RequestItem[]>(initialRequests);
  const [activeTab, setActiveTab] = useState<'all' | RequestStatus>('all');
  const [selectedRequest, setSelectedRequest] = useState<RequestItem | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);
  const [commentInput, setCommentInput] = useState('');

  // New request form state
  const [newType, setNewType] = useState<RequestType>('purchase');
  const [newTitle, setNewTitle] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [newDescription, setNewDescription] = useState('');

  const filteredRequests = activeTab === 'all'
    ? requests
    : requests.filter((r) => r.status === activeTab);

  const pendingCount = requests.filter((r) => r.status === 'pending').length;

  const handleApprove = (id: string) => {
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'approved' as RequestStatus } : r)));
    if (selectedRequest?.id === id) {
      setSelectedRequest((prev) => prev ? { ...prev, status: 'approved' } : null);
    }
  };

  const handleDecline = (id: string) => {
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status: 'declined' as RequestStatus } : r)));
    if (selectedRequest?.id === id) {
      setSelectedRequest((prev) => prev ? { ...prev, status: 'declined' } : null);
    }
  };

  const handleSendComment = () => {
    if (!commentInput.trim() || !selectedRequest) return;
    const newComment: RequestComment = {
      id: `c-${Date.now()}`,
      authorId: 'mom',
      authorName: 'Mom',
      authorAvatar: '/family-avatar.jpg',
      text: commentInput,
      timestamp: 'Just now',
      isParent: true,
    };
    const updated = { ...selectedRequest, comments: [...selectedRequest.comments, newComment] };
    setSelectedRequest(updated);
    setRequests((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
    setCommentInput('');
  };

  const handleNewRequest = () => {
    if (!newTitle.trim()) return;
    const newReq: RequestItem = {
      id: `r-${Date.now()}`,
      title: newTitle,
      description: newDescription,
      amount: newAmount ? parseFloat(newAmount) : undefined,
      requestType: newType,
      status: 'pending',
      requesterId: 'ethan',
      requesterName: 'Ethan',
      requesterAvatar: '/ethan-avatar.jpg',
      date: 'Just now',
      unread: false,
      comments: [],
    };
    setRequests((prev) => [newReq, ...prev]);
    setShowNewModal(false);
    setNewTitle('');
    setNewAmount('');
    setNewDescription('');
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
        className="mb-6"
      >
        <h1 className="text-[28px] font-semibold text-text-primary tracking-tight">Requests &amp; Approvals</h1>
        <p className="text-[13px] text-text-secondary mt-1">Ask, approve, and decide together</p>
      </motion.div>

      {/* ── Filter Tabs ── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
        className="flex items-center gap-2 mb-6 flex-wrap"
      >
        {filterTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`relative px-4 py-2 rounded-tag text-[13px] font-medium transition-all duration-200 ${
              activeTab === tab.key
                ? 'bg-bg-dark text-white'
                : 'bg-white border border-border-light text-text-secondary hover:bg-surface-overlay'
            }`}
          >
            <span className="flex items-center gap-2">
              {tab.key === 'pending' && <span className="w-2 h-2 rounded-full bg-accent-coral" />}
              {tab.key === 'approved' && <span className="w-2 h-2 rounded-full bg-accent-green" />}
              {tab.key === 'declined' && <span className="w-2 h-2 rounded-full bg-text-muted" />}
              {tab.label}
              {tab.key === 'pending' && pendingCount > 0 && (
                <span className="ml-0.5 w-4 h-4 rounded-full bg-accent-coral text-white text-[10px] flex items-center justify-center">
                  {pendingCount}
                </span>
              )}
            </span>
          </button>
        ))}
        <button
          onClick={() => setShowNewModal(true)}
          className="ml-auto flex items-center gap-1.5 px-4 py-2 bg-accent-blue text-white rounded-btn text-[13px] font-medium hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" />
          New Request
        </button>
      </motion.div>

      {/* ── Two Column Layout ── */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Request List */}
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
          className="w-full lg:w-[420px] flex-shrink-0 space-y-2"
        >
          <AnimatePresence mode="popLayout">
            {filteredRequests.map((req, idx) => {
              const cfg = requestTypeConfig[req.requestType];
              const stCfg = statusConfig[req.status];
              const Icon = cfg.icon;
              const isActive = selectedRequest?.id === req.id;
              return (
                <motion.div
                  key={req.id}
                  layout
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.35, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
                  onClick={() => setSelectedRequest(req)}
                  className={`relative flex items-center gap-3 p-3 rounded-card cursor-pointer transition-all duration-200 border ${
                    isActive
                      ? 'bg-accent-blue-soft border-accent-blue'
                      : 'bg-white border-border-light hover:bg-surface-overlay'
                  }`}
                >
                  {/* Status strip */}
                  <div className={`absolute left-0 top-3 bottom-3 w-[3px] rounded-full ${stCfg.strip}`} />

                  {/* Icon circle */}
                  <div className={`w-9 h-9 rounded-full ${cfg.bg} flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`w-4 h-4 ${cfg.iconColor}`} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className={`text-[13px] truncate ${req.unread && !isActive ? 'font-semibold' : 'font-medium'} text-text-primary`}>
                      {req.title}
                    </div>
                    <div className="text-[11px] text-text-secondary mt-0.5">
                      {req.requesterName} &bull; {req.date}
                    </div>
                  </div>

                  {/* Right side */}
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    {req.amount !== undefined && (
                      <span className="text-[12px] font-mono font-medium text-accent-gold">
                        ${req.amount}
                      </span>
                    )}
                    <span className={`px-2 py-0.5 rounded-tag text-[10px] font-medium ${stCfg.pillBg} ${stCfg.pillText}`}>
                      {stCfg.label}
                    </span>
                  </div>

                  {/* Unread dot */}
                  {req.unread && !isActive && (
                    <div className="absolute top-3 right-3 w-1.5 h-1.5 rounded-full bg-accent-blue" />
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
          {filteredRequests.length === 0 && (
            <div className="text-center py-12 text-text-muted">
              <MessageCircle className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-[13px]">No requests found</p>
            </div>
          )}
        </motion.div>

        {/* Request Detail Panel */}
        <div className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            {selectedRequest ? (
              <motion.div
                key={selectedRequest.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
                className="bg-white border border-border-light rounded-card overflow-hidden"
              >
                {/* Status banner */}
                <div className={`h-1 ${statusConfig[selectedRequest.status].strip}`} />

                <div className="p-5">
                  {/* Detail Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h2 className="text-[20px] font-semibold text-text-primary">{selectedRequest.title}</h2>
                      <div className="flex items-center gap-2 mt-2">
                        <img
                          src={selectedRequest.requesterAvatar}
                          alt={selectedRequest.requesterName}
                          className="w-6 h-6 rounded-full object-cover"
                        />
                        <span className="text-[13px] text-text-primary">{selectedRequest.requesterName}</span>
                        <span className="text-[11px] text-text-muted">&bull;</span>
                        <span className="text-[11px] text-text-muted">{selectedRequest.date}</span>
                        <span className={`px-2 py-0.5 rounded-tag text-[10px] font-medium ${statusConfig[selectedRequest.status].pillBg} ${statusConfig[selectedRequest.status].pillText}`}>
                          {requestTypeConfig[selectedRequest.requestType].label}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedRequest(null)}
                      className="p-1 hover:bg-surface-overlay rounded-md transition-colors"
                    >
                      <X className="w-5 h-5 text-text-secondary" />
                    </button>
                  </div>

                  {/* Description */}
                  <p className="text-[13px] text-text-secondary leading-relaxed mb-4">
                    {selectedRequest.description}
                  </p>

                  {/* Amount */}
                  {selectedRequest.amount !== undefined && (
                    <div className="mb-5">
                      <span className="text-[24px] font-semibold text-accent-gold">
                        ${selectedRequest.amount.toFixed(2)}
                      </span>
                    </div>
                  )}

                  {/* Action Buttons (only for pending) */}
                  {selectedRequest.status === 'pending' && (
                    <motion.div
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ duration: 0.3, type: 'spring', stiffness: 300, damping: 24 }}
                      className="flex gap-3 mb-6"
                    >
                      <button
                        onClick={() => handleApprove(selectedRequest.id)}
                        className="flex-1 px-4 py-2.5 bg-accent-green text-white rounded-btn text-[13px] font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle className="w-4 h-4" />
                        Approve
                      </button>
                      <button
                        onClick={() => handleDecline(selectedRequest.id)}
                        className="flex-1 px-4 py-2.5 border border-accent-coral text-accent-coral rounded-btn text-[13px] font-medium hover:bg-accent-coral-soft transition-colors flex items-center justify-center gap-1.5"
                      >
                        <X className="w-4 h-4" />
                        Decline
                      </button>
                      <button className="flex-1 px-4 py-2.5 border border-accent-blue text-accent-blue rounded-btn text-[13px] font-medium hover:bg-accent-blue-soft transition-colors flex items-center justify-center gap-1.5">
                        <MessageCircle className="w-4 h-4" />
                        Ask for Info
                      </button>
                    </motion.div>
                  )}

                  {/* Comment Thread */}
                  <div className="border-t border-border-light pt-4">
                    <h3 className="text-[14px] font-semibold text-text-primary mb-3">Conversation</h3>
                    <div className="space-y-3 mb-4 max-h-[300px] overflow-y-auto">
                      <AnimatePresence>
                        {selectedRequest.comments.map((comment, cidx) => (
                          <motion.div
                            key={comment.id}
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.3, delay: cidx * 0.05 }}
                            className={`flex gap-2.5 ${comment.isParent ? '' : 'flex-row-reverse'}`}
                          >
                            <img
                              src={comment.authorAvatar}
                              alt={comment.authorName}
                              className="w-5 h-5 rounded-full object-cover flex-shrink-0 mt-0.5"
                            />
                            <div
                              className={`max-w-[80%] px-3 py-2 rounded-xl ${
                                comment.isParent
                                  ? 'bg-white border border-border-light rounded-tl-none'
                                  : 'bg-accent-blue-soft rounded-tr-none'
                              }`}
                            >
                              <div className="text-[11px] font-semibold text-text-primary mb-0.5">
                                {comment.authorName}
                              </div>
                              <div className="text-[13px] text-text-primary">{comment.text}</div>
                              <div className="text-[10px] text-text-muted mt-1">{comment.timestamp}</div>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                      {selectedRequest.comments.length === 0 && (
                        <p className="text-[12px] text-text-muted text-center py-4">No comments yet</p>
                      )}
                    </div>

                    {/* Comment Input */}
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={commentInput}
                        onChange={(e) => setCommentInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSendComment()}
                        placeholder="Type a message..."
                        className="flex-1 h-11 px-3 border border-border-light rounded-btn text-[13px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20 transition-all"
                      />
                      <button
                        onClick={handleSendComment}
                        disabled={!commentInput.trim()}
                        className="w-10 h-10 rounded-full bg-accent-blue text-white flex items-center justify-center hover:opacity-90 transition-opacity disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-20 text-text-muted"
              >
                <InboxIcon className="w-12 h-12 mb-4 opacity-20" />
                <p className="text-[14px] font-medium">Select a request to view details</p>
                <p className="text-[12px] mt-1">Click on any request from the list</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── New Request Modal ── */}
      <AnimatePresence>
        {showNewModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(26,26,26,0.4)' }}
            onClick={() => setShowNewModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 30 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-card p-6 w-full max-w-[520px] shadow-lg"
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-[20px] font-semibold text-text-primary">New Request</h2>
                <button
                  onClick={() => setShowNewModal(false)}
                  className="p-1 hover:bg-surface-overlay rounded-md transition-colors"
                >
                  <X className="w-5 h-5 text-text-secondary" />
                </button>
              </div>

              {/* Request Type */}
              <div className="mb-4">
                <label className="text-[12px] font-medium text-text-secondary mb-2 block">Request Type</label>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(requestTypeConfig) as RequestType[]).map((type) => {
                    const tc = requestTypeConfig[type];
                    const TIcon = tc.icon;
                    return (
                      <button
                        key={type}
                        onClick={() => setNewType(type)}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-btn text-[11px] font-medium border transition-all ${
                          newType === type
                            ? 'border-accent-blue bg-accent-blue-soft text-accent-blue'
                            : 'border-border-light text-text-secondary hover:bg-surface-overlay'
                        }`}
                      >
                        <TIcon className="w-3.5 h-3.5" />
                        {tc.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Title */}
              <div className="mb-4">
                <label className="text-[12px] font-medium text-text-secondary mb-1.5 block">What do you need?</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Brief title for your request"
                  className="w-full h-11 px-3 border border-border-light rounded-btn text-[13px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20 transition-all"
                />
              </div>

              {/* Amount (conditional) */}
              {(newType === 'money' || newType === 'purchase' || newType === 'travel' || newType === 'activity') && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mb-4"
                >
                  <label className="text-[12px] font-medium text-text-secondary mb-1.5 block">Amount ($)</label>
                  <input
                    type="number"
                    value={newAmount}
                    onChange={(e) => setNewAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full h-11 px-3 border border-border-light rounded-btn text-[13px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20 transition-all"
                  />
                </motion.div>
              )}

              {/* Description */}
              <div className="mb-4">
                <label className="text-[12px] font-medium text-text-secondary mb-1.5 block">Tell us more</label>
                <textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Add details to help with the decision..."
                  rows={3}
                  className="w-full px-3 py-2 border border-border-light rounded-btn text-[13px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/20 transition-all resize-none"
                />
              </div>

              {/* Parent selector */}
              <div className="mb-6">
                <label className="text-[12px] font-medium text-text-secondary mb-2 block">Ask</label>
                <div className="flex gap-2">
                  {familyMembers.filter((m) => m.role === 'parent').map((p) => (
                    <button
                      key={p.id}
                      className="flex items-center gap-1.5 px-3 py-2 border border-border-light rounded-tag text-[11px] text-text-secondary hover:bg-surface-overlay transition-colors"
                    >
                      <div className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: p.color }} />
                      {p.firstName}
                    </button>
                  ))}
                  <button className="flex items-center gap-1.5 px-3 py-2 border border-border-light rounded-tag text-[11px] text-text-secondary hover:bg-surface-overlay transition-colors">
                    Both
                  </button>
                </div>
              </div>

              <button
                onClick={handleNewRequest}
                className="w-full px-4 py-3 bg-accent-blue text-white rounded-btn text-[13px] font-medium hover:opacity-90 transition-opacity"
              >
                Send Request
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// Inbox icon for empty state
function InboxIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 13.5h3.86a2.25 2.25 0 012.012 1.244l.256.512a2.25 2.25 0 002.013 1.244h3.218a2.25 2.25 0 002.013-1.244l.256-.512a2.25 2.25 0 012.013-1.244h3.859m-19.5.338V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18v-4.162c0-.224-.034-.447-.1-.661L19.24 5.338a2.25 2.25 0 00-2.15-1.588H6.911a2.25 2.25 0 00-2.15 1.588L2.35 13.177a2.25 2.25 0 00-.1.661z" />
    </svg>
  );
}
