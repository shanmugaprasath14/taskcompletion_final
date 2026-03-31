import { Task } from '@/types/task';

const TASKS_KEY = 'taskflow_tasks';

export function loadTasks(): Task[] {
  try {
    const data = localStorage.getItem(TASKS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveTasks(tasks: Task[]): void {
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

export function getTheme(): 'light' | 'dark' {
  const stored = localStorage.getItem('taskflow_theme');
  if (stored === 'dark' || stored === 'light') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function setTheme(theme: 'light' | 'dark'): void {
  localStorage.setItem('taskflow_theme', theme);
  document.documentElement.classList.toggle('dark', theme === 'dark');
}
