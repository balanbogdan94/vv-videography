// Romanian counts: 1 rezultat, 2–19 rezultate, 20+ de rezultate.
export function roCount(count: number, one: string, other: string) {
  if (count === 1) return `1 ${one}`;
  const tail = count % 100;
  const needsDe = (tail === 0 && count > 0) || tail >= 20;
  return `${count} ${needsDe ? "de " : ""}${other}`;
}
