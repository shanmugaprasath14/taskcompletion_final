import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { Task, FilterStatus, SortBy, Category, ViewMode } from '@/types/task';
import { loadTasks, saveTasks } from '@/utils/storage';

interface TaskState {
  tasks: Task[];
  filterStatus: FilterStatus;
  filterCategory: Category | 'all';
  sortBy: SortBy;
  searchQuery: string;
  viewMode: ViewMode;
}

type TaskAction =
  | { type: 'SET_TASKS'; payload: Task[] }
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; payload: Task }
  | { type: 'DELETE_TASK'; payload: string }
  | { type: 'TOGGLE_COMPLETE'; payload: string }
  | { type: 'REORDER_TASKS'; payload: Task[] }
  | { type: 'SET_FILTER_STATUS'; payload: FilterStatus }
  | { type: 'SET_FILTER_CATEGORY'; payload: Category | 'all' }
  | { type: 'SET_SORT_BY'; payload: SortBy }
  | { type: 'SET_SEARCH_QUERY'; payload: string }
  | { type: 'SET_VIEW_MODE'; payload: ViewMode };

function taskReducer(state: TaskState, action: TaskAction): TaskState {
  switch (action.type) {
    case 'SET_TASKS':
      return { ...state, tasks: action.payload };
    case 'ADD_TASK':
      return { ...state, tasks: [...state.tasks, action.payload] };
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map((t) => (t.id === action.payload.id ? action.payload : t)),
      };
    case 'DELETE_TASK':
      return { ...state, tasks: state.tasks.filter((t) => t.id !== action.payload) };
    case 'TOGGLE_COMPLETE':
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload
            ? { ...t, completed: !t.completed, completedAt: !t.completed ? new Date().toISOString() : undefined }
            : t,
        ),
      };
    case 'REORDER_TASKS':
      return { ...state, tasks: action.payload };
    case 'SET_FILTER_STATUS':
      return { ...state, filterStatus: action.payload };
    case 'SET_FILTER_CATEGORY':
      return { ...state, filterCategory: action.payload };
    case 'SET_SORT_BY':
      return { ...state, sortBy: action.payload };
    case 'SET_SEARCH_QUERY':
      return { ...state, searchQuery: action.payload };
    case 'SET_VIEW_MODE':
      return { ...state, viewMode: action.payload };
    default:
      return state;
  }
}

interface TaskContextType {
  state: TaskState;
  dispatch: React.Dispatch<TaskAction>;
  filteredTasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'order'>) => void;
  updateTask: (task: Task) => void;
  deleteTask: (id: string) => void;
  toggleComplete: (id: string) => void;
  reorderTasks: (tasks: Task[]) => void;
}

const TaskContext = createContext<TaskContextType | null>(null);

const initialState: TaskState = {
  tasks: [],
  filterStatus: 'all',
  filterCategory: 'all',
  sortBy: 'time',
  searchQuery: '',
  viewMode: 'list',
};

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(taskReducer, initialState);

  // Load tasks on mount
  useEffect(() => {
    const tasks = loadTasks();
    dispatch({ type: 'SET_TASKS', payload: tasks });
  }, []);

  // Save tasks on change
  useEffect(() => {
    saveTasks(state.tasks);
  }, [state.tasks]);

  const filteredTasks = React.useMemo(() => {
    let result = [...state.tasks];

    // Filter by status
    if (state.filterStatus === 'pending') result = result.filter((t) => !t.completed);
    if (state.filterStatus === 'completed') result = result.filter((t) => t.completed);

    // Filter by category
    if (state.filterCategory !== 'all') result = result.filter((t) => t.category === state.filterCategory);

    // Search
    if (state.searchQuery) {
      const q = state.searchQuery.toLowerCase();
      result = result.filter(
        (t) => t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q),
      );
    }

    // Sort
    if (state.sortBy === 'time') {
      result.sort((a, b) => {
        const dateComp = a.date.localeCompare(b.date);
        if (dateComp !== 0) return dateComp;
        return a.startTime.localeCompare(b.startTime);
      });
    } else {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      result.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
    }

    return result;
  }, [state.tasks, state.filterStatus, state.filterCategory, state.searchQuery, state.sortBy]);

  const addTask = useCallback((task: Omit<Task, 'id' | 'createdAt' | 'order'>) => {
    const newTask: Task = {
      ...task,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      order: Date.now(),
    };
    dispatch({ type: 'ADD_TASK', payload: newTask });
  }, []);

  const updateTask = useCallback((task: Task) => {
    dispatch({ type: 'UPDATE_TASK', payload: task });
  }, []);

  const deleteTask = useCallback((id: string) => {
    dispatch({ type: 'DELETE_TASK', payload: id });
  }, []);

  const toggleComplete = useCallback((id: string) => {
    dispatch({ type: 'TOGGLE_COMPLETE', payload: id });
  }, []);

  const reorderTasks = useCallback((tasks: Task[]) => {
    dispatch({ type: 'REORDER_TASKS', payload: tasks });
  }, []);

  return (
    <TaskContext.Provider
      value={{ state, dispatch, filteredTasks, addTask, updateTask, deleteTask, toggleComplete, reorderTasks }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export function useTaskContext() {
  const context = useContext(TaskContext);
  if (!context) throw new Error('useTaskContext must be used within TaskProvider');
  return context;
}
