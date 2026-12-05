import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, errorMessage, write } from "@/lib/api";
export function useData<T>(path: string) {
  return useQuery({
    queryKey: ["college", path],
    queryFn: ({ signal }) => api<T>(path, signal),
  });
}
export function useSave() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      method,
      path,
      data,
    }: {
      method: Parameters<typeof write>[0];
      path: string;
      data?: unknown;
    }) => write(method, path, data),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ["college"] });
      toast.success("Changes saved");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
}
