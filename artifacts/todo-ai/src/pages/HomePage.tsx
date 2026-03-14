import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, CheckSquare } from "lucide-react";
import { clsx } from "clsx";
import { useTasks, useAnalyzeTask } from "@/hooks/use-tasks";
import { TaskCard } from "@/components/TaskCard";
import { TaskAIFormDialog } from "@/components/TaskAIFormDialog";
import { useToast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function HomePage() {
  const { data: tasks, isLoading } = useTasks();
  const analyzeMutation = useAnalyzeTask();
  const { toast } = useToast();

  const [rawInput, setRawInput] = useState("");
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [filter, setFilter] = useState<"all" | "active" | "completed">("active");

  const handleAnalyze = async () => {
    if (!rawInput.trim() || analyzeMutation.isPending) return;
    
    try {
      const result = await analyzeMutation.mutateAsync({ data: { rawInput } });
      setAnalysisResult(result);
      setIsDialogOpen(true);
    } catch (e) {
      toast({ 
        title: "Analysis Failed", 
        description: "The AI couldn't break down this task right now. Try a different phrase.", 
        variant: "destructive" 
      });
    }
  };

  const handleTaskAdded = () => {
    setRawInput("");
    setIsDialogOpen(false);
    toast({ 
      title: "Task Added", 
      description: "Your AI-powered action plan is ready to execute." 
    });
  };

  const filteredTasks = tasks?.filter(t => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) || [];

  return (
    <div className="min-h-screen bg-background flex flex-col font-sans selection:bg-primary/20">
      {/* Hero Section with AI Generation Header */}
      <div className="relative overflow-hidden bg-background pb-16 pt-24 min-h-[420px] flex items-center justify-center border-b border-border/50 shadow-sm">
        <div className="absolute inset-0 z-0 pointer-events-none">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
            alt="Hero Background" 
            className="w-full h-full object-cover opacity-60" 
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/60 to-background" />
        </div>
        
        <div className="container relative z-10 mx-auto px-4 text-center max-w-4xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Badge variant="outline" className="mb-4 bg-primary/5 text-primary border-primary/20 px-4 py-1.5 text-sm font-semibold rounded-full tracking-wide">
              <Sparkles className="w-4 h-4 mr-2 inline-block" />
              AI Powered Productivity
            </Badge>
            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-foreground leading-[1.1]">
              Brain dump your task.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">I'll make the plan.</span>
            </h1>
            <p className="mt-5 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Don't know where to start? Just tell me what you want to achieve, and I'll break it down into an actionable step-by-step checklist.
            </p>
          </motion.div>

          {/* AI Input Box */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-10 max-w-3xl mx-auto w-full relative group"
          >
            <div className="absolute -inset-1.5 bg-gradient-to-r from-primary via-accent to-primary rounded-[2rem] blur-lg opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200" />
            <div className="relative bg-card border-2 border-border/60 hover:border-primary/40 shadow-xl rounded-[2rem] p-3 flex flex-col sm:flex-row items-center gap-3 transition-colors">
              <Sparkles className="hidden sm:block w-7 h-7 text-primary ml-4 opacity-70" />
              <Textarea
                value={rawInput}
                onChange={(e) => setRawInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleAnalyze();
                  }
                }}
                placeholder="e.g. fix the radiator on my 2005 Cadillac DeVille"
                className="border-0 focus-visible:ring-0 resize-none min-h-[60px] text-lg px-4 py-3 placeholder:text-muted-foreground/60 shadow-none bg-transparent"
              />
              <Button
                onClick={handleAnalyze}
                disabled={analyzeMutation.isPending || !rawInput.trim()}
                className="w-full sm:w-auto h-14 rounded-2xl px-8 shadow-md hover:shadow-lg font-bold text-lg hover-elevate active-elevate-2 transition-all"
              >
                {analyzeMutation.isPending ? "Analyzing..." : "Analyze"}
              </Button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Task List Section */}
      <div className="flex-1 container mx-auto px-4 py-12 max-w-4xl relative z-10">
        
        {/* Analyzing Loading State overlay */}
        <AnimatePresence>
          {analyzeMutation.isPending && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: "auto", marginBottom: 32 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              className="overflow-hidden"
            >
              <div className="w-full p-6 rounded-3xl bg-primary/5 border border-primary/20 flex flex-col items-center justify-center gap-4">
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
                  <Sparkles className="w-10 h-10 text-primary animate-pulse relative z-10" />
                </div>
                <div className="text-center space-y-1">
                  <h3 className="text-xl font-display font-semibold text-foreground">Breaking it down...</h3>
                  <p className="text-muted-foreground">Generating steps, estimating time, and analyzing costs.</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Filters */}
        <div className="flex justify-center mb-10">
          <div className="flex gap-1.5 bg-muted/60 p-1.5 rounded-2xl w-fit shadow-inner border border-border/50">
            {(["all", "active", "completed"] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={clsx(
                  "px-6 py-2.5 rounded-xl text-sm font-bold capitalize transition-all duration-300 outline-none focus-visible:ring-2 focus-visible:ring-primary",
                  filter === f 
                    ? "bg-card text-primary shadow-sm border border-border/40" 
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Task List */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-40 bg-muted/30 rounded-2xl animate-pulse border border-border/50" />
            ))}
          </div>
        ) : filteredTasks.length > 0 ? (
          <motion.div layout className="space-y-5">
            <AnimatePresence mode="popLayout">
              {filteredTasks.map((task) => (
                <TaskCard key={task.id} task={task} />
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="py-20 flex flex-col items-center justify-center text-center bg-card rounded-3xl border border-dashed border-border/60 shadow-sm"
          >
            <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-6">
              <CheckSquare className="w-10 h-10 text-primary/60" />
            </div>
            <h3 className="text-2xl font-display font-semibold text-foreground">
              {filter === "completed" ? "No completed tasks yet" : "You're all caught up!"}
            </h3>
            <p className="text-muted-foreground mt-3 max-w-md mx-auto leading-relaxed">
              {filter === "completed" 
                ? "Finish some tasks and they will appear here." 
                : "Your action plan is clear. Use the AI above to break down your next big project."}
            </p>
          </motion.div>
        )}
      </div>

      {/* Dialog for AI Result */}
      <TaskAIFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        analysis={analysisResult}
        rawInput={rawInput}
        onSuccess={handleTaskAdded}
      />
    </div>
  );
}
