import { motion } from 'framer-motion';
import { FileText, Download, ArrowUpRight, ArrowDownRight } from 'lucide-react';

const statementSummary = {
  month: 'December 2025',
  startingBalance: 3650.0,
  income: 650.0,
  expenses: 1204.5,
  endingBalance: 3845.32,
  topCategories: [
    { name: 'Dining Out', amount: 421.58 },
    { name: 'Entertainment', amount: 301.13 },
  ],
};

export default function MonthlyStatement() {
  const netChange = statementSummary.income - statementSummary.expenses;
  const isPositive = netChange >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
      className="bg-white border border-border-light rounded-card p-6 shadow-card hover:shadow-card-hover transition-shadow duration-250"
    >
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-accent-blue-soft flex items-center justify-center">
            <FileText className="w-4 h-4 text-accent-blue" />
          </div>
          <div>
            <h2 className="font-semibold text-lg text-text-primary tracking-tight">Monthly Statement</h2>
            <p className="text-[11px] text-text-secondary">{statementSummary.month}</p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Download statement"
          className="flex items-center gap-1.5 px-3 py-1.5 border border-border-light rounded-btn text-[13px] text-text-secondary hover:bg-surface-overlay transition-colors"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Download</span>
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <div className="p-3 rounded-btn bg-surface-overlay">
          <p className="text-[11px] text-text-secondary mb-1">Starting</p>
          <p className="text-[13px] font-mono font-medium text-text-primary">
            ${statementSummary.startingBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="p-3 rounded-btn bg-accent-green-soft/50">
          <p className="text-[11px] text-accent-green mb-1">Income</p>
          <p className="text-[13px] font-mono font-medium text-accent-green">
            +${statementSummary.income.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="p-3 rounded-btn bg-accent-coral-soft/50">
          <p className="text-[11px] text-accent-coral mb-1">Expenses</p>
          <p className="text-[13px] font-mono font-medium text-accent-coral">
            -${statementSummary.expenses.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="p-3 rounded-btn bg-accent-gold-soft/50">
          <p className="text-[11px] text-accent-gold mb-1">Ending</p>
          <p className="text-[13px] font-mono font-medium text-accent-gold">
            ${statementSummary.endingBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
        </div>
      </div>

      {/* Net Change */}
      <div className="flex items-center justify-between py-3 border-t border-border-light">
        <span className="text-[13px] text-text-secondary">Net Change</span>
        <div className="flex items-center gap-1">
          {isPositive ? (
            <ArrowUpRight className="w-3.5 h-3.5 text-accent-green" />
          ) : (
            <ArrowDownRight className="w-3.5 h-3.5 text-accent-coral" />
          )}
          <span className={`text-[13px] font-mono font-medium ${isPositive ? 'text-accent-green' : 'text-accent-coral'}`}>
            {isPositive ? '+' : '-'}${Math.abs(netChange).toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </span>
        </div>
      </div>

      {/* Top Categories */}
      <div className="pt-3 border-t border-border-light">
        <p className="text-[11px] text-text-secondary uppercase tracking-[0.05em] font-medium mb-2.5">Top Spending</p>
        <div className="space-y-2">
          {statementSummary.topCategories.map((cat) => (
            <div key={cat.name} className="flex items-center justify-between">
              <span className="text-[13px] text-text-primary">{cat.name}</span>
              <span className="text-[13px] font-mono text-text-secondary">
                ${cat.amount.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
