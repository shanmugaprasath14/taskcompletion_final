import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  List,
  CalendarDays,
  BarChart3,
  Sun,
  Moon,
  SlidersHorizontal,
} from 'lucide-react';
import { TaskProvider, useTaskContext } from '@/context/TaskContext';
import { TaskForm } from '@/components/TaskForm';
import { TaskList } from '@/components/TaskList';
import { CalendarView } from '@/components/CalendarView';
import { Dashboard } from '@/components/Dashboard';
import { ExcelImportExport } from '@/components/ExcelImportExport';
import { useScheduler } from '@/hooks/useScheduler';
import { getTheme, setTheme as saveTheme } from '@/utils/storage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ViewMode, FilterStatus, Category, SortBy } from '@/types/task';
import { cn } from '@/lib/utils';

function AppContent() {
  const { state, dispatch } = useTaskContext();
  const [theme, setThemeState] = useState<'light' | 'dark'>('light');
  const [showFilters, setShowFilters] = useState(false);

  useScheduler(state.tasks);

  useEffect(() => {
    const t = getTheme();
    setThemeState(t);
    document.documentElement.classList.toggle('dark', t === 'dark');
  }, []);

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setThemeState(next);
    saveTheme(next);
  };

  const viewTabs: { mode: ViewMode; icon: React.ReactNode; label: string }[] = [
    { mode: 'list', icon: <List className="h-4 w-4" />, label: 'List' },
    { mode: 'calendar', icon: <CalendarDays className="h-4 w-4" />, label: 'Calendar' },
    { mode: 'dashboard', icon: <BarChart3 className="h-4 w-4" />, label: 'Dashboard' },
  ];

  return (
    <div className="min-h-screen bg-background transition-colors">
      <div className="mx-auto max-w-5xl px-4 py-6 md:py-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground tracking-tight">
              TaskFlow
            </h1>
            <p className="text-muted-foreground text-sm mt-1">Organize your day, amplify your productivity</p>
          </div>
          <div className="flex items-center gap-2">
            <ExcelImportExport />
            <Button variant="ghost" size="icon" onClick={toggleTheme}>
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </Button>
            <TaskForm />
          </div>
        </motion.div>

        {/* View Tabs */}
        <div className="flex items-center gap-1 mb-6 rounded-lg bg-muted p-1 w-fit">
          {viewTabs.map((tab) => (
            <button
              key={tab.mode}
              onClick={() => dispatch({ type: 'SET_VIEW_MODE', payload: tab.mode })}
              className={cn(
                'flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-all',
                state.viewMode === tab.mode
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {tab.icon}
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Search & Filters (only for list/calendar) */}
        {state.viewMode !== 'dashboard' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-3 mb-6"
          >
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search tasks..."
                  value={state.searchQuery}
                  onChange={(e) => dispatch({ type: 'SET_SEARCH_QUERY', payload: e.target.value })}
                  className="pl-10"
                />
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setShowFilters(!showFilters)}
                className={cn(showFilters && 'bg-primary/10 text-primary')}
              >
                <SlidersHorizontal className="h-4 w-4" />
              </Button>
            </div>

            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex flex-wrap gap-3"
              >
                <Select
                  value={state.filterStatus}
                  onValueChange={(v) => dispatch({ type: 'SET_FILTER_STATUS', payload: v as FilterStatus })}
                >
                  <SelectTrigger className="w-[140px]"><SelectValue placeholder="Status" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={state.filterCategory}
                  onValueChange={(v) => dispatch({ type: 'SET_FILTER_CATEGORY', payload: v as Category | 'all' })}
                >
                  <SelectTrigger className="w-[140px]"><SelectValue placeholder="Category" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="work">💼 Work</SelectItem>
                    <SelectItem value="study">📚 Study</SelectItem>
                    <SelectItem value="personal">🏠 Personal</SelectItem>
                    <SelectItem value="health">💪 Health</SelectItem>
                    <SelectItem value="other">📌 Other</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={state.sortBy}
                  onValueChange={(v) => dispatch({ type: 'SET_SORT_BY', payload: v as SortBy })}
                >
                  <SelectTrigger className="w-[140px]"><SelectValue placeholder="Sort" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="time">By Time</SelectItem>
                    <SelectItem value="priority">By Priority</SelectItem>
                  </SelectContent>
                </Select>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Content */}
        <motion.div
          key={state.viewMode}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {state.viewMode === 'list' && <TaskList />}
          {state.viewMode === 'calendar' && <CalendarView />}
          {state.viewMode === 'dashboard' && <Dashboard />}
        </motion.div>
      </div>
    </div>
  );
}

export default function Index() {
  return (
    <TaskProvider>
      <AppContent />
    </TaskProvider>
  );
}
