import React, { useState, useRef } from 'react';
import { Habit } from '../types';
import { Download, Upload, Database, Trash2, AlertTriangle, RefreshCw, FileJson, CheckCircle2, XCircle, Info } from 'lucide-react';

interface SettingsViewProps {
  habits: Habit[];
  onImportHabits: (importedHabits: Habit[], strategy: 'merge' | 'overwrite') => void;
  onResetAll: () => void;
  onRestoreSeeds: () => void;
}

export default function SettingsView({ habits, onImportHabits, onResetAll, onRestoreSeeds }: SettingsViewProps) {
  const [dragActive, setDragActive] = useState(false);
  const [importStatus, setImportStatus] = useState<{ type: 'success' | 'error' | null; message: string }>({ type: null, message: '' });
  const [parsedHabits, setParsedHabits] = useState<Habit[] | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Calculate local storage size estimate
  const getStorageSizeKB = () => {
    try {
      const habitsStr = localStorage.getItem('daily_streak_habits') || '[]';
      const themeStr = localStorage.getItem('daily_streak_theme') || '';
      const totalBytes = (habitsStr.length + themeStr.length) * 2; // UTF-16
      return (totalBytes / 1024).toFixed(2);
    } catch (e) {
      return '0.00';
    }
  };

  // Export habits as JSON file
  const handleExport = () => {
    try {
      const backupData = {
        app: 'Daily Streak',
        version: '1.0.0',
        exportedAt: new Date().toISOString(),
        habitsCount: habits.length,
        habits: habits,
      };

      const dataStr = JSON.stringify(backupData, null, 2);
      const blob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `daily-streak-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Export failed', error);
    }
  };

  // Validate imported JSON data structure
  const validateBackupData = (data: any): data is Habit[] => {
    let habitsArray: any[] = [];
    
    if (Array.isArray(data)) {
      habitsArray = data;
    } else if (data && typeof data === 'object' && Array.isArray(data.habits)) {
      habitsArray = data.habits;
    } else {
      return false;
    }

    // Validate structure of individual habits
    return habitsArray.every(item => {
      return (
        typeof item === 'object' &&
        item !== null &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        Array.isArray(item.completedDates) &&
        item.completedDates.every((d: any) => typeof d === 'string')
      );
    });
  };

  const handleFileProcess = (file: File) => {
    if (!file) return;

    if (file.type !== 'application/json' && !file.name.endsWith('.json')) {
      setImportStatus({
        type: 'error',
        message: 'Unsupported file type. Please upload a valid .json backup file.',
      });
      setParsedHabits(null);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const json = JSON.parse(text);
        
        let extractedHabits: Habit[] = [];
        if (Array.isArray(json)) {
          extractedHabits = json;
        } else if (json && typeof json === 'object' && Array.isArray(json.habits)) {
          extractedHabits = json.habits;
        }

        if (validateBackupData(json)) {
          setParsedHabits(extractedHabits);
          setImportStatus({
            type: 'success',
            message: `Successfully validated backup file containing ${extractedHabits.length} habits! Choose an import strategy below to complete.`,
          });
        } else {
          setImportStatus({
            type: 'error',
            message: 'Invalid backup file structure. Missing required habit keys.',
          });
          setParsedHabits(null);
        }
      } catch (err) {
        setImportStatus({
          type: 'error',
          message: 'Failed to parse JSON file. The backup file might be corrupted.',
        });
        setParsedHabits(null);
      }
    };
    reader.readAsText(file);
  };

  // Drag and Drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileProcess(e.target.files[0]);
    }
  };

  const triggerImport = (strategy: 'merge' | 'overwrite') => {
    if (!parsedHabits) return;
    onImportHabits(parsedHabits, strategy);
    setImportStatus({
      type: 'success',
      message: `Successfully imported ${parsedHabits.length} habits using the ${strategy} strategy!`,
    });
    setParsedHabits(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCancelImport = () => {
    setParsedHabits(null);
    setImportStatus({ type: null, message: '' });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div id="settings-view-container" className="space-y-8 max-w-3xl mx-auto">
      
      {/* Title section */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Backup & Restore</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Export your consistency milestones or restore data from a previous JSON backup.
        </p>
      </div>

      {/* Main Actions Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Export Data Box */}
        <div id="settings-export-card" className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <Download size={20} />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white">Export Backup</h4>
                <p className="text-xs text-slate-500">Save all current habits & progress</p>
              </div>
            </div>
            
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
              Downloads a valid JSON backup containing all your registered habits, configurations, and completion timelines. You can use this file to sync progress onto other devices or secure your habits against cache clearing.
            </p>

            <div className="bg-slate-50 dark:bg-slate-850 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800/60 mb-6 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Database size={13} /> Current Storage Occupancy:
              </span>
              <span className="text-xs font-mono font-bold text-slate-800 dark:text-slate-200">
                {getStorageSizeKB()} KB ({habits.length} habits)
              </span>
            </div>
          </div>

          <button
            id="settings-export-btn"
            onClick={handleExport}
            disabled={habits.length === 0}
            className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-sm transition-all shadow-xs cursor-pointer ${
              habits.length === 0
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-100/30 dark:shadow-none'
            }`}
          >
            <Download size={16} />
            <span>Export Data File</span>
          </button>
        </div>

        {/* Info & Restore Seed Card */}
        <div id="settings-info-card" className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-950/30 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
                <Info size={20} />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white">Sample Data</h4>
                <p className="text-xs text-slate-500">Seed templates or start fresh</p>
              </div>
            </div>

            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 leading-relaxed">
              If you are testing the app or want a guided introduction to daily streak building, you can restore our hand-crafted minimalist habit templates.
            </p>

            <div className="bg-teal-50/50 dark:bg-teal-950/10 p-4 rounded-xl border border-teal-100/50 dark:border-teal-900/30 mb-6 flex gap-2.5">
              <AlertTriangle className="text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" size={16} />
              <p className="text-xs text-teal-800 dark:text-teal-300 leading-relaxed font-medium">
                Restoring template data will pre-populate high-value habits across key domains (fitness, reading, meditation) with partial historical stats.
              </p>
            </div>
          </div>

          <button
            id="settings-restore-seed-btn"
            onClick={onRestoreSeeds}
            className="w-full flex items-center justify-center gap-2 border border-teal-200 dark:border-teal-800/80 bg-teal-50/30 dark:bg-teal-950/20 text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/40 px-4 py-2.5 rounded-xl font-bold text-sm transition-all cursor-pointer"
          >
            <RefreshCw size={16} />
            <span>Load Default Templates</span>
          </button>
        </div>

      </div>

      {/* Import Drag & Drop Zone */}
      <div id="settings-import-section" className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
        <h4 className="font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
          <Upload size={18} className="text-slate-400" />
          <span>Import Backup File</span>
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Upload a previously exported `.json` data backup file to restore your settings.
        </p>

        {/* Drag Drop Area */}
        {!parsedHabits ? (
          <div
            id="import-drag-drop-zone"
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center ${
              dragActive
                ? 'border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/20'
                : 'border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-900 hover:bg-slate-50/50 dark:hover:bg-slate-850/30'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileSelect}
              className="hidden"
            />
            <FileJson size={36} className="text-slate-400 dark:text-slate-500 mb-3" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Drag and drop backup file here or <span className="text-indigo-600 dark:text-indigo-400 hover:underline">browse files</span>
            </p>
            <p className="text-xs text-slate-400 mt-1">Supports exported JSON backups (.json)</p>
          </div>
        ) : (
          <div className="bg-indigo-50/30 dark:bg-indigo-950/10 border border-indigo-100/50 dark:border-indigo-900/30 rounded-2xl p-5">
            <div className="flex items-start gap-3 mb-5">
              <CheckCircle2 size={18} className="text-indigo-600 dark:text-indigo-400 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-bold text-slate-950 dark:text-white">Backup File Verified</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                  The data integrity check passed successfully. It contains <span className="font-bold text-indigo-600 dark:text-indigo-400">{parsedHabits.length} habits</span> and associated completions. Choose how you want to load this backup below:
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                id="import-merge-btn"
                onClick={() => triggerImport('merge')}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
              >
                Merge & Combine
              </button>
              <button
                id="import-overwrite-btn"
                onClick={() => triggerImport('overwrite')}
                className="flex-1 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 font-bold text-sm px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
              >
                Overwrite Current Data
              </button>
              <button
                id="import-cancel-btn"
                onClick={handleCancelImport}
                className="px-4 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-300 font-bold text-sm rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Feedback Messages */}
        {importStatus.type && !parsedHabits && (
          <div className={`mt-4 p-4 rounded-xl border flex gap-3 ${
            importStatus.type === 'success'
              ? 'bg-emerald-50/50 dark:bg-emerald-950/10 border-emerald-100/50 dark:border-emerald-900/30 text-emerald-800 dark:text-emerald-300'
              : 'bg-rose-50/50 dark:bg-rose-950/10 border-rose-100/50 dark:border-rose-900/30 text-rose-800 dark:text-rose-300'
          }`}>
            {importStatus.type === 'success' ? (
              <CheckCircle2 size={16} className="shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <XCircle size={16} className="shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
            )}
            <p className="text-xs font-semibold leading-relaxed">{importStatus.message}</p>
          </div>
        )}

      </div>

      {/* Danger Zone */}
      <div id="settings-danger-section" className="bg-white dark:bg-slate-900 border border-rose-100 dark:border-rose-950/30 rounded-2xl p-6 shadow-xs">
        <h4 className="font-bold text-rose-600 dark:text-rose-400 mb-2 flex items-center gap-2">
          <AlertTriangle size={18} />
          <span>Danger Zone</span>
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Irreversible maintenance tasks. Please operate with absolute caution.
        </p>

        {!confirmReset ? (
          <button
            id="settings-wipe-data-btn"
            onClick={() => setConfirmReset(true)}
            className="flex items-center gap-2 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-450 px-4 py-2.5 rounded-xl font-bold text-sm transition-all border border-rose-150 dark:border-rose-900/50 cursor-pointer"
          >
            <Trash2 size={16} />
            <span>Wipe All Current Habits</span>
          </button>
        ) : (
          <div className="bg-rose-50/40 dark:bg-rose-950/10 border border-rose-200 dark:border-rose-900/40 p-4 rounded-xl">
            <p className="text-sm font-bold text-rose-800 dark:text-rose-300 mb-3 flex items-center gap-1.5">
              <AlertTriangle size={16} /> Are you absolutely sure?
            </p>
            <p className="text-xs text-rose-700 dark:text-rose-400 mb-4 leading-relaxed">
              This action will permanently delete all {habits.length} habits, streak configurations, and historical calendars. This operation cannot be undone. We recommend exporting a JSON backup before proceeding.
            </p>
            <div className="flex items-center gap-3">
              <button
                id="settings-wipe-data-confirm"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                  setImportStatus({ type: 'success', message: 'All habit configurations and streaking records have been deleted.' });
                }}
                className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors cursor-pointer"
              >
                Yes, delete all data
              </button>
              <button
                id="settings-wipe-data-cancel"
                onClick={() => setConfirmReset(false)}
                className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 font-bold text-xs px-4 py-2 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
