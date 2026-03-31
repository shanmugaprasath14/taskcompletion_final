export type Priority = 'low' | 'medium' | 'high';
export type Category = 'work' | 'study' | 'personal' | 'health' | 'other';
export type RecurrenceType = 'none' | 'daily' | 'weekly' | 'custom';

export interface Task {
  id: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  priority: Priority;
  category: Category;
  completed: boolean;
  createdAt: string;
  completedAt?: string;
  recurrence: RecurrenceType;
  recurrenceDays?: number; // for custom recurrence
  order: number;
  notifyBefore: number; // minutes before start
}

export type ViewMode = 'list' | 'calendar' | 'dashboard';
export type FilterStatus = 'all' | 'pending' | 'completed';
export type SortBy = 'time' | 'priority';
