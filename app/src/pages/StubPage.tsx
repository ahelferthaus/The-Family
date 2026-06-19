import { motion } from 'framer-motion';
import {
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
} from 'lucide-react';

const iconMap: Record<string, React.ElementType> = {
  money: Wallet,
  goals: Target,
  school: GraduationCap,
  sports: Trophy,
  chores: CheckSquare,
  calendar: Calendar,
  college: BookOpen,
  requests: Inbox,
  meetings: Users,
  ai: Sparkles,
};

interface StubPageProps {
  title: string;
  description?: string;
  icon?: string;
}

export default function StubPage({ title, description, icon }: StubPageProps) {
  const IconComponent = icon && iconMap[icon] ? iconMap[icon] : Sparkles;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] }}
      className="flex flex-col items-center justify-center min-h-[60vh]"
    >
      <div className="bg-accent-blue-soft p-6 rounded-full mb-6">
        <IconComponent className="w-12 h-12 text-accent-blue" />
      </div>
      <h1 className="font-semibold text-2xl text-text-primary mb-2">{title}</h1>
      <p className="text-[13px] text-text-secondary text-center max-w-md">
        {description || 'This page is coming soon. Check back later for updates!'}
      </p>
    </motion.div>
  );
}
