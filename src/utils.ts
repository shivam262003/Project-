import { Habit } from './types';

// Get local date string in YYYY-MM-DD format, safely ignoring timezone shifting
export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Safely convert date string (YYYY-MM-DD) to a standard readable string (e.g. "Jul 8, 2026")
export function formatReadableDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  // Using UTC to avoid timezone shift during display
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC'
  });
}

// Calculate current and longest streak for a habit
export function calculateStreaks(completedDates: string[]): { currentStreak: number; longestStreak: number } {
  if (!completedDates || completedDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  // Deduplicate and sort dates ascending (earliest to latest)
  const uniqueSortedDates = Array.from(new Set(completedDates)).sort();

  let longestStreak = 0;
  let currentStreak = 0;
  let tempStreak = 0;
  let prevTime: number | null = null;

  const oneDayMs = 24 * 60 * 60 * 1000;

  // Calculate longest streak
  for (let i = 0; i < uniqueSortedDates.length; i++) {
    const parts = uniqueSortedDates[i].split('-').map(Number);
    // Use UTC to avoid timezone DST mismatch
    const currentMs = Date.UTC(parts[0], parts[1] - 1, parts[2]);

    if (prevTime === null) {
      tempStreak = 1;
    } else {
      const diffMs = currentMs - prevTime;
      const diffDays = Math.round(diffMs / oneDayMs);

      if (diffDays === 1) {
        tempStreak++;
      } else if (diffDays > 1) {
        tempStreak = 1;
      }
      // diffDays === 0 is ignored (already deduplicated but safe check)
    }

    if (tempStreak > longestStreak) {
      longestStreak = tempStreak;
    }

    prevTime = currentMs;
  }

  // Calculate current streak
  const todayStr = getLocalDateString();
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterdayStr = getLocalDateString(yesterdayDate);

  const completedToday = uniqueSortedDates.includes(todayStr);
  const completedYesterday = uniqueSortedDates.includes(yesterdayStr);

  if (completedToday || completedYesterday) {
    let streakCount = 1;
    let idx = uniqueSortedDates.length - 1;

    while (idx > 0) {
      const p1 = uniqueSortedDates[idx].split('-').map(Number);
      const p2 = uniqueSortedDates[idx - 1].split('-').map(Number);
      
      const t1 = Date.UTC(p1[0], p1[1] - 1, p1[2]);
      const t2 = Date.UTC(p2[0], p2[1] - 1, p2[2]);
      
      const diffDays = Math.round((t1 - t2) / oneDayMs);

      if (diffDays === 1) {
        streakCount++;
        idx--;
      } else if (diffDays === 0) {
        idx--;
      } else {
        break;
      }
    }
    currentStreak = streakCount;
  } else {
    currentStreak = 0;
  }

  return { currentStreak, longestStreak };
}

// Generate the completion rate, total days active, and other stats for a single habit
export function getHabitStats(habit: Habit) {
  const totalCompletions = habit.completedDates.length;
  const { currentStreak, longestStreak } = calculateStreaks(habit.completedDates);

  // Days active is the time between creation date and today
  const creationParts = habit.createdAt.split('T')[0].split('-').map(Number);
  const creationDateMs = Date.UTC(creationParts[0], creationParts[1] - 1, creationParts[2]);
  
  const todayParts = getLocalDateString().split('-').map(Number);
  const todayMs = Date.UTC(todayParts[0], todayParts[1] - 1, todayParts[2]);

  const diffMs = todayMs - creationDateMs;
  const totalDays = Math.max(1, Math.round(diffMs / (24 * 60 * 60 * 1000)) + 1);

  const completionRate = Math.min(100, Math.round((totalCompletions / totalDays) * 100));

  return {
    totalCompletions,
    currentStreak,
    longestStreak,
    completionRate,
    totalDays,
  };
}

// Calculate collective user statistics
export function calculateOverallStats(habits: Habit[]) {
  if (habits.length === 0) {
    return {
      totalCompletions: 0,
      longestStreak: 0,
      currentStreak: 0,
      completionRate: 0,
    };
  }

  let totalCompletions = 0;
  let maxLongestStreak = 0;
  let maxCurrentStreak = 0;
  let weightedCompletionSum = 0;

  habits.forEach(habit => {
    const stats = getHabitStats(habit);
    totalCompletions += stats.totalCompletions;
    
    if (stats.longestStreak > maxLongestStreak) {
      maxLongestStreak = stats.longestStreak;
    }
    if (stats.currentStreak > maxCurrentStreak) {
      maxCurrentStreak = stats.currentStreak;
    }
    weightedCompletionSum += stats.completionRate;
  });

  const completionRate = Math.round(weightedCompletionSum / habits.length);

  return {
    totalCompletions,
    longestStreak: maxLongestStreak,
    currentStreak: maxCurrentStreak,
    completionRate,
  };
}

// Seed mock data for rich visuals on first launch
export function getSeedHabits(): Habit[] {
  const d = new Date();
  const getPastDateStr = (daysAgo: number) => {
    const past = new Date();
    past.setDate(d.getDate() - daysAgo);
    return getLocalDateString(past);
  };

  const habit1CreatedAt = new Date();
  habit1CreatedAt.setDate(d.getDate() - 14);

  const habit2CreatedAt = new Date();
  habit2CreatedAt.setDate(d.getDate() - 10);

  const habit3CreatedAt = new Date();
  habit3CreatedAt.setDate(d.getDate() - 5);

  return [
    {
      id: 'mock-1',
      name: 'Drink 3L Water',
      description: 'Stay hydrated throughout the day by drinking water in intervals.',
      createdAt: habit1CreatedAt.toISOString(),
      // 14 days ago to today, missing a couple of days to make stats realistic
      completedDates: [
        getPastDateStr(14),
        getPastDateStr(13),
        getPastDateStr(12),
        getPastDateStr(11),
        // Missed day 10
        getPastDateStr(9),
        getPastDateStr(8),
        getPastDateStr(7),
        getPastDateStr(6),
        getPastDateStr(5),
        getPastDateStr(4),
        getPastDateStr(3),
        getPastDateStr(2),
        getPastDateStr(1),
        getPastDateStr(0),
      ],
      color: 'sky',
      icon: 'GlassWater',
      category: 'Health',
    },
    {
      id: 'mock-2',
      name: 'Morning Meditation',
      description: '10 minutes of silent breathing and mindfulness to start the day calm.',
      createdAt: habit2CreatedAt.toISOString(),
      completedDates: [
        getPastDateStr(9),
        getPastDateStr(8),
        getPastDateStr(7),
        // Missed day 6
        getPastDateStr(5),
        getPastDateStr(4),
        getPastDateStr(3),
        getPastDateStr(2),
        getPastDateStr(1),
        getPastDateStr(0),
      ],
      color: 'violet',
      icon: 'Brain',
      category: 'Mind',
    },
    {
      id: 'mock-3',
      name: 'Read 15 Pages',
      description: 'Read a non-fiction book to continuously acquire new ideas.',
      createdAt: habit3CreatedAt.toISOString(),
      completedDates: [
        getPastDateStr(4),
        getPastDateStr(3),
        getPastDateStr(2),
        getPastDateStr(1),
        getPastDateStr(0),
      ],
      color: 'amber',
      icon: 'Book',
      category: 'Learning',
    },
    {
      id: 'mock-4',
      name: 'Gym Workout',
      description: 'Strength training session focusing on progressive overload.',
      createdAt: habit3CreatedAt.toISOString(),
      completedDates: [
        getPastDateStr(4),
        getPastDateStr(2),
        getPastDateStr(1),
      ],
      color: 'rose',
      icon: 'Dumbbell',
      category: 'Fitness',
    }
  ];
}
