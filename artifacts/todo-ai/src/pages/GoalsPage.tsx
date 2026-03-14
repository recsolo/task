import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Trophy, Target, Gift, Plus, Trash2, Calendar as CalendarIcon, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useGoals, useCreateGoal, useDeleteGoal } from "@/hooks/use-goals";
import { useTasks } from "@/hooks/use-tasks";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const goalSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  reward: z.string().optional(),
  targetDate: z.string().optional(),
  points: z.union([z.string(), z.number()]).transform(v => Number(v) || 100).optional(),
});

type GoalFormValues = z.infer<typeof goalSchema>;

export default function GoalsPage() {
  const { data: goals = [], isLoading: isLoadingGoals } = useGoals();
  const { data: tasks = [] } = useTasks();
  const createGoalMutation = useCreateGoal();
  const deleteGoalMutation = useDeleteGoal();
  const { toast } = useToast();
  
  const [isAddOpen, setIsAddOpen] = useState(false);

  const form = useForm<GoalFormValues>({
    resolver: zodResolver(goalSchema),
    defaultValues: {
      title: "",
      description: "",
      reward: "",
      targetDate: "",
      points: 100,
    },
  });

  const handleAddSubmit = async (values: GoalFormValues) => {
    try {
      await createGoalMutation.mutateAsync({
        data: {
          title: values.title,
          description: values.description,
          reward: values.reward,
          targetDate: values.targetDate || null,
          points: values.points || 100,
        }
      });
      toast({ title: "Goal created", description: "Your new goal has been added." });
      setIsAddOpen(false);
      form.reset();
    } catch (e) {
      toast({ title: "Error", description: "Failed to create goal.", variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteGoalMutation.mutateAsync({ id });
      toast({ title: "Goal deleted" });
    } catch (e) {
      toast({ title: "Error", description: "Failed to delete goal.", variant: "destructive" });
    }
  };

  // Dashboard calculations
  const totalPoints = goals.reduce((acc, goal) => acc + (goal.completed ? goal.points : 0), 0);
  const completedGoals = goals.filter(g => g.completed).length;

  if (isLoadingGoals) {
    return (
      <div className="min-h-screen pt-24 pb-12 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 container mx-auto max-w-5xl">
      
      {/* Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <Card className="col-span-1 md:col-span-2 bg-gradient-to-br from-primary to-accent border-none text-primary-foreground shadow-xl overflow-hidden relative">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
          <CardContent className="p-8 relative z-10 flex flex-col h-full justify-between min-h-[160px]">
            <div>
              <h2 className="text-2xl font-display font-bold opacity-90">Points Earned</h2>
              <div className="text-6xl font-black mt-2 font-display">{totalPoints}</div>
            </div>
            <div className="mt-6 flex items-center gap-2 text-primary-foreground/80 font-medium">
              <Trophy className="w-5 h-5" />
              <span>{totalPoints > 0 ? "Keep going! You're crushing it 💪" : "Complete goals to earn points!"}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-border/60 shadow-lg">
          <CardContent className="p-8 flex flex-col h-full justify-center items-center text-center">
            <Target className="w-12 h-12 text-primary mb-4 opacity-80" />
            <h3 className="text-xl font-display font-semibold text-foreground">Goal Progress</h3>
            <div className="mt-3 text-4xl font-bold text-foreground">
              {completedGoals} <span className="text-xl text-muted-foreground font-medium">/ {goals.length}</span>
            </div>
            <p className="text-sm text-muted-foreground mt-2">Completed</p>
          </CardContent>
        </Card>
      </div>

      {/* Header & Add Button */}
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-3xl font-display font-bold text-foreground">Your Goals</h2>
          <p className="text-muted-foreground mt-1">Link tasks to these goals to track your progress.</p>
        </div>
        <Button 
          onClick={() => setIsAddOpen(true)}
          className="rounded-xl shadow-md hover-elevate font-semibold"
        >
          <Plus className="w-5 h-5 mr-1" /> Add Goal
        </Button>
      </div>

      {/* Goals List */}
      {goals.length === 0 ? (
        <div className="py-20 flex flex-col items-center justify-center text-center bg-card rounded-3xl border border-dashed border-border/60 shadow-sm">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-6">
            <Target className="w-10 h-10 text-primary/60" />
          </div>
          <h3 className="text-2xl font-display font-semibold text-foreground">No goals yet</h3>
          <p className="text-muted-foreground mt-3 max-w-md mx-auto">
            Set your first goal to stay motivated and track your long-term progress.
          </p>
          <Button onClick={() => setIsAddOpen(true)} className="mt-6 rounded-xl hover-elevate">
            Create a Goal
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence>
            {goals.map(goal => {
              const goalTasks = tasks.filter(t => t.goalId === goal.id);
              const completedGoalTasks = goalTasks.filter(t => t.completed).length;
              const progress = goalTasks.length > 0 ? (completedGoalTasks / goalTasks.length) * 100 : 0;
              
              return (
                <motion.div
                  key={goal.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                >
                  <Card className="h-full border-border/60 shadow-md hover:shadow-xl transition-shadow flex flex-col overflow-hidden rounded-2xl group">
                    <CardContent className="p-6 flex flex-col flex-1">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-xl font-display font-bold text-foreground leading-tight">
                            {goal.title}
                          </h3>
                          {goal.targetDate && (
                            <div className="flex items-center text-sm text-muted-foreground mt-2">
                              <CalendarIcon className="w-4 h-4 mr-1.5" />
                              Target: {new Date(goal.targetDate).toLocaleDateString()}
                            </div>
                          )}
                        </div>
                        <Badge variant="secondary" className="bg-accent/10 text-accent hover:bg-accent/20 border-accent/20 px-3 py-1 font-bold shadow-sm">
                          {goal.points} pts
                        </Badge>
                      </div>
                      
                      {goal.description && (
                        <p className="text-muted-foreground text-sm mb-6 flex-1">{goal.description}</p>
                      )}
                      
                      {!goal.description && <div className="flex-1" />}

                      <div className="mt-auto space-y-5">
                        {goal.reward && (
                          <div className="bg-primary/5 p-4 rounded-xl border border-primary/10 flex items-start gap-3">
                            <Gift className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                            <div>
                              <div className="text-xs font-bold text-primary uppercase tracking-wider mb-0.5">Reward</div>
                              <div className="text-sm font-medium text-foreground">{goal.reward}</div>
                            </div>
                          </div>
                        )}

                        <div>
                          <div className="flex justify-between text-sm mb-2 font-medium">
                            <span className="text-muted-foreground">Progress</span>
                            <span className="text-foreground">{Math.round(progress)}% ({completedGoalTasks}/{goalTasks.length})</span>
                          </div>
                          <Progress value={progress} className="h-2.5 rounded-full" />
                        </div>

                        <div className="pt-2 flex justify-end">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => handleDelete(goal.id)}
                            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 -mr-2"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Add Goal Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="max-w-lg bg-background border-border/60 shadow-2xl rounded-2xl overflow-hidden p-0">
          <DialogHeader className="p-6 border-b border-border/50 bg-muted/20">
            <DialogTitle className="text-2xl font-display flex items-center gap-2">
              <Target className="w-6 h-6 text-primary" /> Create Goal
            </DialogTitle>
            <DialogDescription className="text-base">
              Set a new goal and start linking tasks to achieve it.
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleAddSubmit)} className="p-6 space-y-5">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold text-foreground/80">Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Launch my app" className="rounded-xl shadow-sm h-12" {...field} />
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
                    <FormLabel className="font-semibold text-foreground/80">Description</FormLabel>
                    <FormControl>
                      <Textarea placeholder="What does achieving this look like?" className="rounded-xl shadow-sm resize-none" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <FormField
                  control={form.control}
                  name="reward"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-foreground/80">Reward</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Buy new shoes" className="rounded-xl shadow-sm" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="points"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-foreground/80">Points Value</FormLabel>
                      <FormControl>
                        <Input type="number" placeholder="100" className="rounded-xl shadow-sm" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="targetDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-semibold text-foreground/80">Target Date</FormLabel>
                    <FormControl>
                      <Input type="date" className="rounded-xl shadow-sm block" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter className="pt-4 mt-2 border-t border-border/50 gap-3 sm:gap-0">
                <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)} className="rounded-xl">
                  Cancel
                </Button>
                <Button type="submit" disabled={createGoalMutation.isPending} className="rounded-xl px-8 hover-elevate">
                  {createGoalMutation.isPending ? "Saving..." : "Save Goal"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
