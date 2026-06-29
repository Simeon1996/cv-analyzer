export type ComponentStatus = 'excellent' | 'good' | 'fair' | 'poor' | 'missing';

export interface ComponentAnalysis {
  score: number;
  status: ComponentStatus;
  feedback: string;
}

export interface CVAnalysis {
  score: number;
  strengths: string[];
  improvements: string[];
  components: {
    contactInfo: ComponentAnalysis;
    professionalSummary: ComponentAnalysis;
    workExperience: ComponentAnalysis;
    education: ComponentAnalysis;
    skills: ComponentAnalysis;
    formatting: ComponentAnalysis;
    atsOptimization: ComponentAnalysis;
  };
}

export const COMPONENT_LABELS: Record<keyof CVAnalysis['components'], string> = {
  contactInfo: 'Contact Information',
  professionalSummary: 'Professional Summary',
  workExperience: 'Work Experience',
  education: 'Education',
  skills: 'Skills & Keywords',
  formatting: 'Formatting & Layout',
  atsOptimization: 'ATS Optimization',
};

export function getScoreColor(score: number): { text: string; stroke: string; bg: string } {
  if (score >= 80) return { text: 'text-emerald-500', stroke: '#10b981', bg: 'bg-emerald-500/10' };
  if (score >= 60) return { text: 'text-amber-500', stroke: '#f59e0b', bg: 'bg-amber-500/10' };
  return { text: 'text-red-500', stroke: '#ef4444', bg: 'bg-red-500/10' };
}

export function getScoreLabel(score: number): string {
  if (score >= 90) return 'Outstanding';
  if (score >= 80) return 'Excellent';
  if (score >= 70) return 'Good';
  if (score >= 60) return 'Fair';
  if (score >= 50) return 'Needs Work';
  return 'Major Revision Needed';
}

export function getStatusColor(status: ComponentStatus): string {
  switch (status) {
    case 'excellent': return 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50';
    case 'good': return 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50';
    case 'fair': return 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50';
    case 'poor': return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50';
    case 'missing': return 'text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800/50';
  }
}
