// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useNotificationStore } from "@/stores/notification-store";
import { Toaster } from "./toaster";

beforeEach(() => {
  vi.useFakeTimers();
  useNotificationStore.setState({ message: "" });
});
afterEach(() => vi.useRealTimers());

it("shows a notification until it is closed or five seconds pass", () => {
  render(<Toaster />);
  expect(screen.queryByRole("status")).not.toBeInTheDocument();

  act(() =>
    useNotificationStore.getState().notify("Categoriile au fost salvate."),
  );
  expect(screen.getByRole("status")).toHaveTextContent(
    "Categoriile au fost salvate.",
  );

  fireEvent.click(screen.getByRole("button", { name: "Închide notificarea" }));
  expect(screen.queryByRole("status")).not.toBeInTheDocument();

  act(() => useNotificationStore.getState().notify("Ordinea a fost salvată."));
  act(() => vi.advanceTimersByTime(4999));
  expect(screen.getByRole("status")).toBeInTheDocument();
  act(() => vi.advanceTimersByTime(1));
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
});
