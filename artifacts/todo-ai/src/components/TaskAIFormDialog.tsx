import { useEffect, useMemo } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Sparkles } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateTask } from "@/hooks/use-tasks";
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

  const defaultValues = useMemo(() => {
    if (!analysis) return {};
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
        steps,
        tips,
      }
    }, {
      onSuccess: () => {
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
