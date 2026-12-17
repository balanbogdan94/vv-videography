// Returns a copy with the item at `index` swapped with its neighbour at `index + delta`, or null when either is out of range.
export function swapItems<T>(
  items: T[],
  index: number,
  delta: number,
): T[] | null {
  const current = items[index];
  const target = items[index + delta];
  if (current === undefined || target === undefined) return null;
  const next = [...items];
  next[index] = target;
  next[index + delta] = current;
  return next;
}
