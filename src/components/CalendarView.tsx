import React, { useState } from 'react';
import { Habit } from '../types';
import { COLOR_MAP } from '../constants';
import { getLocalDateString } from '../utils';
import HabitIcon from './HabitIcon';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Info } from 'lucide-react';

interface CalendarViewProps {
  habits: Habit[];
  onToggleComplete: (id: string, dateStr: string) => void;
}

export default function CalendarView({ habits, onToggleComplete }: CalendarViewProps) {
  const [selectedHabitId, setSelectedHabitId] = useState<string>('all');
  const [currentDate, setCurrentDate] = useState<Date>(new Date());

  if (habits.length === 0) {
    return (
      <div id="calendar-empty-state" className="flex flex-col items-center justify-center p-12 text-center bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs">
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
          <CalendarIcon size={32} />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">No calendar data yet</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-4">
          Create some habits first, and they will appear on the calendar.
        </p>
      </div>
    );
  }

  // Calculate month values
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // First day of the month
  const firstDayOfMonth = new Date(year, month, 1);
  const startDayOfWeek = firstDayOfMonth.getDay(); // 0 is Sunday, 1 is Monday...

  // Total days in month
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();

  // Create array of days
  const daysArray = [];
  for (let i = 1; i <= totalDaysInMonth; i++) {
    daysArray.push(i);
  }

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const selectedHabit = habits.find(h => h.id === selectedHabitId);
  const colorStyle = selectedHabit ? (COLOR_MAP[selectedHabit.color] || COLOR_MAP.sky) : COLOR_MAP.emerald;

  // Render cell helper
  const renderCalendarCell = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const todayStr = getLocalDateString();
    const isToday = dateStr === todayStr;

    if (selectedHabitId === 'all') {
      // Find completion rate for this day
      const completedHabitsForDay = habits.filter(h => h.completedDates.includes(dateStr));
      const completionRatio = habits.length > 0 ? completedHabitsForDay.length / habits.length : 0;
      
      // Select green shades based on ratio (GitHub-style)
      let cellBg = 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-750';
      let titleTooltip = `No completions on ${dateStr}`;

      if (completionRatio > 0 && completionRatio <= 0.25) {
        cellBg = 'bg-emerald-100/50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/10';
        titleTooltip = `Completed ${completedHabitsForDay.length}/${habits.length} habits on ${dateStr}`;
      } else if (completionRatio > 0.25 && completionRatio <= 0.5) {
        cellBg = 'bg-emerald-200/60 dark:bg-emerald-900/30 text-emerald-900 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-900/50';
        titleTooltip = `Completed ${completedHabitsForDay.length}/${habits.length} habits on ${dateStr}`;
      } else if (completionRatio > 0.5 && completionRatio <= 0.75) {
        cellBg = 'bg-emerald-350 dark:bg-emerald-800 text-emerald-950 dark:text-emerald-100 hover:bg-emerald-400/80';
        titleTooltip = `Completed ${completedHabitsForDay.length}/${habits.length} habits on ${dateStr}`;
      } else if (completionRatio > 0.75) {
        cellBg = 'bg-emerald-500 text-white hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-700';
        titleTooltip = `All habits completed on ${dateStr}!`;
      }

      return (
        <div
          key={`day-${day}`}
          id={`cal-cell-${dateStr}`}
          className={`h-14 sm:h-16 border border-slate-100 dark:border-slate-800/50 rounded-xl flex flex-col items-center justify-between p-1.5 sm:p-2 font-semibold transition-all relative ${cellBg} ${
            isToday ? 'ring-2 ring-indigo-500 dark:ring-indigo-400 ring-offset-2 ring-offset-white dark:ring-offset-slate-900' : ''
          }`}
          title={titleTooltip}
        >
          <span className="text-xs text-slate-400 dark:text-slate-500 self-start">{day}</span>
          <div className="flex flex-wrap gap-0.5 max-w-full justify-center pb-0.5">
            {completedHabitsForDay.map(h => {
              const hStyle = COLOR_MAP[h.color] || COLOR_MAP.sky;
              return (
                <span
                  key={h.id}
                  className={`w-1.5 h-1.5 rounded-full ${hStyle.fill}`}
                  title={h.name}
                />
              );
            })}
          </div>
        </div>
      );
    } else {
      // Specific habit selection calendar
      const isCompleted = selectedHabit?.completedDates.includes(dateStr);
      const isFuture = new Date(dateStr) > new Date(todayStr);

      let cellBg = 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-750 cursor-pointer';
      
      if (isCompleted) {
        cellBg = `${colorStyle.accent} text-white cursor-pointer`;
      } else if (isFuture) {
        cellBg = 'bg-slate-100/40 dark:bg-slate-800/40 text-slate-300 dark:text-slate-600 cursor-not-allowed';
      }

      return (
        <button
          key={`day-${day}`}
          id={`cal-cell-${dateStr}`}
          onClick={() => {
            if (!isFuture && selectedHabitId !== 'all') {
              onToggleComplete(selectedHabitId, dateStr);
            }
          }}
          disabled={isFuture}
          className={`h-14 sm:h-16 border border-slate-100 dark:border-slate-800/50 rounded-xl flex flex-col items-center justify-between p-1.5 sm:p-2 font-semibold transition-all relative ${cellBg} ${
            isToday ? 'ring-2 ring-indigo-500 dark:ring-indigo-400 ring-offset-2 ring-offset-white dark:ring-offset-slate-900' : ''
          }`}
          title={isCompleted ? `Completed on ${dateStr}` : `Click to toggle completion for ${dateStr}`}
        >
          <span className={`text-xs ${isCompleted ? 'text-white' : 'text-slate-400 dark:text-slate-500'} self-start`}>
            {day}
          </span>
          {isCompleted && (
            <span className="text-[10px] uppercase font-bold self-center pb-1 select-none">DONE</span>
          )}
        </button>
      );
    }
  };

  return (
    <div id="calendar-view-container" className="space-y-6">
      {/* Selector and Controls Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-2xl shadow-xs">
        {/* Habit Selector Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            id="tab-habit-all"
            onClick={() => setSelectedHabitId('all')}
            className={`px-4 py-2 text-sm font-semibold rounded-xl transition-all cursor-pointer ${
              selectedHabitId === 'all'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            All Habits
          </button>
          {habits.map(h => {
            const hStyle = COLOR_MAP[h.color] || COLOR_MAP.sky;
            const isSelected = selectedHabitId === h.id;
            return (
              <button
                key={h.id}
                id={`tab-habit-${h.id}`}
                onClick={() => setSelectedHabitId(h.id)}
                className={`px-4 py-2 text-sm font-semibold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                  isSelected
                    ? `${hStyle.bg} ${hStyle.text} border border-transparent ring-2 ${hStyle.ring}`
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <HabitIcon name={h.icon} size={15} />
                {h.name}
              </button>
            );
          })}
        </div>

        {/* Date Toggles */}
        <div className="flex items-center justify-between md:justify-end gap-3">
          <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-850 p-1 rounded-xl border border-slate-100 dark:border-slate-800">
            <button
              id="prev-month-btn"
              onClick={handlePrevMonth}
              className="p-2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 rounded-lg hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              id="today-month-btn"
              onClick={handleToday}
              className="px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Today
            </button>
            <button
              id="next-month-btn"
              onClick={handleNextMonth}
              className="p-2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 rounded-lg hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Calendar Grid Board */}
      <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-850 rounded-2xl p-6 shadow-xs">
        <div className="text-center mb-6">
          <h2 id="calendar-header-title" className="text-lg font-bold text-slate-900 dark:text-white flex items-center justify-center gap-2">
            <CalendarIcon size={18} className="text-indigo-500" />
            {monthNames[month]} {year}
          </h2>
          {selectedHabitId !== 'all' && (
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 flex items-center justify-center gap-1">
              <Info size={12} />
              Click on past days of this month to toggle completions!
            </p>
          )}
        </div>

        {/* Month Calendar Grid */}
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2 text-center">
          {/* Weekday Labels */}
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider py-1.5">
              {d}
            </div>
          ))}

          {/* Blank cells for start offset */}
          {Array.from({ length: startDayOfWeek }).map((_, index) => (
            <div key={`empty-${index}`} className="h-14 sm:h-16 rounded-xl bg-slate-50/20 dark:bg-slate-850/10 border border-transparent" />
          ))}

          {/* Real day cells */}
          {daysArray.map((day) => renderCalendarCell(day))}
        </div>
      </div>

      {/* Grid Legend description for overall view */}
      {selectedHabitId === 'all' && (
        <div id="calendar-legend" className="flex items-center justify-end gap-2.5 px-4 text-xs font-medium text-slate-400 dark:text-slate-500">
          <span>Less active</span>
          <div className="flex gap-1">
            <span className="w-3.5 h-3.5 rounded-xs bg-slate-100 dark:bg-slate-800" />
            <span className="w-3.5 h-3.5 rounded-xs bg-emerald-100 dark:bg-emerald-950/20" />
            <span className="w-3.5 h-3.5 rounded-xs bg-emerald-200 dark:bg-emerald-900/30" />
            <span className="w-3.5 h-3.5 rounded-xs bg-emerald-350 dark:bg-emerald-700/50" />
            <span className="w-3.5 h-3.5 rounded-xs bg-emerald-500 dark:bg-emerald-600" />
          </div>
          <span>More active</span>
        </div>
      )}
    </div>
  );
}
