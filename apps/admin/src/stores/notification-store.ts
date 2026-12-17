import { create } from "zustand";

type NotificationState = {
  message: string;
  notify: (message: string) => void;
  dismiss: () => void;
};

export const useNotificationStore = create<NotificationState>()((set) => ({
  message: "",
  notify: (message) => set({ message }),
  dismiss: () => set({ message: "" }),
}));
