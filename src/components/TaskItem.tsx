import { motion } from 'framer-motion';
import { Check, Clock, Trash2, GripVertical, Repeat } from 'lucide-react';
import { Task } from '@/types/task';
import { useTaskContext } from '@/context/TaskContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface TaskItemProps {
  task: Task;
  dragHandleProps?: Record<string, any>;
}

const priorityStyles = {
  high: 'border-l-priority-high',
  medium: 'border-l-priority-medium',
  low: 'border-l-priority-low',
};

const categoryEmoji: Record<string, string> = {
  work: '💼',
  study: '📚',
  personal: '🏠',
  health: '💪',
  other: '📌',
};

export function TaskItem({ task, dragHandleProps }: TaskItemProps) {
  const { toggleComplete, deleteTask } = useTaskContext();

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -100 }}
      className={cn(
        'group flex items-center gap-3 rounded-lg border-l-4 bg-card p-4 shadow-sm transition-all hover:shadow-md',
        priorityStyles[task.priority],
        task.completed && 'opacity-60',
      )}
    >
      <div {...dragHandleProps} className="cursor-grab text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
        <GripVertical className="h-4 w-4" />
      </div>

      <button
        onClick={() => toggleComplete(task.id)}
        className={cn(
          'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-all',
          task.completed
            ? 'border-primary bg-primary'
            : 'border-muted-foreground/30 hover:border-primary',
        )}
      >
        {task.completed && <Check className="h-3 w-3 text-primary-foreground" />}
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={cn('font-medium text-foreground truncate', task.completed && 'task-completed')}>
            {task.title}
          </span>
          {task.recurrence !== 'none' && (
            <Repeat className="h-3 w-3 text-muted-foreground" />
          )}
        </div>
        {task.description && (
          <p className="text-sm text-muted-foreground truncate mt-0.5">{task.description}</p>
        )}
        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {task.startTime} - {task.endTime}
          </span>
          <Badge variant="secondary" className="text-xs px-1.5 py-0">
            {categoryEmoji[task.category]} {task.category}
          </Badge>
        </div>
      </div>

      <Button
        variant="ghost"
        size="icon"
        onClick={() => deleteTask(task.id)}
        className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive"
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </motion.div>
  );
}
