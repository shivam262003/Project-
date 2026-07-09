export interface Habit {
  id: string;
  name: string;
  description: string;
  createdAt: string; // ISO String
  completedDates: string[]; // YYYY-MM-DD format
  color: string; // Tailwind color class key: 'rose', 'emerald', 'sky', 'amber', 'violet', 'indigo'
  icon: string; // Lucide icon name
  category: string; // 'Fitness' | 'Health' | 'Mind' | 'Finance' | 'Work' | 'Other'
}

export interface UserStats {
  totalCompletions: number;
  longestStreak: number; // overall longest streak across all habits
  currentStreak: number; // overall current streak
  completionRate: number; // total completions divided by total expected days (since habit creation)
}

export type Theme = 'light' | 'dark';

export type ActiveTab = 'habits' | 'calendar' | 'stats' | 'settings';
