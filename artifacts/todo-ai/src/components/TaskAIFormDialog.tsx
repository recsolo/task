import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Sparkles, CalendarClock, Target, Bell } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateTask } from "@/hooks/use-tasks";
import { useGoals } from "@/hooks/use-goals";
import type { TaskAnalysis } from "@workspace/api-client-react";

const formSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  category: z.string().optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  estimatedDurationMinutes: z.union([z.number(), z.string()]).transform(v => v === "" ? null : Number(v)).nullable().optional(),
  estimatedCost: z.string().nullable().optional(),
  bestTimeToDoIt: z.string().nullable().optional(),
  stepsText: z.string().optional(),
  tipsText: z.string().optional(),
  scheduledAt: z.string().optional(),
  reminderAt: z.string().optional(),
  goalId: z.union([z.string(), z.number()]).transform(v => (v === "" || v === "none") ? null : Number(v)).nullable().optional(),
  setReminder: z.boolean().default(false),
});

type FormValues = z.infer<typeof formSchema>;

interface TaskAIFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  analysis: TaskAnalysis | null;
  rawInput: string;
  onSuccess: () => void;
}

export function TaskAIFormDialog({ open, onOpenChange, analysis, rawInput, onSuccess }: TaskAIFormDialogProps) {
  const createMutation = useCreateTask();
  const { data: goals = [] } = useGoals();
  const [scheduledAtDate, setScheduledAtDate] = useState<Date | null>(null);

  const defaultValues = useMemo(() => {
    if (!analysis) return {};
    
    // AI might suggest a scheduledAt, format it for datetime-local input
    let formattedScheduledAt = "";
    let dateObj: Date | null = null;
    
    if (analysis.scheduledAt) {
      dateObj = new Date(analysis.scheduledAt);
      if (!isNaN(dateObj.getTime())) {
        setScheduledAtDate(dateObj);
        formattedScheduledAt = dateObj.toISOString().slice(0, 16);
      }
    }

    return {
      title: analysis.title || "",
      description: analysis.description || "",
      category: analysis.category || "General",
      priority: analysis.priority || "medium",
      estimatedDurationMinutes: analysis.estimatedDurationMinutes ?? "",
      estimatedCost: analysis.estimatedCost || "",
      bestTimeToDoIt: analysis.bestTimeToDoIt || "",
      stepsText: analysis.steps && analysis.steps.length > 0 ? analysis.steps.join("\n") : "",
      tipsText: analysis.tips && analysis.tips.length > 0 ? analysis.tips.join("\n") : "",
      scheduledAt: formattedScheduledAt,
      reminderAt: "",
      goalId: "none",
      setReminder: false,
    };
  }, [analysis]);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  useEffect(() => {
    if (analysis && open) {
      form.reset(defaultValues);
    }
  }, [analysis, open, form, defaultValues]);

  // Handle auto-setting reminder time when checkbox is checked
  useEffect(() => {
    const subscription = form.watch((value, { name, type }) => {
      if (name === "setReminder" && value.setReminder && !value.reminderAt) {
        if (value.scheduledAt) {
          const schedTime = new Date(value.scheduledAt);
          schedTime.setHours(schedTime.getHours() - 1);
          form.setValue("reminderAt", schedTime.toISOString().slice(0, 16));
        } else {
          const now = new Date();
          now.setMinutes(now.getMinutes() + 15);
          form.setValue("reminderAt", now.toISOString().slice(0, 16));
        }
      }
    });
    return () => subscription.unsubscribe();
  }, [form]);

  const onSubmit = (values: FormValues) => {
    const steps = values.stepsText ? values.stepsText.split('\n').filter(s => s.trim()) : [];
    const tips = values.tipsText ? values.tipsText.split('\n').filter(t => t.trim()) : [];

    createMutation.mutate({
      data: {
        rawInput,
        title: values.title,
        description: values.description || "",
        category: values.category || "General",
        priority: values.priority,
        estimatedDurationMinutes: values.estimatedDurationMinutes,
        estimatedCost: values.estimatedCost || null,
        bestTimeToDoIt: values.bestTimeToDoIt || null,
        scheduledAt: values.scheduledAt ? new Date(values.scheduledAt).toISOString() : null,
        reminderAt: (values.setReminder && values.reminderAt) ? new Date(values.reminderAt).toISOString() : null,
        goalId: values.goalId || null,
        steps,
        tips,
      }
    }, {
      onSuccess: () => {
        // Request notification permission if a reminder was set
        if (values.setReminder && "Notification" in window) {
          Notification.requestPermission();
        }
        onSuccess();
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-0 gap-0 overflow-hidden bg-background border-border/50 shadow-2xl rounded-2xl">
        <DialogHeader className="px-6 py-5 border-b bg-muted/30">
          <DialogTitle className="text-2xl font-display flex items-center gap-2 text-foreground">
            <Sparkles className="text-primary w-6 h-6" /> AI Action Plan
          </DialogTitle>
          <DialogDescription className="text-base text-muted-foreground mt-1">
            Here's how I broke down your task. Tweak any details before adding it to your list.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-foreground/80 font-semibold">Task Title</FormLabel>
                    <FormControl>
                      <Input {...field} className="text-lg font-semibold h-12 shadow-sm rounded-xl border-border/50" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-foreground/80 font-semibold">Description</FormLabel>
                    <FormControl>
                      <Textarea {...field} className="resize-none shadow-sm rounded-xl border-border/50 text-base" rows={3} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground/80 font-semibold">Category</FormLabel>
                      <FormControl>
                        <Input {...field} className="shadow-sm rounded-xl border-border/50" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="priority"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground/80 font-semibold">Priority</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="shadow-sm rounded-xl border-border/50">
                            <SelectValue placeholder="Select priority" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="rounded-xl border-border/50">
                          <SelectItem value="low" className="rounded-lg cursor-pointer">Low</SelectItem>
                          <SelectItem value="medium" className="rounded-lg cursor-pointer">Medium</SelectItem>
                          <SelectItem value="high" className="rounded-lg cursor-pointer">High</SelectItem>
                          <SelectItem value="urgent" className="rounded-lg cursor-pointer text-destructive">Urgent</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* AI Scheduling & Goals section */}
              <div className="bg-primary/5 border border-primary/20 rounded-2xl p-5 space-y-6">
                <div className="flex items-start gap-2 mb-2">
                  <CalendarClock className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-foreground">AI Suggested Schedule</h4>
                    <p className="text-sm text-muted-foreground">The AI analyzed your routine and suggested this time.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <FormField
                    control={form.control}
                    name="scheduledAt"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-foreground/80 font-semibold">Scheduled Date & Time</FormLabel>
                        <FormControl>
                          <Input type="datetime-local" {...field} className="bg-background shadow-sm rounded-xl border-primary/20" />
                        </FormControl>
                        <FormMessage />
                        {scheduledAtDate && (
                          <p className="text-sm text-primary font-medium mt-1.5 flex items-center gap-1.5">
                            📅 Scheduled for: {scheduledAtDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: 'numeric' })}
                          </p>
                        )}
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="goalId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-foreground/80 font-semibold flex items-center gap-1.5">
                          <Target className="w-4 h-4" /> Link to Goal
                        </FormLabel>
                        <Select onValueChange={field.onChange} value={field.value?.toString() || "none"}>
                          <FormControl>
                            <SelectTrigger className="bg-background shadow-sm rounded-xl border-primary/20">
                              <SelectValue placeholder="No goal linked" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="rounded-xl border-border/50">
                            <SelectItem value="none" className="rounded-lg cursor-pointer text-muted-foreground">No goal linked</SelectItem>
                            {goals.map(goal => (
                              <SelectItem key={goal.id} value={goal.id.toString()} className="rounded-lg cursor-pointer">
                                {goal.title}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="pt-2 border-t border-primary/10">
                  <FormField
                    control={form.control}
                    name="setReminder"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md py-2">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            className="mt-1"
                          />
                        </FormControl>
                        <div className="space-y-1 leading-none flex-1">
                          <FormLabel className="flex items-center gap-1.5 font-semibold text-foreground/80 cursor-pointer">
                            <Bell className="w-4 h-4 text-accent" /> Remind me
                          </FormLabel>
                          <p className="text-sm text-muted-foreground">
                            Get a browser notification before this task.
                          </p>
                          
                          {field.value && (
                            <div className="mt-3 !mb-0">
                              <FormField
                                control={form.control}
                                name="reminderAt"
                                render={({ field: reminderField }) => (
                                  <FormItem>
                                    <FormControl>
                                      <Input type="datetime-local" {...reminderField} className="bg-background shadow-sm rounded-xl max-w-sm mt-2" />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </div>
                          )}
                        </div>
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-muted/30 p-4 rounded-2xl border border-border/50">
                <FormField
                  control={form.control}
                  name="estimatedDurationMinutes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground/80 font-semibold">Duration (mins)</FormLabel>
                      <FormControl>
                        <Input type="number" {...field} value={field.value ?? ""} className="shadow-sm rounded-xl bg-background" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="estimatedCost"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground/80 font-semibold">Est. Cost</FormLabel>
                      <FormControl>
                        <Input {...field} value={field.value ?? ""} className="shadow-sm rounded-xl bg-background" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="bestTimeToDoIt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground/80 font-semibold">Best Time</FormLabel>
                      <FormControl>
                        <Input {...field} value={field.value ?? ""} className="shadow-sm rounded-xl bg-background" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="space-y-6 pt-4 border-t border-border/50">
                <FormField
                  control={form.control}
                  name="stepsText"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground/80 font-semibold">Action Steps (One per line)</FormLabel>
                      <FormControl>
                        <Textarea {...field} rows={5} className="font-mono text-sm leading-relaxed shadow-sm rounded-xl border-border/50" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="tipsText"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-foreground/80 font-semibold">Helpful Tips (One per line)</FormLabel>
                      <FormControl>
                        <Textarea {...field} rows={4} className="font-mono text-sm leading-relaxed shadow-sm rounded-xl border-border/50" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </form>
          </Form>
        </div>

        <DialogFooter className="px-6 py-4 border-t bg-muted/10 gap-3 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl border-border/50 shadow-sm hover:bg-muted">
            Cancel
          </Button>
          <Button 
            onClick={form.handleSubmit(onSubmit)} 
            disabled={createMutation.isPending} 
            className="rounded-xl px-8 shadow-md hover-elevate active-elevate-2 font-semibold text-base"
          >
            {createMutation.isPending ? "Saving..." : "Add to List"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
