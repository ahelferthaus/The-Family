import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format, parseISO } from 'date-fns';
import { ShoppingCart, Gamepad2, Heart, UtensilsCrossed, Gift, TrendingUp } from 'lucide-react';
import { recentTransactions } from '@/data/mockData';

type FilterTab = 'All' | 'Spend' | 'Save' | 'Give';

const filterTabs: FilterTab[] = ['All', 'Spend', 'Save', 'Give'];

function getCategoryIcon(category: string) {
  switch (category) {
    case 'Entertainment': return Gamepad2;
    case 'Sports': return TrendingUp;
    case 'Allowance': return Gift;
    case 'Food': return UtensilsCrossed;
    case 'Groceries': return ShoppingCart;
    case 'Bonus': return Gift;
    case 'Give': return Heart;
    default: return ShoppingCart;
  }
}

function getCategoryColor(category: string): string {
  switch (category) {
    case 'Entertainment': return '#8E6BC9';
    case 'Sports': return '#4A7CFF';
    case 'Allowance': return '#4CAF7A';
    case 'Food': return '#E87A5D';
    case 'Groceries': return '#D4A843';
    case 'Bonus': return '#4CAF7A';
    case 'Give': return '#E87A5D';
    default: return '#9E9E9E';
  }
}

function getCategoryBg(category: string): string {
  switch (category) {
    case 'Entertainment': return '#F0EBF8';
    case 'Sports': return '#EBF0FF';
    case 'Allowance': return '#E8F5E9';
    case 'Food': return '#FDEBE6';
    case 'Groceries': return '#FDF6E3';
    case 'Bonus': return '#E8F5E9';
    case 'Give': return '#FDEBE6';
    default: return '#EFEFEF';
  }
}

export default function TransactionHistory() {
  const [activeFilter, setActiveFilter] = useState<FilterTab>('All');

  const filteredTransactions = recentTransactions.filter((t) => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Spend') return t.type === 'expense' && t.category !== 'Give';
    if (activeFilter === 'Save') return t.type === 'income';
    if (activeFilter === 'Give') return t.category === 'Give';
    return true;
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
      className="bg-white border border-border-light rounded-card p-6 shadow-card hover:shadow-card-hover transition-shadow duration-250"
    >
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-semibold text-lg text-text-primary tracking-tight">Transaction History</h2>
        <button className="text-[13px] text-accent-blue font-medium hover:underline transition-all">
          View All →
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 mb-4">
        {filterTabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveFilter(tab)}
            aria-pressed={activeFilter === tab}
            className={`px-3.5 py-1.5 rounded-tag text-[13px] font-medium transition-all duration-200 ${
              activeFilter === tab
                ? 'bg-bg-dark text-white'
                : 'border border-border-light text-text-secondary hover:bg-surface-overlay'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Transaction List */}
      <div className="min-h-[300px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeFilter}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-1"
          >
            {filteredTransactions.length === 0 && (
              <div className="py-12 text-center">
                <p className="text-[14px] font-medium text-text-primary">Nothing here yet</p>
                <p className="text-[12px] text-text-secondary mt-1">
                  {activeFilter === 'Give'
                    ? 'When someone gives, it shows up here — a nice moment to celebrate.'
                    : 'New activity will show up here as the week goes on.'}
                </p>
              </div>
            )}
            {filteredTransactions.map((transaction, index) => {
              const Icon = getCategoryIcon(transaction.category);
              const catColor = getCategoryColor(transaction.category);
              const catBg = getCategoryBg(transaction.category);
              const isExpense = transaction.type === 'expense';

              return (
                <motion.div
                  key={transaction.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    delay: index * 0.04,
                    duration: 0.4,
                    ease: [0.16, 1, 0.3, 1] as [number, number, number, number],
                  }}
                  className="flex items-center gap-3 py-3 px-2 rounded-btn hover:bg-surface-overlay transition-colors cursor-pointer"
                >
                  {/* Category Icon */}
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: catBg }}
                  >
                    <Icon className="w-4 h-4" style={{ color: catColor }} />
                  </div>

                  {/* Transaction Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] text-text-primary font-medium truncate">
                      {transaction.description}
                    </p>
                    <p className="text-[11px] text-text-secondary">{transaction.category}</p>
                  </div>

                  {/* Amount & Date */}
                  <div className="text-right flex-shrink-0">
                    <p className={`text-[13px] font-mono font-medium ${isExpense ? 'text-accent-coral' : 'text-accent-green'}`}>
                      {isExpense ? '-' : '+'}${Math.abs(transaction.amount).toFixed(2)}
                    </p>
                    <p className="text-[11px] text-text-muted">
                      {format(parseISO(transaction.date), 'MMM d')}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
