export function dateLabel(date: string) {
  const value = new Date(date);
  return Number.isNaN(value.valueOf())
    ? "—"
    : new Intl.DateTimeFormat("ro-RO", {
        dateStyle: "short",
        timeStyle: "short",
        timeZone: "Europe/Bucharest",
      }).format(value);
}
