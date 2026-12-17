import { useEffect } from "react";
import { X } from "@phosphor-icons/react";
import { useNotificationStore } from "@/stores/notification-store";

const DISMISS_AFTER_MS = 5000;

export function Toaster() {
  const message = useNotificationStore((state) => state.message);
  const dismiss = useNotificationStore((state) => state.dismiss);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(dismiss, DISMISS_AFTER_MS);
    return () => clearTimeout(timer);
  }, [message, dismiss]);
  if (!message) return null;
  return (
    <div className="toast" role="status">
      <span>{message}</span>
      <button type="button" aria-label="Închide notificarea" onClick={dismiss}>
        <X size={18} />
      </button>
    </div>
  );
}
