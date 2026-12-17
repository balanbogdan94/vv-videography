import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNotificationStore } from "@/stores/notification-store";

export function useCommand<T>(
  action: (input: T) => Promise<unknown>,
  message: string | ((input: T) => string),
) {
  const client = useQueryClient();
  const notify = useNotificationStore((state) => state.notify);
  return useMutation({
    mutationFn: action,
    onSuccess: (_, input) => {
      void client.invalidateQueries({ queryKey: ["snapshot"] });
      notify(typeof message === "string" ? message : message(input));
    },
  });
}
