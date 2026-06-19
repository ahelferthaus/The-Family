import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { totalFamilySavings } from '@/data/mockData';

interface StatCardProps {
  label: string;
  value: string;
  color: string;
  trend?: string;
  trendUp?: boolean;
  delay: number;
  isNumeric?: boolean;
  numericValue?: number;
  prefix?: string;
}

function useCountUp(end: number, duration: number, delay: number) {
  const [count, setCount] = useState(0);
  const startTime = useRef<number | null>(null);
  const rafId = useRef<number>(0);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const animate = (timestamp: number) => {
        if (!startTime.current) startTime.current = timestamp;
        const progress = Math.min((timestamp - startTime.current) / (duration * 1000), 1);
        const eased = 1 - Math.pow(1 - progress, 3); // ease-out
        setCount(eased * end);
        if (progress < 1) {
          rafId.current = requestAnimationFrame(animate);
        }
      };
      rafId.current = requestAnimationFrame(animate);
    }, delay * 1000);

    return () => {
      clearTimeout(timeout);
      cancelAnimationFrame(rafId.current);
    };
  }, [end, duration, delay]);

  return count;
}

function StatCard({ label, value, color, trend, trendUp, delay, isNumeric, numericValue, prefix }: StatCardProps) {
  const count = useCountUp(isNumeric && numericValue ? numericValue : 0, 1, delay);

  const formatCount = () => {
    if (!isNumeric || numericValue === undefined) return value;
    if (label === 'SAVINGS GOALS') return `${Math.round(count)} Active`;
    return `${prefix || '$'}${count.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
      className="bg-white border border-border-light rounded-card p-5 shadow-card hover:shadow-card-hover transition-shadow duration-250"
    >
      <p className="text-[11px] text-text-secondary uppercase tracking-[0.05em] font-medium mb-2">{label}</p>
      <p className="text-2xl font-semibold" style={{ color }}>{formatCount()}</p>
      {trend && (
        <div className="flex items-center gap-1 mt-1.5">
          {trendUp ? (
            <TrendingUp className="w-3 h-3 text-accent-green" />
          ) : (
            <TrendingDown className="w-3 h-3 text-accent-coral" />
          )}
          <span className={`text-[11px] ${trendUp ? 'text-accent-green' : 'text-accent-coral'}`}>{trend}</span>
        </div>
      )}
    </motion.div>
  );
}

export default function SummaryCards() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <StatCard
        label="TOTAL BALANCE"
        value="$3,845.32"
        color="#D4A843"
        trend="+2.4% from last month"
        trendUp={true}
        delay={0.1}
        isNumeric
        numericValue={totalFamilySavings}
        prefix="$"
      />
      <StatCard
        label="SPENT THIS MONTH"
        value="$1,204.50"
        color="#E87A5D"
        trend="-8.2% from last month"
        trendUp={false}
        delay={0.2}
        isNumeric
        numericValue={1204.5}
        prefix="$"
      />
      <StatCard
        label="SAVINGS GOALS"
        value="4 Active"
        color="#4CAF7A"
        trend="On track"
        trendUp={true}
        delay={0.3}
        isNumeric
        numericValue={4}
      />
    </div>
  );
}
