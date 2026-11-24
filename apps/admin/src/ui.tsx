import { useEffect, useRef, type ReactNode } from "react";
import {
  WarningCircle,
  ArrowClockwise,
  FilmStrip,
  X,
} from "@phosphor-icons/react";
import { errorMessage } from "./state";
export function ErrorBox({
  error,
  retry,
}: {
  error: unknown;
  retry?: () => void;
}) {
  return (
    <div className="error-box" role="alert">
      <WarningCircle size={24} weight="light" />
      <p>{errorMessage(error)}</p>
      {retry && (
        <button className="button secondary" type="button" onClick={retry}>
          <ArrowClockwise size={18} />
          Reîncearcă
        </button>
      )}
    </div>
  );
}
export function Loading() {
  return (
    <div className="loading" role="status" aria-label="Se încarcă">
      <div className="skeleton" />
      <div className="skeleton" />
      <div className="skeleton" />
      <span className="muted">Se încarcă biblioteca…</span>
    </div>
  );
}
export function Empty({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <section className="empty">
      <FilmStrip size={36} weight="light" />
      <h2>{title}</h2>
      {children}
    </section>
  );
}
export function Dialog({
  title,
  children,
  close,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
    return () => ref.current?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      aria-labelledby="dialog-title"
    >
      <header>
        <h2 id="dialog-title">{title}</h2>
        <button
          type="button"
          className="icon-button"
          onClick={close}
          aria-label="Închide"
        >
          <X size={22} />
        </button>
      </header>
      {children}
    </dialog>
  );
}
