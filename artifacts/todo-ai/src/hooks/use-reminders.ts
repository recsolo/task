import { useEffect, useRef } from "react";
import { useTasks } from "./use-tasks";

export function useReminders() {
  const { data: tasks } = useTasks();
  const checkedRef = useRef<boolean>(false);

  useEffect(() => {
    // Request permission on mount
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    if (!tasks) return;

    const checkReminders = () => {
      if (!("Notification" in window) || Notification.permission !== "granted") return;

      const now = new Date().getTime();
      const shownReminders = JSON.parse(localStorage.getItem("shownReminders") || "[]");
      let updated = false;

      tasks.forEach(task => {
        if (!task.reminderAt || task.completed) return;
        
        if (shownReminders.includes(task.id)) return;

        const reminderTime = new Date(task.reminderAt).getTime();
        
        // If reminder is in the past or within 1 minute
        if (reminderTime <= now + 60000) {
          new Notification("Task Reminder", {
            body: task.title,
            icon: "/favicon.svg"
          });
          shownReminders.push(task.id);
          updated = true;
        }
      });

      if (updated) {
        localStorage.setItem("shownReminders", JSON.stringify(shownReminders));
      }
    };

    // Check immediately if we haven't
    if (!checkedRef.current) {
      checkReminders();
      checkedRef.current = true;
    }

    const interval = setInterval(checkReminders, 60000);
    return () => clearInterval(interval);
  }, [tasks]);
}
