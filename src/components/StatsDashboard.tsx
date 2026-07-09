import React from 'react';
import { Habit } from '../types';
import { COLOR_MAP } from '../constants';
import { calculateOverallStats, getHabitStats } from '../utils';
import HabitIcon from './HabitIcon';
import { Flame, Trophy, CheckCircle, TrendingUp, BarChart2, PieChart, Star, Compass } from 'lucide-react';

interface StatsDashboardProps {
  habits: Habit[];
}

export default function StatsDashboard({ habits }: StatsDashboardProps) {
  const overallStats = calculateOverallStats(habits);

  if (habits.length === 0) {
    return (
      <div id="stats-empty-state" className="flex flex-col items-center justify-center p-12 text-center bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs">
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
          <BarChart2 size={32} />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">No stats data yet</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm">
          Once you create habits and log completions, your productivity dashboard will activate.
        </p>
      </div>
    );
  }

  // Calculate stats per habit
  const habitStatsList = habits.map(habit => {
    const stats = getHabitStats(habit);
    return {
      habit,
      ...stats
    };
  });

  // Calculate category distribution
  const categoryCount: Record<string, { total: number; completed: number }> = {};
  habits.forEach(h => {
    if (!categoryCount[h.category]) {
      categoryCount[h.category] = { total: 0, completed: 0 };
    }
    categoryCount[h.category].total += 1;
    categoryCount[h.category].completed += h.completedDates.length;
  });

  const categoryStats = Object.entries(categoryCount).map(([name, counts]) => ({
    name,
    completions: counts.completed,
    percentage: Math.round((counts.completed / Math.max(1, overallStats.totalCompletions)) * 100),
  })).sort((a, b) => b.completions - a.completions);

  // Find habit with highest streak and highest rate
  const bestStreakHabit = [...habitStatsList].sort((a, b) => b.longestStreak - a.longestStreak)[0];
  const highestRateHabit = [...habitStatsList].sort((a, b) => b.completionRate - a.completionRate)[0];

  return (
    <div id="stats-dashboard-container" className="space-y-6">
      {/* Bento Grid Top Cards */}
      <div id="bento-stats-grid" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Completions */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 p-5 rounded-2xl shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle size={24} />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
              Total Check-ins
            </span>
            <span id="stat-total-completions" className="text-2xl font-black text-slate-900 dark:text-white mt-1 block">
              {overallStats.totalCompletions}
            </span>
          </div>
        </div>

        {/* Current Active Streak */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 p-5 rounded-2xl shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-orange-50 dark:bg-orange-950/20 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
            <Flame size={24} className="fill-orange-500/10" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
              Global Current Streak
            </span>
            <span id="stat-current-streak" className="text-2xl font-black text-slate-900 dark:text-white mt-1 block">
              {overallStats.currentStreak} <span className="text-xs font-normal text-slate-400">days</span>
            </span>
          </div>
        </div>

        {/* Longest Ever Streak */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 p-5 rounded-2xl shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-yellow-50 dark:bg-yellow-950/20 text-yellow-600 dark:text-yellow-400 flex items-center justify-center shrink-0">
            <Trophy size={24} className="fill-yellow-500/10" />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
              Global Longest Streak
            </span>
            <span id="stat-longest-streak" className="text-2xl font-black text-slate-900 dark:text-white mt-1 block">
              {overallStats.longestStreak} <span className="text-xs font-normal text-slate-400">days</span>
            </span>
          </div>
        </div>

        {/* Average Completion Rate */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 p-5 rounded-2xl shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
            <TrendingUp size={24} />
          </div>
          <div>
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
              Average consistency
            </span>
            <span id="stat-avg-consistency" className="text-2xl font-black text-slate-900 dark:text-white mt-1 block">
              {overallStats.completionRate}%
            </span>
          </div>
        </div>
      </div>

      {/* Main Stats Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Habit Completion Rates list */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <BarChart2 size={18} className="text-indigo-500" />
                Habit Consistency Strength
              </h3>
            </div>
            <div className="space-y-4">
              {habitStatsList.map(({ habit, completionRate }) => {
                const style = COLOR_MAP[habit.color] || COLOR_MAP.sky;
                return (
                  <div key={habit.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-300">
                        <HabitIcon name={habit.icon} className={style.text} size={16} />
                        <span>{habit.name}</span>
                      </div>
                      <span className="font-bold text-slate-900 dark:text-white">{completionRate}%</span>
                    </div>
                    {/* Bar background */}
                    <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      {/* Bar fill */}
                      <div
                        id={`bar-fill-${habit.id}`}
                        style={{ width: `${completionRate}%` }}
                        className={`h-full rounded-full transition-all duration-1000 ${style.fill}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Category Breakdown list */}
        <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-2xl p-6 shadow-xs">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-5">
            <PieChart size={18} className="text-indigo-500" />
            Completions by Category
          </h3>
          {categoryStats.length === 0 ? (
            <p className="text-sm text-slate-400">No categorised data.</p>
          ) : (
            <div className="space-y-4">
              {categoryStats.map(cat => (
                <div key={cat.name} className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-850 rounded-xl">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                      {cat.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-slate-850 dark:text-slate-200">
                      {cat.completions} check-ins
                    </span>
                    <span className="text-xs bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-md font-semibold">
                      {cat.percentage}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Hall of Fame Highlights / Insights */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-2xl p-6 shadow-xs">
        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-5">
          <Star size={18} className="text-yellow-500 fill-yellow-500/10" />
          Productivity Insights
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Consistency Champion */}
          {bestStreakHabit && (
            <div className="p-4 bg-yellow-50/50 dark:bg-yellow-950/10 border border-yellow-100 dark:border-yellow-900/30 rounded-2xl flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-yellow-100/50 dark:bg-yellow-950/40 text-yellow-600 dark:text-yellow-400 flex items-center justify-center shrink-0">
                <Trophy size={20} className="fill-yellow-500/10" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-yellow-600 dark:text-yellow-400 uppercase tracking-widest block">
                  Streak Leader
                </span>
                <span id="insight-champion-name" className="text-sm font-bold text-slate-900 dark:text-white mt-0.5 block">
                  {bestStreakHabit.habit.name}
                </span>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Holding the longest individual streak of <span className="font-semibold text-slate-800 dark:text-slate-200">{bestStreakHabit.longestStreak} days</span>. Phenomenal efforts!
                </p>
              </div>
            </div>
          )}

          {/* Highest Rate habit */}
          {highestRateHabit && (
            <div className="p-4 bg-indigo-50/50 dark:bg-indigo-950/10 border border-indigo-100 dark:border-indigo-900/30 rounded-2xl flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-100/50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <Compass size={20} />
              </div>
              <div>
                <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest block">
                  Most Consistent Habit
                </span>
                <span id="insight-consistent-name" className="text-sm font-bold text-slate-900 dark:text-white mt-0.5 block">
                  {highestRateHabit.habit.name}
                </span>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  This habit has the highest overall completion rate of <span className="font-semibold text-slate-800 dark:text-slate-200">{highestRateHabit.completionRate}%</span> since creation.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
