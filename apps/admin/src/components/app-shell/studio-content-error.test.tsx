// @vitest-environment jsdom
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { StudioContentError } from "./studio-content-error";

it("uses the error as the page heading and prevents duplicate retries", () => {
  const retry = vi.fn();
  const { rerender } = render(
    <StudioContentError retrying={false} onRetry={retry} />,
  );
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
    "Conținut indisponibil.",
  );
  fireEvent.click(screen.getByRole("button", { name: "Reîncearcă" }));
  expect(retry).toHaveBeenCalledTimes(1);

  rerender(<StudioContentError retrying onRetry={retry} />);
  const pending = screen.getByRole("button", { name: "Se reîncarcă…" });
  expect(pending).toHaveAttribute("aria-disabled", "true");
  fireEvent.click(pending);
  expect(retry).toHaveBeenCalledTimes(1);
});
