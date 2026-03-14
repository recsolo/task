import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarClock, Save, Loader2 } from "lucide-react";
import { useSchedule, useUpdateSchedule } from "@/hooks/use-schedule";
import { useToast } from "@/hooks/use-toast";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

const scheduleSchema = z.object({
  scheduleText: z.string().min(1, "Please describe your schedule"),
  wakeTime: z.string().optional(),
  sleepTime: z.string().optional(),
  workDays: z.string().optional(),
  workStartTime: z.string().optional(),
  workEndTime: z.string().optional(),
  freeTimeNotes: z.string().optional(),
});

type ScheduleFormValues = z.infer<typeof scheduleSchema>;

export default function SchedulePage() {
  const { data: schedule, isLoading } = useSchedule();
  const updateMutation = useUpdateSchedule();
  const { toast } = useToast();

  const form = useForm<ScheduleFormValues>({
    resolver: zodResolver(scheduleSchema),
    defaultValues: {
      scheduleText: "",
      wakeTime: "",
      sleepTime: "",
      workDays: "",
      workStartTime: "",
      workEndTime: "",
      freeTimeNotes: "",
    },
  });

  useEffect(() => {
    if (schedule) {
      form.reset({
        scheduleText: schedule.scheduleText || "",
        wakeTime: schedule.wakeTime || "",
        sleepTime: schedule.sleepTime || "",
        workDays: schedule.workDays || "",
        workStartTime: schedule.workStartTime || "",
        workEndTime: schedule.workEndTime || "",
        freeTimeNotes: schedule.freeTimeNotes || "",
      });
    }
  }, [schedule, form]);

  const onSubmit = async (values: ScheduleFormValues) => {
    try {
      await updateMutation.mutateAsync({ data: values });
      toast({
        title: "Schedule saved!",
        description: "The AI will now suggest specific times for your tasks.",
      });
    } catch (e) {
      toast({
        title: "Error saving schedule",
        description: "Please try again later.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 pb-12 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 container mx-auto max-w-3xl">
      <Card className="border-border/60 shadow-xl rounded-3xl overflow-hidden">
        <CardHeader className="bg-primary/5 border-b border-border/50 pb-8 pt-8 px-8">
          <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
            <CalendarClock className="w-6 h-6 text-primary" />
          </div>
          <CardTitle className="text-3xl font-display font-bold">Your Weekly Schedule</CardTitle>
          <CardDescription className="text-base text-muted-foreground mt-2 max-w-xl">
            Tell the AI about your typical week so it can accurately find time for your tasks and schedule them when you're most productive.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="scheduleText"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-lg font-semibold text-foreground">General Schedule Description</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="e.g. I work Mon-Fri 9am-5pm, gym on Tuesday and Thursday evenings, free on weekends after 10am" 
                        className="resize-none min-h-[120px] text-base p-4 rounded-xl border-border/60 shadow-sm"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-muted/30 p-6 rounded-2xl border border-border/50">
                <FormField
                  control={form.control}
                  name="wakeTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-foreground/80">Wake Time</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. 7:00 AM" className="bg-background shadow-sm rounded-xl" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="sleepTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-foreground/80">Sleep Time</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. 10:30 PM" className="bg-background shadow-sm rounded-xl" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="workDays"
                  render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel className="font-semibold text-foreground/80">Work Days</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Monday - Friday" className="bg-background shadow-sm rounded-xl" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="workStartTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-foreground/80">Work Starts</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. 9:00 AM" className="bg-background shadow-sm rounded-xl" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="workEndTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-semibold text-foreground/80">Work Ends</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. 5:00 PM" className="bg-background shadow-sm rounded-xl" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="freeTimeNotes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-lg font-semibold text-foreground">Free Time Notes</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="e.g. Evenings after 7pm, weekends" 
                        className="resize-none min-h-[100px] text-base p-4 rounded-xl border-border/60 shadow-sm"
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <Button 
                type="submit" 
                size="lg" 
                className="w-full sm:w-auto h-14 px-8 rounded-xl font-bold text-lg hover-elevate active-elevate-2 shadow-md"
                disabled={updateMutation.isPending}
              >
                {updateMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Save className="w-5 h-5 mr-2" />}
                {updateMutation.isPending ? "Saving..." : "Save Schedule"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
