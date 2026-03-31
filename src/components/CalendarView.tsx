import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  isToday,
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTaskContext } from '@/context/TaskContext';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function CalendarView() {
  const { filteredTasks } = useTaskContext();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const days = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calStart = startOfWeek(monthStart);
    const calEnd = endOfWeek(monthEnd);
    return eachDayOfInterval({ start: calStart, end: calEnd });
  }, [currentMonth]);

  const tasksByDate = useMemo(() => {
    const map: Record<string, typeof filteredTasks> = {};
    filteredTasks.forEach((task) => {
      if (!map[task.date]) map[task.date] = [];
      map[task.date].push(task);
    });
    return map;
  }, [filteredTasks]);

  const selectedTasks = selectedDate ? tasksByDate[selectedDate] || [] : [];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-display font-semibold text-foreground">
          {format(currentMonth, 'MMMM yyyy')}
        </h2>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-1">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div key={day} className="text-center text-xs font-medium text-muted-foreground py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const dateStr = format(day, 'yyyy-MM-dd');
          const dayTasks = tasksByDate[dateStr] || [];
          const inMonth = isSameMonth(day, currentMonth);
          const isSelected = selectedDate === dateStr;

          return (
            <motion.button
              key={dateStr}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setSelectedDate(isSelected ? null : dateStr)}
              className={cn(
                'relative flex flex-col items-center rounded-lg p-2 min-h-[60px] transition-colors text-sm',
                !inMonth && 'opacity-30',
                isSelected && 'bg-primary/10 ring-1 ring-primary',
                isToday(day) && !isSelected && 'bg-accent/50',
                !isSelected && inMonth && 'hover:bg-muted',
              )}
            >
              <span
                className={cn(
                  'text-foreground font-medium',
                  isToday(day) && 'text-primary font-bold',
                )}
              >
                {format(day, 'd')}
              </span>
              {dayTasks.length > 0 && (
                <div className="flex gap-0.5 mt-1 flex-wrap justify-center">
                  {dayTasks.slice(0, 3).map((t) => (
                    <div
                      key={t.id}
                      className={cn(
                        'h-1.5 w-1.5 rounded-full',
                        t.priority === 'high' && 'bg-priority-high',
                        t.priority === 'medium' && 'bg-priority-medium',
                        t.priority === 'low' && 'bg-priority-low',
                      )}
                    />
                  ))}
                  {dayTasks.length > 3 && (
                    <span className="text-[10px] text-muted-foreground">+{dayTasks.length - 3}</span>
                  )}
                </div>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Selected date tasks */}
      {selectedDate && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="rounded-lg bg-card border border-border p-4"
        >
          <h3 className="font-display font-semibold text-foreground mb-3">
            {format(new Date(selectedDate + 'T00:00:00'), 'EEEE, MMMM d')}
          </h3>
          {selectedTasks.length === 0 ? (
            <p className="text-sm text-muted-foreground">No tasks scheduled</p>
          ) : (
            <div className="space-y-2">
              {selectedTasks.map((task) => (
                <div
                  key={task.id}
                  className={cn(
                    'flex items-center gap-3 text-sm p-2 rounded-md bg-muted/50',
                    task.completed && 'opacity-50',
                  )}
                >
                  <div
                    className={cn(
                      'h-2 w-2 rounded-full shrink-0',
                      task.priority === 'high' && 'bg-priority-high',
                      task.priority === 'medium' && 'bg-priority-medium',
                      task.priority === 'low' && 'bg-priority-low',
                    )}
                  />
                  <span className={cn('flex-1 text-foreground', task.completed && 'task-completed')}>
                    {task.title}
                  </span>
                  <span className="text-muted-foreground">
                    {task.startTime} - {task.endTime}
                  </span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
