import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { clsx } from "clsx";
import { Clock, DollarSign, Calendar, ChevronDown, ChevronUp, Trash2, CheckCircle2, Circle, ListChecks, Lightbulb, Bell, Target, CalendarClock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useUpdateTask, useDeleteTask } from "@/hooks/use-tasks";
import { useGoals } from "@/hooks/use-goals";
import type { Task } from "@workspace/api-client-react";

export const PRIORITY_COLORS: Record<string, string> = {
  low: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800",
  medium: "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800",
  high: "bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-800",
  urgent: "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-900/30 dark:text-rose-400 dark:border-rose-800",
};

export function TaskCard({ task }: { task: Task }) {
  const [expanded, setExpanded] = useState(false);
  const updateMutation = useUpdateTask();
  const deleteMutation = useDeleteTask();
  const { data: goals = [] } = useGoals();

  const toggleComplete = (e: React.MouseEvent) => {
    e.stopPropagation();
    updateMutation.mutate({ id: task.id, data: { completed: !task.completed } });
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    deleteMutation.mutate({ id: task.id });
  };

  const hasDetails = (task.steps && task.steps.length > 0) || (task.tips && task.tips.length > 0);
  
  const linkedGoal = task.goalId ? goals.find(g => g.id === task.goalId) : null;
  const formattedSchedule = task.scheduledAt ? new Date(task.scheduledAt).toLocaleDateString(undefined, {
    weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit'
  }) : null;

  return (
    <motion.div 
      layout 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      exit={{ opacity: 0, scale: 0.95 }}
      className={clsx(
        "p-5 sm:p-6 rounded-2xl border transition-all duration-300 relative group overflow-hidden",
        task.completed 
          ? "bg-muted/40 border-border/40 shadow-none" 
          : "bg-card border-border/60 shadow-md hover:shadow-lg hover:border-primary/30"
      )}
    >
      <div className="flex items-start gap-4">
        <button 
          onClick={toggleComplete} 
          className={clsx(
            "mt-1 flex-shrink-0 transition-colors focus:outline-none focus:ring-2 focus:ring-primary rounded-full",
            task.completed ? "text-primary/70" : "text-muted-foreground hover:text-primary"
          )}
        >
          {task.completed ? <CheckCircle2 className="w-7 h-7" /> : <Circle className="w-7 h-7" />}
        </button>
        
        <div className="flex-1 space-y-3 min-w-0">
          <div className="flex flex-col sm:flex-row sm:justify-between items-start gap-3">
            <div className="min-w-0 pr-4">
              <h3 className={clsx(
                "font-display text-xl font-semibold tracking-tight transition-all", 
                task.completed ? "line-through text-muted-foreground" : "text-foreground"
              )}>
                {task.title}
              </h3>
              <p className={clsx(
                "mt-1.5 text-base line-clamp-2",
                task.completed ? "text-muted-foreground/60" : "text-muted-foreground"
              )}>
                {task.description}
              </p>
            </div>
            
            <div className="flex flex-wrap sm:flex-col gap-2 items-start sm:items-end flex-shrink-0">
              <Badge variant="secondary" className="font-medium bg-secondary/80 rounded-lg">{task.category}</Badge>
              <Badge className={clsx("rounded-lg capitalize font-bold", PRIORITY_COLORS[task.priority])}>
                {task.priority}
              </Badge>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 sm:gap-4 text-sm font-medium text-muted-foreground mt-4">
            {(task.estimatedDurationMinutes || task.estimatedCost || task.bestTimeToDoIt) && (
              <div className="flex flex-wrap gap-2 sm:gap-3 bg-muted/40 p-2.5 rounded-xl border border-border/30 w-full">
                {task.estimatedDurationMinutes != null && (
                  <div className="flex items-center gap-1.5 bg-background/50 px-2 py-1 rounded-md">
                    <Clock className="w-4 h-4 text-primary" />
                    <span>{task.estimatedDurationMinutes} mins</span>
                  </div>
                )}
                {task.estimatedCost && (
                  <div className="flex items-center gap-1.5 bg-background/50 px-2 py-1 rounded-md">
                    <DollarSign className="w-4 h-4 text-emerald-500" />
                    <span>{task.estimatedCost}</span>
                  </div>
                )}
                {task.bestTimeToDoIt && (
                  <div className="flex items-center gap-1.5 bg-background/50 px-2 py-1 rounded-md truncate max-w-[200px]">
                    <Calendar className="w-4 h-4 text-accent" />
                    <span className="truncate">{task.bestTimeToDoIt}</span>
                  </div>
                )}
              </div>
            )}

            {/* New Scheduling and Goal indicators */}
            <div className="flex flex-wrap gap-2 w-full mt-1">
              {formattedSchedule && (
                <div className="flex items-center gap-1.5 bg-primary/10 text-primary border border-primary/20 px-3 py-1.5 rounded-lg text-sm font-semibold">
                  <CalendarClock className="w-4 h-4" />
                  Scheduled: {formattedSchedule}
                </div>
              )}
              {task.reminderAt && (
                <div className="flex items-center gap-1.5 bg-accent/10 text-accent border border-accent/20 px-3 py-1.5 rounded-lg text-sm font-semibold">
                  <Bell className="w-4 h-4" />
                  Reminder set
                </div>
              )}
              {linkedGoal && (
                <div className="flex items-center gap-1.5 bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800 px-3 py-1.5 rounded-lg text-sm font-semibold">
                  <Target className="w-4 h-4" />
                  Goal: {linkedGoal.title}
                </div>
              )}
            </div>
          </div>

          {hasDetails && (
            <div className="pt-2 flex justify-between items-center">
              <button 
                onClick={() => setExpanded(!expanded)} 
                className="flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary/80 transition-colors focus:outline-none rounded"
              >
                {expanded ? <ChevronUp className="w-5 h-5 bg-primary/10 rounded-full p-0.5" /> : <ChevronDown className="w-5 h-5 bg-primary/10 rounded-full p-0.5" />}
                {expanded ? "Hide Action Plan" : "View Action Plan"}
              </button>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="pt-6 pb-2 sm:pl-11 border-t border-border/50 mt-5 space-y-7">
              {task.steps && task.steps.length > 0 && (
                <div>
                  <h4 className="font-display font-semibold flex items-center gap-2 text-foreground text-lg mb-4">
                    <ListChecks className="w-5 h-5 text-primary" /> Action Plan
                  </h4>
                  <ul className="space-y-3">
                    {task.steps.map((step, i) => (
                      <li key={i} className="flex gap-4 text-muted-foreground bg-background p-3.5 rounded-xl border border-border/60 shadow-sm">
                        <span className="font-bold text-primary bg-primary/15 w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-sm">
                          {i + 1}
                        </span>
                        <span className="mt-0.5 text-foreground leading-relaxed">{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              
              {task.tips && task.tips.length > 0 && (
                <div className="bg-accent/5 border border-accent/20 p-5 rounded-2xl">
                  <h4 className="font-display font-semibold flex items-center gap-2 text-foreground text-lg mb-3">
                    <Lightbulb className="w-5 h-5 text-accent" /> Helpful Tips
                  </h4>
                  <ul className="space-y-2.5">
                    {task.tips.map((tip, i) => (
                      <li key={i} className="flex gap-3 text-muted-foreground items-start">
                        <span className="text-accent text-xl leading-tight flex-shrink-0 mt-0.5">•</span>
                        <span className="text-foreground/90">{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              
              <div className="pt-5 flex justify-end">
                <Button 
                  variant="destructive" 
                  size="sm" 
                  onClick={handleDelete} 
                  className="rounded-lg hover-elevate shadow-sm font-semibold"
                >
                  <Trash2 className="w-4 h-4 mr-2" /> Delete Task
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
