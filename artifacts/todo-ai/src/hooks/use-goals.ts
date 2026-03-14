import { useQueryClient } from "@tanstack/react-query";
import {
  useListGoals as useOrvalListGoals,
  useCreateGoal as useOrvalCreateGoal,
  useUpdateGoal as useOrvalUpdateGoal,
  useDeleteGoal as useOrvalDeleteGoal,
  getListGoalsQueryKey
} from "@workspace/api-client-react";

export function useGoals() {
  return useOrvalListGoals();
}

export function useCreateGoal() {
  const queryClient = useQueryClient();
  return useOrvalCreateGoal({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListGoalsQueryKey() });
      }
    }
  });
}

export function useUpdateGoal() {
  const queryClient = useQueryClient();
  return useOrvalUpdateGoal({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListGoalsQueryKey() });
      }
    }
  });
}

export function useDeleteGoal() {
  const queryClient = useQueryClient();
  return useOrvalDeleteGoal({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListGoalsQueryKey() });
      }
    }
  });
}
