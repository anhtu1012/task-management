/* eslint-disable @typescript-eslint/no-explicit-any */
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { statusApi, CreateStatusDto } from "@/apis/status.api";

export const useStatuses = (params: any = { page: 1, limit: 10 }) => {
  const queryClient = useQueryClient();

  const statusesQuery = useQuery({
    queryKey: ["statuses", params],
    queryFn: async () => {
      const response = await statusApi.getStatuses(params);
      return response;
    },
  });

  const createStatusMutation = useMutation({
    mutationFn: (data: CreateStatusDto) => statusApi.createStatus(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["statuses"] });
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreateStatusDto }) => 
      statusApi.updateStatus(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["statuses"] });
    },
  });

  const deleteStatusMutation = useMutation({
    mutationFn: (id: string) => statusApi.hardDeleteStatus(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["statuses"] });
    },
  });

  return {
    statusesQuery,
    createStatusMutation,
    updateStatusMutation,
    deleteStatusMutation,
  };
};
