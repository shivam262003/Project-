import React, { useState, useEffect } from 'react';
import { Habit } from '../types';
import { CATEGORIES, COLOR_MAP, AVAILABLE_ICONS } from '../constants';
import HabitIcon from './HabitIcon';
import { X } from 'lucide-react';

interface HabitFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (habitData: { name: string; description: string; category: string; color: string; icon: string }) => void;
  editHabit?: Habit | null;
}

export default function HabitFormModal({ isOpen, onClose, onSave, editHabit }: HabitFormModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [color, setColor] = useState('sky');
  const [icon, setIcon] = useState('Smile');
  
  // Error handling
  const [error, setError] = useState('');

  // If we are editing, pre-populate values
  useEffect(() => {
    if (editHabit) {
      setName(editHabit.name);
      setDescription(editHabit.description);
      setCategory(editHabit.category);
      setColor(editHabit.color);
      setIcon(editHabit.icon);
    } else {
      // Clear inputs for new habits
      setName('');
      setDescription('');
      setCategory(CATEGORIES[0]);
      setColor('sky');
      setIcon('Smile');
    }
    setError('');
  }, [editHabit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Habit name is required');
      return;
    }
    if (name.length > 50) {
      setError('Habit name must be less than 50 characters');
      return;
    }
    onSave({
      name: name.trim(),
      description: description.trim(),
      category,
      color,
      icon,
    });
    onClose();
  };

  return (
    <div id="habit-form-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      {/* Modal Container */}
      <div 
        id="habit-form-modal-content"
        className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden transform transition-all animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
          <h2 id="modal-title" className="text-xl font-bold text-slate-900 dark:text-white">
            {editHabit ? 'Edit Habit' : 'Create New Habit'}
          </h2>
          <button
            id="close-modal-btn"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {error && (
            <div id="form-error-msg" className="p-3 text-sm text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 rounded-xl">
              {error}
            </div>
          )}

          {/* Name */}
          <div className="space-y-1.5">
            <label id="label-habit-name" htmlFor="habit-name" className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Habit Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="habit-name"
              type="text"
              placeholder="e.g. Morning Workout, Meditate, Read"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (e.target.value.trim()) setError('');
              }}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-transparent transition-all"
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label id="label-habit-desc" htmlFor="habit-desc" className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Description
            </label>
            <textarea
              id="habit-desc"
              placeholder="Describe your goal, cue, or reward..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-transparent transition-all resize-none"
            />
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <label id="label-habit-cat" htmlFor="habit-category" className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Category
            </label>
            <select
              id="habit-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500 dark:focus:ring-indigo-400 focus:border-transparent transition-all cursor-pointer"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Color Chooser */}
          <div className="space-y-2">
            <span id="label-habit-color" className="text-sm font-semibold text-slate-700 dark:text-slate-300 block">
              Color Theme
            </span>
            <div id="color-choices-grid" className="flex flex-wrap gap-3">
              {Object.keys(COLOR_MAP).map((colorKey) => {
                const style = COLOR_MAP[colorKey];
                const isSelected = color === colorKey;
                return (
                  <button
                    key={colorKey}
                    id={`color-choice-${colorKey}`}
                    type="button"
                    onClick={() => setColor(colorKey)}
                    className={`relative w-9 h-9 rounded-full flex items-center justify-center transition-all scale-100 hover:scale-105 active:scale-95 cursor-pointer ${style.fill}`}
                    aria-label={`Select ${colorKey} theme`}
                  >
                    {isSelected && (
                      <span className="absolute inset-0 rounded-full border-3 border-white dark:border-slate-900 flex items-center justify-center">
                        <span className="w-1.5 h-1.5 rounded-full bg-white dark:bg-slate-900" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Icon Selector */}
          <div className="space-y-2">
            <span id="label-habit-icon" className="text-sm font-semibold text-slate-700 dark:text-slate-300 block">
              Select Icon
            </span>
            <div id="icon-choices-grid" className="grid grid-cols-6 gap-2 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800/50">
              {AVAILABLE_ICONS.map((iconKey) => {
                const isSelected = icon === iconKey;
                const activeStyle = COLOR_MAP[color];
                return (
                  <button
                    key={iconKey}
                    id={`icon-choice-${iconKey}`}
                    type="button"
                    onClick={() => setIcon(iconKey)}
                    className={`h-11 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
                      isSelected
                        ? `${activeStyle.bg} ${activeStyle.text} border-2 border-transparent ring-2 ${activeStyle.ring}`
                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/50'
                    }`}
                    aria-label={`Select ${iconKey} icon`}
                  >
                    <HabitIcon name={iconKey} size={20} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer Buttons */}
          <div id="modal-footer-btns" className="flex items-center gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              id="cancel-form-btn"
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 font-semibold transition-colors cursor-pointer text-center"
            >
              Cancel
            </button>
            <button
              id="submit-form-btn"
              type="submit"
              className={`flex-1 px-4 py-3 rounded-xl font-semibold shadow-md/5 transition-all cursor-pointer text-center ${COLOR_MAP[color].accent}`}
            >
              {editHabit ? 'Save Changes' : 'Add Habit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
