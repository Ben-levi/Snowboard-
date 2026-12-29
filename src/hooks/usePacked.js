import { useCallback, useEffect, useState } from 'react';
import { packedKey, parsePacked, serializePacked, togglePacked } from '../lib/packed.js';

function read(key) {
  try {
    return parsePacked(localStorage.getItem(key));
  } catch {
    return new Set();
  }
}

// This person's own ticks on the shared list, kept in this browser (src/lib/packed.js).
export function usePacked(tripCode) {
  const key = packedKey(tripCode);
  const [packed, setPacked] = useState(() => read(key));

  useEffect(() => setPacked(read(key)), [key]);

  const save = useCallback(
    (next) => {
      setPacked(next);
      try {
        if (next.size) localStorage.setItem(key, serializePacked(next));
        else localStorage.removeItem(key);
      } catch {
        // Private mode or full storage: the ticks still work until the page closes.
      }
    },
    [key],
  );

  const toggle = useCallback((id) => save(togglePacked(packed, id)), [packed, save]);
  const clear = useCallback(() => save(new Set()), [save]);
  return { packed, toggle, clear };
}
