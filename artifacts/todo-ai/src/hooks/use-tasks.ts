import { useQueryClient } from "@tanstack/react-query";
import {
  useListTasks as useOrvalListTasks,
  useCreateTask as useOrvalCreateTask,
  useUpdateTask as useOrvalUpdateTask,
  useDeleteTask as useOrvalDeleteTask,
  useAnalyzeTask as useOrvalAnalyzeTask,
  getListTasksQueryKey
} from "@workspace/api-client-react";

/**
 * Wrappers around the generated API client hooks to provide
 * automatic React Query cache invalidation upon successful mutations.
 */

export function useTasks() {
  return useOrvalListTasks();
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useOrvalCreateTask({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListTasksQueryKey() });
      }
    }
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();
  return useOrvalUpdateTask({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListTasksQueryKey() });
      }
    }
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();
  return useOrvalDeleteTask({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListTasksQueryKey() });
      }
    }
  });
}

export function useAnalyzeTask() {
  return useOrvalAnalyzeTask();
}
