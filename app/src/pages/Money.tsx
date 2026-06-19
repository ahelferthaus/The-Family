import { motion } from 'framer-motion';
import SummaryCards from '@/components/money/SummaryCards';
import SpendingBreakdown from '@/components/money/SpendingBreakdown';
import TransactionHistory from '@/components/money/TransactionHistory';
import SavingsGoalsSection from '@/components/money/SavingsGoalsSection';
import AllowanceBudgets from '@/components/money/AllowanceBudgets';
import MonthlyStatement from '@/components/money/MonthlyStatement';

export default function Money() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
      >
        <h1 className="font-semibold text-[28px] text-text-primary tracking-[-0.02em] leading-tight">
          Money & Allowance
        </h1>
        <p className="text-[13px] text-text-secondary mt-1">
          Track spending, savings, and goals
        </p>
      </motion.div>

      {/* Summary Bar */}
      <SummaryCards />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left Column - wider */}
        <div className="lg:col-span-3 space-y-6">
          <SpendingBreakdown />
          <TransactionHistory />
        </div>

        {/* Right Column - narrower */}
        <div className="lg:col-span-2 space-y-6">
          <SavingsGoalsSection />
          <AllowanceBudgets />
          <MonthlyStatement />
        </div>
      </div>
    </div>
  );
}
