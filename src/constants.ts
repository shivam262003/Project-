export interface ColorStyle {
  text: string;
  bg: string;
  bgHover: string;
  border: string;
  badge: string;
  accent: string;
  ring: string;
  textLight: string;
  fill: string;
}

export const COLOR_MAP: Record<string, ColorStyle> = {
  rose: {
    text: 'text-rose-600 dark:text-rose-400',
    bg: 'bg-rose-50 dark:bg-rose-950/20',
    bgHover: 'hover:bg-rose-100 dark:hover:bg-rose-950/40',
    border: 'border-rose-100 dark:border-rose-900/30',
    badge: 'bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 border border-rose-200/50 dark:border-rose-900/40',
    accent: 'bg-rose-600 hover:bg-rose-700 dark:bg-rose-500 dark:hover:bg-rose-600 text-white',
    ring: 'focus:ring-rose-500 dark:focus:ring-rose-400',
    textLight: 'text-rose-500 dark:text-rose-300/80',
    fill: 'bg-rose-600 dark:bg-rose-500'
  },
  emerald: {
    text: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-50 dark:bg-emerald-950/20',
    bgHover: 'hover:bg-emerald-100 dark:hover:bg-emerald-950/40',
    border: 'border-emerald-100 dark:border-emerald-900/30',
    badge: 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200/50 dark:border-emerald-900/40',
    accent: 'bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white',
    ring: 'focus:ring-emerald-500 dark:focus:ring-emerald-400',
    textLight: 'text-emerald-500 dark:text-emerald-300/80',
    fill: 'bg-emerald-600 dark:bg-emerald-500'
  },
  sky: {
    text: 'text-sky-600 dark:text-sky-400',
    bg: 'bg-sky-50 dark:bg-sky-950/20',
    bgHover: 'hover:bg-sky-100 dark:hover:bg-sky-950/40',
    border: 'border-sky-100 dark:border-sky-900/30',
    badge: 'bg-sky-50 dark:bg-sky-950/30 text-sky-700 dark:text-sky-300 border border-sky-200/50 dark:border-sky-900/40',
    accent: 'bg-sky-600 hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-600 text-white',
    ring: 'focus:ring-sky-500 dark:focus:ring-sky-400',
    textLight: 'text-sky-500 dark:text-sky-300/80',
    fill: 'bg-sky-600 dark:bg-sky-500'
  },
  amber: {
    text: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-amber-50 dark:bg-amber-950/20',
    bgHover: 'hover:bg-amber-100 dark:hover:bg-amber-950/40',
    border: 'border-amber-100 dark:border-amber-900/30',
    badge: 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border border-amber-200/50 dark:border-amber-900/40',
    accent: 'bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 text-white',
    ring: 'focus:ring-amber-500 dark:focus:ring-amber-400',
    textLight: 'text-amber-500 dark:text-amber-300/80',
    fill: 'bg-amber-600 dark:bg-amber-500'
  },
  violet: {
    text: 'text-violet-600 dark:text-violet-400',
    bg: 'bg-violet-50 dark:bg-violet-950/20',
    bgHover: 'hover:bg-violet-100 dark:hover:bg-violet-950/40',
    border: 'border-violet-100 dark:border-violet-900/30',
    badge: 'bg-violet-50 dark:bg-violet-950/30 text-violet-700 dark:text-violet-300 border border-violet-200/50 dark:border-violet-900/40',
    accent: 'bg-violet-600 hover:bg-violet-700 dark:bg-violet-500 dark:hover:bg-violet-600 text-white',
    ring: 'focus:ring-violet-500 dark:focus:ring-violet-400',
    textLight: 'text-violet-500 dark:text-violet-300/80',
    fill: 'bg-violet-600 dark:bg-violet-500'
  },
  indigo: {
    text: 'text-indigo-600 dark:text-indigo-400',
    bg: 'bg-indigo-50 dark:bg-indigo-950/20',
    bgHover: 'hover:bg-indigo-100 dark:hover:bg-indigo-950/40',
    border: 'border-indigo-100 dark:border-indigo-900/30',
    badge: 'bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 border border-indigo-200/50 dark:border-indigo-900/40',
    accent: 'bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white',
    ring: 'focus:ring-indigo-500 dark:focus:ring-indigo-400',
    textLight: 'text-indigo-500 dark:text-indigo-300/80',
    fill: 'bg-indigo-600 dark:bg-indigo-500'
  }
};

export const CATEGORIES = ['Fitness', 'Health', 'Mind', 'Learning', 'Work', 'Finance', 'Other'];

export const AVAILABLE_ICONS = [
  'Dumbbell',
  'GlassWater',
  'Brain',
  'Book',
  'Smile',
  'Heart',
  'Code',
  'Flame',
  'Activity',
  'Sparkles',
  'Coffee',
  'Music',
  'Compass',
  'Bicycle',
  'PenTool',
  'DollarSign'
];
