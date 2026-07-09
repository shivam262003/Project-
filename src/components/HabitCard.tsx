import React from 'react';
import { Habit } from '../types';
import { COLOR_MAP } from '../constants';
import { getLocalDateString, getHabitStats } from '../utils';
import HabitIcon from './HabitIcon';
import { Flame, Trophy, Edit, Trash2, CheckCircle2 } from 'lucide-react';

interface HabitCardProps {
  habit: Habit;
  onToggleComplete: (id: string, dateStr: string) => void;
  onEdit: (habit: Habit) => void;
  onDelete: (id: string) => void;
}

export const HabitCard: React.FC<HabitCardProps> = ({ habit, onToggleComplete, onEdit, onDelete }) => {
  const todayStr = getLocalDateString();
  const isCompletedToday = habit.completedDates.includes(todayStr);
  const colorStyle = COLOR_MAP[habit.color] || COLOR_MAP.sky;
  const stats = getHabitStats(habit);

  // Generate last 7 days for the mini history strip
  const getMiniHistory = () => {
    const list = [];
    const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = getLocalDateString(date);
      const isCompleted = habit.completedDates.includes(dateStr);
      const isToday = dateStr === todayStr;
      
      list.push({
        dateStr,
        dayName: weekdays[date.getDay()],
        dayNum: date.getDate(),
        isCompleted,
        isToday,
      });
    }
    return list;
  };

  const miniHistory = getMiniHistory();

  return (
    <div
      id={`habit-card-${habit.id}`}
      className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-6 shadow-xs hover:shadow-md dark:hover:shadow-black/25 transition-all duration-300 flex flex-col justify-between"
    >
      <div>
        {/* Card Header */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            {/* Icon Circle */}
            <div
              id={`habit-icon-container-${habit.id}`}
              className={`w-12 h-12 rounded-xl flex items-center justify-center transition-transform duration-200 hover:scale-105 ${colorStyle.bg} ${colorStyle.text}`}
            >
              <HabitIcon name={habit.icon} size={24} />
            </div>

            <div>
              <h3
                id={`habit-name-${habit.id}`}
                className="font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 transition-colors"
              >
                {habit.name}
              </h3>
              <span
                id={`habit-category-${habit.id}`}
                className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mt-0.5"
              >
                {habit.category}
              </span>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-1.5 opacity-80 md:opacity-0 md:group-hover:opacity-100 focus-within:opacity-100 hover:opacity-100 transition-all duration-200">
            <button
              id={`edit-habit-btn-${habit.id}`}
              onClick={() => onEdit(habit)}
              className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer"
              title="Edit Habit"
            >
              <Edit size={15} />
            </button>
            <button
              id={`delete-habit-btn-${habit.id}`}
              onClick={() => {
                if (confirm(`Are you sure you want to delete the habit "${habit.name}"?`)) {
                  onDelete(habit.id);
                }
              }}
              className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer"
              title="Delete Habit"
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>

        {/* Description */}
        {habit.description && (
          <p
            id={`habit-desc-${habit.id}`}
            className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-5 leading-relaxed"
          >
            {habit.description}
          </p>
        )}

        {/* Stats Summary Panel */}
        <div className="grid grid-cols-3 gap-3 p-3 bg-slate-50 dark:bg-slate-850 rounded-xl border border-slate-100/50 dark:border-slate-800/30 mb-5">
          {/* Current Streak */}
          <div className="flex flex-col items-center justify-center text-center">
            <div className="flex items-center gap-1">
              <Flame size={15} className={stats.currentStreak > 0 ? 'text-orange-500 fill-orange-500' : 'text-slate-400'} />
              <span id={`current-streak-${habit.id}`} className="text-sm font-bold text-slate-800 dark:text-slate-200">
                {stats.currentStreak}
              </span>
            </div>
            <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide mt-0.5">
              Streak
            </span>
          </div>

          {/* Longest Streak */}
          <div className="flex flex-col items-center justify-center text-center border-x border-slate-200/50 dark:border-slate-800/50">
            <div className="flex items-center gap-1">
              <Trophy size={14} className={stats.longestStreak > 0 ? 'text-yellow-500 fill-yellow-500/20' : 'text-slate-400'} />
              <span id={`longest-streak-${habit.id}`} className="text-sm font-bold text-slate-800 dark:text-slate-200">
                {stats.longestStreak}
              </span>
            </div>
            <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide mt-0.5">
              Longest
            </span>
          </div>

          {/* Completion Rate */}
          <div className="flex flex-col items-center justify-center text-center">
            <span id={`completion-rate-${habit.id}`} className="text-sm font-bold text-slate-800 dark:text-slate-200">
              {stats.completionRate}%
            </span>
            <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide mt-0.5">
              Rate
            </span>
          </div>
        </div>

        {/* Mini 7-Day History Strip */}
        <div className="mb-5">
          <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 mb-2.5 block uppercase tracking-wider">
            Last 7 Days
          </span>
          <div id={`mini-history-${habit.id}`} className="flex justify-between items-center gap-1 bg-slate-50/50 dark:bg-slate-850/50 p-2 rounded-xl">
            {miniHistory.map((day) => {
              const dayColor = day.isCompleted ? colorStyle.accent : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 dark:text-slate-500 border border-dashed border-slate-200 dark:border-slate-700/60';
              return (
                <button
                  key={day.dateStr}
                  id={`toggle-mini-day-${habit.id}-${day.dateStr}`}
                  onClick={() => onToggleComplete(habit.id, day.dateStr)}
                  className={`w-9 h-11 rounded-lg flex flex-col items-center justify-center transition-all cursor-pointer ${
                    day.isCompleted ? 'text-white' : ''
                  } ${dayColor} ${
                    day.isToday ? 'ring-2 ring-indigo-500 dark:ring-indigo-400 ring-offset-2 ring-offset-white dark:ring-offset-slate-900' : ''
                  }`}
                  title={`${day.isCompleted ? 'Completed' : 'Not completed'} on ${day.dateStr}`}
                >
                  <span className="text-[9px] font-bold uppercase tracking-wider opacity-80">
                    {day.dayName}
                  </span>
                  <span className="text-xs font-extrabold mt-0.5">
                    {day.dayNum}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Toggle Complete Button */}
      <button
        id={`toggle-complete-btn-${habit.id}`}
        onClick={() => onToggleComplete(habit.id, todayStr)}
        className={`w-full py-3.5 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs ${
          isCompletedToday
            ? 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200/85 dark:hover:bg-slate-750'
            : colorStyle.accent
        }`}
      >
        <CheckCircle2 size={18} className={isCompletedToday ? 'text-emerald-500' : ''} />
        {isCompletedToday ? 'Completed Today' : 'Mark as Completed'}
      </button>
    </div>
  );
};

export default HabitCard;
