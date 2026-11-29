import { useEffect, useState } from 'react';

// The stills manifest written by tools/webcams/capture.mjs at deploy time; null until loaded or when there is none
// (local dev, or before the first daytime capture).
export function useWebcams() {
  const [manifest, setManifest] = useState(null);
  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`${import.meta.env.BASE_URL}webcams/webcams.json`, { signal: ctrl.signal, cache: 'no-cache' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setManifest(data?.cams ? data : null))
      .catch(() => {});
    return () => ctrl.abort();
  }, []);
  return manifest;
}
