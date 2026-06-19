import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import { useState } from 'react';

const spendingData = [
  { name: 'Dining Out', value: 35, color: '#E87A5D', amount: 421.58 },
  { name: 'Entertainment', value: 25, color: '#8E6BC9', amount: 301.13 },
  { name: 'Sports Gear', value: 20, color: '#4A7CFF', amount: 240.90 },
  { name: 'School Supplies', value: 15, color: '#D4A843', amount: 180.68 },
  { name: 'Other', value: 5, color: '#9E9E9E', amount: 60.22 },
];

const timeFilters = ['This Month', 'Last Month', 'This Year'];

export default function SpendingBreakdown() {
  const [activeFilter, setActiveFilter] = useState('This Month');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const totalSpent = spendingData.reduce((sum, item) => sum + item.amount, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
      className="bg-white border border-border-light rounded-card p-6 shadow-card hover:shadow-card-hover transition-shadow duration-250"
    >
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-semibold text-lg text-text-primary tracking-tight">Spending Breakdown</h2>
        <div className="relative">
          <select
            value={activeFilter}
            onChange={(e) => setActiveFilter(e.target.value)}
            className="appearance-none bg-white border border-border-light rounded-btn px-3 py-1.5 text-[13px] text-text-secondary cursor-pointer hover:bg-surface-overlay transition-colors pr-7"
          >
            {timeFilters.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
          <svg className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      <div className="flex flex-col items-center">
        {/* Donut Chart */}
        <div className="relative w-full flex items-center justify-center" style={{ height: 220 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={spendingData}
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={90}
                paddingAngle={2}
                dataKey="value"
                onMouseEnter={(_, index) => setActiveIndex(index)}
                onMouseLeave={() => setActiveIndex(null)}
                animationBegin={400}
                animationDuration={800}
                animationEasing="ease-out"
              >
                {spendingData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={entry.color}
                    stroke="none"
                    style={{
                      filter: activeIndex === index ? 'brightness(1.1)' : 'none',
                      transform: activeIndex === index ? 'scale(1.03)' : 'scale(1)',
                      transformOrigin: 'center',
                      transition: 'all 0.2s ease-in-out',
                    }}
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          {/* Center Label */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2, duration: 0.5 }}
            className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
          >
            <span className="text-lg font-semibold text-text-primary">
              ${totalSpent.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-[11px] text-text-secondary mt-0.5">Total Spent</span>
          </motion.div>
        </div>

        {/* Legend */}
        <div className="w-full grid grid-cols-2 gap-x-4 gap-y-2.5 mt-4">
          {spendingData.map((item, index) => (
            <motion.div
              key={item.name}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8 + index * 0.1, duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
              className="flex items-center gap-2"
            >
              <div
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-[13px] text-text-primary truncate">{item.name}</span>
              <span className="text-[13px] text-text-secondary ml-auto">{item.value}%</span>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
