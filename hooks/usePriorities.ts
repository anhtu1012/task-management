/* eslint-disable @typescript-eslint/no-explicit-any */
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { priorityApi, CreatePriorityDto } from "@/apis/priority.api";

export const usePriorities = (params: any = { page: 1, limit: 10 }) => {
  const queryClient = useQueryClient();

  const prioritiesQuery = useQuery({
    queryKey: ["priorities", params],
    queryFn: async () => {
      const response = await priorityApi.getPriorities(params);
      return response;
    },
  });

  const createPriorityMutation = useMutation({
    mutationFn: (data: CreatePriorityDto) => priorityApi.createPriority(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["priorities"] });
    },
  });

  const updatePriorityMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreatePriorityDto }) => 
      priorityApi.updatePriority(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["priorities"] });
    },
  });

  const deletePriorityMutation = useMutation({
    mutationFn: (id: string) => priorityApi.hardDeletePriority(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["priorities"] });
    },
  });

  return {
    prioritiesQuery,
    createPriorityMutation,
    updatePriorityMutation,
    deletePriorityMutation,
  };
};
