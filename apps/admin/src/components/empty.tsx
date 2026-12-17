import { type ReactNode } from "react";
import { FilmStrip } from "@phosphor-icons/react";

export function Empty({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <section className="empty">
      <FilmStrip size={36} weight="light" aria-hidden="true" />
      <h2>{title}</h2>
      {children}
    </section>
  );
}
