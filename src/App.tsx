import React, { useState, useEffect } from 'react';
import { Habit, Theme, ActiveTab } from './types';
import { CATEGORIES } from './constants';
import { getLocalDateString, getSeedHabits, calculateOverallStats, getHabitStats } from './utils';
import HabitCard from './components/HabitCard';
import CalendarView from './components/CalendarView';
import StatsDashboard from './components/StatsDashboard';
import HabitFormModal from './components/HabitFormModal';
import HabitIcon from './components/HabitIcon';
import SettingsView from './components/SettingsView';
import { Plus, Flame, Moon, Sun, CheckCircle, Search, Calendar as CalendarIcon, BarChart2, CheckSquare, Sparkles, Settings } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function App() {
  // Load habits from localStorage, fallback to seed habits if brand new
  const [habits, setHabits] = useState<Habit[]>(() => {
    try {
      const saved = localStorage.getItem('daily_streak_habits');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Failed to parse habits from localStorage', e);
    }
    return getSeedHabits();
  });

  // Load theme (light by default)
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem('daily_streak_theme');
      if (saved === 'dark' || saved === 'light') {
        return saved;
      }
    } catch (e) {}
    return 'light';
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('habits');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // Modal controllers
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  // Sync habits to localStorage
  useEffect(() => {
    localStorage.setItem('daily_streak_habits', JSON.stringify(habits));
  }, [habits]);

  // Sync theme to DOM element class list & localStorage
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('daily_streak_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  // Trigger a minimalist celebration with confetti!
  const triggerCelebration = () => {
    // Elegant, crisp bursts of confetti to match the clean minimalist aesthetic
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#ec4899'],
    });

    // Left cannon
    setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.8 },
        colors: ['#4f46e5', '#06b6d4', '#10b981'],
      });
    }, 250);

    // Right cannon
    setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.8 },
        colors: ['#4f46e5', '#ec4899', '#f59e0b'],
      });
    }, 450);
  };

  // Toggle completion of a habit on a specific date
  const handleToggleComplete = (id: string, dateStr: string) => {
    setHabits(prevHabits => {
      const updated = prevHabits.map(habit => {
        if (habit.id === id) {
          const completedDates = [...habit.completedDates];
          const index = completedDates.indexOf(dateStr);
          if (index > -1) {
            completedDates.splice(index, 1); // Remove date
          } else {
            completedDates.push(dateStr); // Add date
          }
          return {
            ...habit,
            completedDates,
          };
        }
        return habit;
      });

      // Calculate completion before & after toggle to trigger celebratory confetti
      const wasAllCompletedBefore = prevHabits.length > 0 && prevHabits.every(h => h.completedDates.includes(dateStr));
      const isAllCompletedNow = updated.length > 0 && updated.every(h => h.completedDates.includes(dateStr));

      if (!wasAllCompletedBefore && isAllCompletedNow) {
        triggerCelebration();
      }

      return updated;
    });
  };

  // Delete habit
  const handleDeleteHabit = (id: string) => {
    setHabits(prev => prev.filter(h => h.id !== id));
  };

  // Open modal for editing
  const handleEditHabit = (habit: Habit) => {
    setEditingHabit(habit);
    setIsFormOpen(true);
  };

  // Save new or edited habit
  const handleSaveHabit = (habitData: { name: string; description: string; category: string; color: string; icon: string }) => {
    if (editingHabit) {
      // Edit mode
      setHabits(prev =>
        prev.map(h =>
          h.id === editingHabit.id
            ? {
                ...h,
                name: habitData.name,
                description: habitData.description,
                category: habitData.category,
                color: habitData.color,
                icon: habitData.icon,
              }
            : h
        )
      );
      setEditingHabit(null);
    } else {
      // Create mode
      const newHabit: Habit = {
        id: `habit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        name: habitData.name,
        description: habitData.description,
        createdAt: new Date().toISOString(),
        completedDates: [],
        color: habitData.color,
        icon: habitData.icon,
        category: habitData.category,
      };
      setHabits(prev => [newHabit, ...prev]);
    }
  };

  const handleImportHabits = (importedHabits: Habit[], strategy: 'merge' | 'overwrite') => {
    if (strategy === 'overwrite') {
      setHabits(importedHabits);
    } else {
      setHabits(prev => {
        const merged = [...prev];
        importedHabits.forEach(imported => {
          const existingIdx = merged.findIndex(h => h.id === imported.id);
          if (existingIdx > -1) {
            const combinedDates = Array.from(new Set([...merged[existingIdx].completedDates, ...imported.completedDates]));
            merged[existingIdx] = {
              ...merged[existingIdx],
              ...imported,
              completedDates: combinedDates
            };
          } else {
            merged.push(imported);
          }
        });
        return merged;
      });
    }
  };

  const handleResetAll = () => {
    setHabits([]);
  };

  const handleRestoreSeeds = () => {
    setHabits(getSeedHabits());
  };

  // Filtered habits
  const filteredHabits = habits.filter(habit => {
    const matchesSearch = habit.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          habit.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || habit.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Calculate stats
  const todayStr = getLocalDateString();
  const completedTodayCount = habits.filter(h => h.completedDates.includes(todayStr)).length;
  const totalHabitsCount = habits.length;
  const overallStats = calculateOverallStats(habits);

  return (
    <div id="app-root" className="flex flex-col md:flex-row min-h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 transition-colors duration-200">
      
      {/* 1. Desktop Left Sidebar - Clean Minimalism layout */}
      <aside id="desktop-sidebar" className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex-col p-6 hidden md:flex shrink-0 h-screen sticky top-0 justify-between">
        <div>
          {/* Brand Logo Section */}
          <div id="brand-logo" className="flex items-center gap-3 mb-10">
            <div className="w-8 h-8 bg-indigo-600 dark:bg-indigo-500 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-sm">
              D
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-900 dark:text-white">
              Daily Streak
            </span>
          </div>

          {/* Navigation - Sidebar layout */}
          <nav id="sidebar-nav" className="space-y-1">
            <button
              id="sidebar-link-habits"
              onClick={() => setActiveTab('habits')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg font-medium text-sm transition-colors cursor-pointer ${
                activeTab === 'habits'
                  ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <CheckSquare size={18} />
              Dashboard
            </button>
            
            <button
              id="sidebar-link-calendar"
              onClick={() => setActiveTab('calendar')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg font-medium text-sm transition-colors cursor-pointer ${
                activeTab === 'calendar'
                  ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <CalendarIcon size={18} />
              Calendar
            </button>

            <button
              id="sidebar-link-stats"
              onClick={() => setActiveTab('stats')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg font-medium text-sm transition-colors cursor-pointer ${
                activeTab === 'stats'
                  ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <BarChart2 size={18} />
              Statistics
            </button>

            <button
              id="sidebar-link-settings"
              onClick={() => setActiveTab('settings')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg font-medium text-sm transition-colors cursor-pointer ${
                activeTab === 'settings'
                  ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <Settings size={18} />
              Backup & Settings
            </button>
          </nav>
        </div>

        {/* Dynamic Focus Challenge widget inside Sidebar */}
        <div id="sidebar-focus-card" className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800/60 mt-auto">
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-semibold uppercase tracking-wider">
            Current Focus
          </p>
          <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
            {habits.length > 0 
              ? [...habits].map(h => ({ h, stats: getHabitStats(h) })).sort((a,b) => b.stats.currentStreak - a.stats.currentStreak)[0]?.h.name 
              : "30 Day Yoga Challenge"}
          </p>
          <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full mt-2.5 overflow-hidden">
            <div 
              style={{ width: `${habits.length > 0 ? Math.min(100, Math.max(15, (completedTodayCount / Math.max(1, totalHabitsCount)) * 100)) : 66.6}%` }}
              className="bg-indigo-500 h-full transition-all duration-500" 
            />
          </div>
        </div>
      </aside>

      {/* 2. Main Content Right Pane */}
      <main className="flex-1 flex flex-col min-w-0 min-h-screen pb-20 md:pb-0 overflow-y-auto">
        
        {/* Right Pane Header Area - Exactly matches template style */}
        <header id="main-header" className="h-20 flex items-center justify-between px-6 md:px-10 border-b border-slate-200 dark:border-slate-800/60 bg-white dark:bg-slate-900 sticky top-0 z-30 shrink-0">
          <div>
            <h2 id="welcome-msg" className="text-xl md:text-2xl font-semibold text-slate-900 dark:text-white">
              {(() => {
                const hour = new Date().getHours();
                const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
                return `${greeting}, Alex`;
              })()}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            {/* Theme Toggle Button */}
            <button
              id="theme-toggle-btn"
              onClick={toggleTheme}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors cursor-pointer h-10 w-10 flex items-center justify-center"
              title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            {/* Header Create Habit Action */}
            <button
              id="add-habit-header-btn"
              onClick={() => {
                setEditingHabit(null);
                setIsFormOpen(true);
              }}
              className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-100 dark:shadow-none cursor-pointer text-sm shrink-0"
            >
              <Plus size={18} />
              <span className="hidden sm:inline">Add New Habit</span>
              <span className="sm:hidden">Add</span>
            </button>

            {/* Avatar Badge matching mockup */}
            <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 border-2 border-white dark:border-slate-700 shadow-sm flex items-center justify-center text-sm font-bold text-slate-600 dark:text-slate-300">
              AL
            </div>
          </div>
        </header>

        {/* Scrollable container for viewport content */}
        <div id="content-viewport" className="flex-1 p-6 md:p-10 space-y-8 max-w-7xl w-full mx-auto">
          
          {/* Today's Checklist Header with Date */}
          {activeTab === 'habits' && (
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Today's Checklist</h3>
              <span className="text-sm text-slate-500 dark:text-slate-400">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
              </span>
            </div>
          )}

          {/* Today progress tracking banner */}
          {activeTab !== 'settings' && (
            <div id="quick-progress-banner" className="p-5 bg-gradient-to-r from-indigo-50 to-sky-50/50 dark:from-indigo-950/20 dark:to-sky-950/10 border border-indigo-100/50 dark:border-indigo-900/30 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
              <div className="flex items-center gap-3.5 text-center sm:text-left">
                <div className="w-10 h-10 rounded-xl bg-indigo-100/60 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <CheckCircle size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
                    {totalHabitsCount > 0
                      ? `You completed ${completedTodayCount} of ${totalHabitsCount} habits today!`
                      : 'Start your consistency journey today!'}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {totalHabitsCount > 0
                      ? completedTodayCount === totalHabitsCount
                        ? "Incredible, full consistency reached! All habits completed!"
                        : "Mark habits complete as you go to secure your streaks."
                      : "Create your very first habit to get started."}
                  </p>
                </div>
              </div>
              {totalHabitsCount > 0 && (
                <div className="w-full sm:w-48 bg-slate-200 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden shrink-0">
                  <div
                    style={{ width: `${(completedTodayCount / totalHabitsCount) * 100}%` }}
                    className="bg-indigo-600 dark:bg-indigo-500 h-full rounded-full transition-all duration-500"
                  />
                </div>
              )}
            </div>
          )}

          {/* Dynamic tabs representation */}
          {activeTab === 'habits' && (
            <div id="habits-tab-view" className="space-y-6">
              
              {/* Filtering Controls Panel */}
              <div id="filters-panel" className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 p-4 rounded-2xl shadow-xs">
                
                {/* Search */}
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    id="search-habits-input"
                    type="text"
                    placeholder="Search habits..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-transparent transition-all text-sm"
                  />
                </div>

                {/* Category selectors */}
                <div id="category-filter-capsules" className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
                  <button
                    id="filter-category-all"
                    onClick={() => setSelectedCategory('All')}
                    className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer shrink-0 ${
                      selectedCategory === 'All'
                        ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-750'
                    }`}
                  >
                    All
                  </button>
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat}
                      id={`filter-category-${cat.toLowerCase()}`}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer shrink-0 ${
                        selectedCategory === cat
                          ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-750'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

              </div>

              {/* Grid content */}
              {filteredHabits.length === 0 ? (
                <div id="habits-empty-state" className="flex flex-col items-center justify-center p-12 text-center bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-2xl shadow-xs">
                  <div className="w-16 h-16 rounded-2xl bg-slate-50 dark:bg-slate-850 text-slate-400 dark:text-slate-500 flex items-center justify-center mb-4">
                    <CheckSquare size={32} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">No habits match your filters</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-6">
                    {searchQuery || selectedCategory !== 'All'
                      ? "Try resetting filters or changing search query."
                      : "Create custom habit goals to trigger daily streak building metrics!"}
                  </p>
                  {(searchQuery || selectedCategory !== 'All') ? (
                    <button
                      id="clear-filters-btn"
                      onClick={() => {
                        setSearchQuery('');
                        setSelectedCategory('All');
                      }}
                      className="px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors font-semibold text-sm cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  ) : (
                    <button
                      id="create-first-habit-btn"
                      onClick={() => {
                        setEditingHabit(null);
                        setIsFormOpen(true);
                      }}
                      className="px-5 py-2.5 bg-indigo-600 dark:bg-indigo-500 text-white rounded-xl hover:bg-indigo-700 dark:hover:bg-indigo-600 shadow-md/5 transition-all font-bold text-sm cursor-pointer"
                    >
                      Create first Habit
                    </button>
                  )}
                </div>
              ) : (
                <div id="habits-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredHabits.map(habit => (
                    <HabitCard
                      key={habit.id}
                      habit={habit}
                      onToggleComplete={handleToggleComplete}
                      onEdit={handleEditHabit}
                      onDelete={handleDeleteHabit}
                    />
                  ))}
                </div>
              )}

            </div>
          )}

          {activeTab === 'calendar' && (
            <CalendarView
              habits={habits}
              onToggleComplete={handleToggleComplete}
            />
          )}

          {activeTab === 'stats' && (
            <StatsDashboard
              habits={habits}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              habits={habits}
              onImportHabits={handleImportHabits}
              onResetAll={handleResetAll}
              onRestoreSeeds={handleRestoreSeeds}
            />
          )}

        </div>

        {/* Global Footer info */}
        <footer id="app-footer" className="py-6 text-center text-xs font-semibold text-slate-400 dark:text-slate-500 border-t border-slate-200/50 dark:border-slate-850 shrink-0">
          <p>Daily Streak — Designed with Clean Minimalism</p>
          <p className="opacity-75 mt-1">All consistency data stored securely in local browser environment</p>
        </footer>
      </main>

      {/* 3. Bottom Mobile Tab Bar Dock (Only on small screens) */}
      <div id="mobile-tabs-dock" className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200/60 dark:border-slate-800/80 p-2 flex items-center justify-around shadow-lg">
        <button
          id="mobile-tab-habits"
          onClick={() => setActiveTab('habits')}
          className={`flex flex-col items-center gap-1 p-1.5 transition-all cursor-pointer ${
            activeTab === 'habits' ? 'text-indigo-600 dark:text-indigo-400 scale-105 font-bold' : 'text-slate-400 dark:text-slate-500'
          }`}
        >
          <CheckSquare size={20} />
          <span className="text-[10px]">Checklist</span>
        </button>
        <button
          id="mobile-tab-calendar"
          onClick={() => setActiveTab('calendar')}
          className={`flex flex-col items-center gap-1 p-1.5 transition-all cursor-pointer ${
            activeTab === 'calendar' ? 'text-indigo-600 dark:text-indigo-400 scale-105 font-bold' : 'text-slate-400 dark:text-slate-500'
          }`}
        >
          <CalendarIcon size={20} />
          <span className="text-[10px]">Calendar</span>
        </button>
        <button
          id="mobile-tab-stats"
          onClick={() => setActiveTab('stats')}
          className={`flex flex-col items-center gap-1 p-1.5 transition-all cursor-pointer ${
            activeTab === 'stats' ? 'text-indigo-600 dark:text-indigo-400 scale-105 font-bold' : 'text-slate-400 dark:text-slate-500'
          }`}
        >
          <BarChart2 size={20} />
          <span className="text-[10px]">Stats</span>
        </button>
        <button
          id="mobile-tab-settings"
          onClick={() => setActiveTab('settings')}
          className={`flex flex-col items-center gap-1 p-1.5 transition-all cursor-pointer ${
            activeTab === 'settings' ? 'text-indigo-600 dark:text-indigo-400 scale-105 font-bold' : 'text-slate-400 dark:text-slate-500'
          }`}
        >
          <Settings size={20} />
          <span className="text-[10px]">Backup</span>
        </button>
      </div>

      {/* Mobile Floating Plus button */}
      <button
        id="mobile-floating-add-btn"
        onClick={() => {
          setEditingHabit(null);
          setIsFormOpen(true);
        }}
        className="md:hidden fixed bottom-20 right-6 z-40 w-14 h-14 bg-indigo-600 dark:bg-indigo-500 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-indigo-750 transition-all cursor-pointer"
        aria-label="Add Habit"
      >
        <Plus size={26} />
      </button>

      {/* Habit Form Modal */}
      <HabitFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingHabit(null);
        }}
        onSave={handleSaveHabit}
        editHabit={editingHabit}
      />

    </div>
  );
}
