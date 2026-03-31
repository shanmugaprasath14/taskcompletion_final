import { useEffect, useRef } from 'react';
import { Task } from '@/types/task';
import { sendNotification, requestNotificationPermission } from '@/utils/notifications';

export function useScheduler(tasks: Task[]) {
  const notifiedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    requestNotificationPermission();
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const today = now.toISOString().split('T')[0];
      const currentMinutes = now.getHours() * 60 + now.getMinutes();

      tasks.forEach((task) => {
        if (task.completed || task.date !== today) return;

        const [h, m] = task.startTime.split(':').map(Number);
        const taskMinutes = h * 60 + m;
        const notifyAt = taskMinutes - task.notifyBefore;

        // Notify before task
        const beforeKey = `before-${task.id}`;
        if (currentMinutes === notifyAt && !notifiedRef.current.has(beforeKey)) {
          notifiedRef.current.add(beforeKey);
          sendNotification(
            `⏰ Upcoming: ${task.title}`,
            `Starts in ${task.notifyBefore} minutes`,
          );
        }

        // Notify at start time
        const startKey = `start-${task.id}`;
        if (currentMinutes === taskMinutes && !notifiedRef.current.has(startKey)) {
          notifiedRef.current.add(startKey);
          sendNotification(`🚀 Time to start: ${task.title}`, `${task.startTime} - ${task.endTime}`);
        }
      });
    }, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, [tasks]);
}
