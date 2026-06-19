import { motion } from 'framer-motion';

interface ProgressBarProps {
  progress: number;
  color?: string;
  bgColor?: string;
  height?: number;
  delay?: number;
  label?: string;
  value?: string;
}

export default function ProgressBar({
  progress,
  color = '#4A7CFF',
  bgColor,
  height = 8,
  delay = 0.3,
  label,
  value,
}: ProgressBarProps) {
  const trackBg = bgColor || `${color}20`;
  const clampedProgress = Math.min(Math.max(progress, 0), 100);

  return (
    <div className="w-full">
      {(label || value) && (
        <div className="flex items-center justify-between mb-1.5">
          {label && <span className="text-[13px] text-text-primary">{label}</span>}
          {value && <span className="text-[13px] text-text-secondary">{value}</span>}
        </div>
      )}
      <div
        className="w-full rounded-tag overflow-hidden"
        style={{ height, backgroundColor: trackBg }}
      >
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${clampedProgress}%` }}
          transition={{ duration: 0.8, delay, ease: [0.4, 0, 0.2, 1] }}
          className="h-full rounded-tag"
          style={{ backgroundColor: color }}
        />
      </div>
    </div>
  );
}
