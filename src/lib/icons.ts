import {
  AlertCircle,
  Award,
  BookCheck,
  BookOpen,
  Briefcase,
  Calculator,
  Brain,
  Dices,
  FileText,
  Flame,
  HelpCircle,
  PenLine,
  Receipt,
  Percent,
  Scale,
  Sparkles,
  Target,
  Timer,
  TrendingUp,
  Trophy,
  Zap,
  type LucideIcon,
} from 'lucide-react';

/**
 * Icons that data refers to by name (subjects.json, badges, stat cards).
 * Listed explicitly so the app ships only these, not all ~1,500 Lucide icons
 * (`import * as Icons` pulled in about 150 KB compressed).
 */
const ICONS: Record<string, LucideIcon> = {
  AlertCircle,
  Award,
  BookCheck,
  BookOpen,
  Briefcase,
  Calculator,
  Brain,
  Dices,
  FileText,
  Flame,
  HelpCircle,
  PenLine,
  Receipt,
  Percent,
  Scale,
  Sparkles,
  Target,
  Timer,
  TrendingUp,
  Trophy,
  Zap,
};

export const iconByName = (name: string, fallback: LucideIcon = HelpCircle): LucideIcon => ICONS[name] ?? fallback;
