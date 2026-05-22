import type { QuestionCategory } from '../types/game';

export interface CategoryMeta {
  label: string;
  shortLabel: string;
  icon: string;
  color: string;
  bg: string;
  border: string;
}

export const CATEGORY_META: Record<QuestionCategory, CategoryMeta> = {
  'clinical-decisions': {
    label: 'Clinical Decisions',
    shortLabel: 'Clinical',
    icon: '🧠',
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
  },
  'patient-safety-risk': {
    label: 'Patient Safety',
    shortLabel: 'Safety',
    icon: '⚠️',
    color: 'text-orange-400',
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/30',
  },
  'leadership-escalation': {
    label: 'Leadership',
    shortLabel: 'Leadership',
    icon: '👥',
    color: 'text-purple-400',
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/30',
  },
  'infection-prevention-control': {
    label: 'Infection Control',
    shortLabel: 'IPC',
    icon: '🦠',
    color: 'text-green-400',
    bg: 'bg-green-500/10',
    border: 'border-green-500/30',
  },
  'clinical-data-calculations': {
    label: 'Clinical Data',
    shortLabel: 'Data',
    icon: '📊',
    color: 'text-teal-400',
    bg: 'bg-teal-500/10',
    border: 'border-teal-500/30',
  },
};
