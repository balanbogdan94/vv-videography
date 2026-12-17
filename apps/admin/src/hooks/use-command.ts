import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useStudio } from "@/providers/studio-provider";

export function useCommand<T>(
  action: (input: T) => Promise<unknown>,
  message: string | ((input: T) => string),
) {
  const client = useQueryClient(),
    { notify } = useStudio();
  return useMutation({
    mutationFn: action,
    onSuccess: (_, input) => {
      void client.invalidateQueries({ queryKey: ["snapshot"] });
      notify(typeof message === "string" ? message : message(input));
    },
  });
}
