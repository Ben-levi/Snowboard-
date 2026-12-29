// "What I packed": on the live site the shared list is read-only, so each person ticks items for
// themselves. The ticks stay in this browser only (localStorage), never in Firestore.

export const packedKey = (tripCode) => `snowcrew:packed:${tripCode}`;
export const packedId = (groupId, itemId) => `${groupId}/${itemId}`;

export function parsePacked(raw) {
  try {
    const list = JSON.parse(raw ?? '[]');
    return new Set(Array.isArray(list) ? list.filter((x) => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

export const serializePacked = (packed) => JSON.stringify([...packed].sort());

export function togglePacked(packed, id) {
  const next = new Set(packed);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}

// The groups as this person sees them: an item is done when they ticked it here.
export function withPacked(groups, packed) {
  return groups.map((g) => ({
    ...g,
    items: Object.fromEntries(
      Object.entries(g.items ?? {}).map(([id, item]) => [id, { ...item, done: packed.has(packedId(g.id, id)) }]),
    ),
  }));
}

// Ticks for items that are still on the list (removed items don't count).
export function livePacked(groups, packed) {
  const ids = new Set(groups.flatMap((g) => Object.keys(g.items ?? {}).map((id) => packedId(g.id, id))));
  return new Set([...packed].filter((id) => ids.has(id)));
}
