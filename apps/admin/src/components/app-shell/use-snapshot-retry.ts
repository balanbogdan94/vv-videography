import { useState } from "react";

export function useSnapshotRetry(refetch: () => Promise<unknown>) {
  const [retrying, setRetrying] = useState(false);
  async function retry() {
    setRetrying(true);
    try {
      await refetch();
    } finally {
      setRetrying(false);
    }
  }
  return { retrying, retry };
}
