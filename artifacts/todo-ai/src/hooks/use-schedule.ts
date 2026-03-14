import { useQueryClient } from "@tanstack/react-query";
import {
  useGetSchedule as useOrvalGetSchedule,
  useUpdateSchedule as useOrvalUpdateSchedule,
  getGetScheduleQueryKey
} from "@workspace/api-client-react";

export function useSchedule() {
  return useOrvalGetSchedule();
}

export function useUpdateSchedule() {
  const queryClient = useQueryClient();
  return useOrvalUpdateSchedule({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetScheduleQueryKey() });
      }
    }
  });
}
