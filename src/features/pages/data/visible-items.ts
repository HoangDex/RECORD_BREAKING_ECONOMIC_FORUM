export function selectVisibleItems<T,>(
  items: T[],
  visibleIds: string[] | null | undefined,
  keys: (item: T) => string[],
): T[] {
  if (visibleIds == null) return items;

  const byId = new Map<string, T>();
  for (const item of items) {
    for (const key of keys(item)) {
      if (!byId.has(key)) byId.set(key, item);
    }
  }
  const selected = new Set<T>();
  for (const id of visibleIds) {
    const item = byId.get(id);
    if (item !== undefined) selected.add(item);
  }
  return [...selected];
}
