import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api";

/**
 * Loads data on mount and whenever `key` changes. `key` must contain everything `fetcher` depends on.
 * `data` keeps the previous result while a new one loads; `loading` is true until the current key has answered.
 */
export function useFetch<T>(fetcher: () => Promise<T>, key: string) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<{ key: string; data?: T; error?: string[] } | null>(null);
  const fullKey = `${key}#${version}`;

  useEffect(() => {
    let cancelled = false;
    fetcher()
      .then((data) => {
        if (!cancelled) setResult({ key: fullKey, data });
      })
      .catch((err) => {
        if (!cancelled) {
          setResult({ key: fullKey, error: err instanceof ApiError ? err.messages : ["Something went wrong."] });
        }
      });
    return () => {
      cancelled = true;
    };
    // fetcher is a new closure every render; fullKey is what identifies the request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fullKey]);

  const current = result?.key === fullKey ? result : null;
  return {
    data: result?.data ?? null,
    error: current?.error ?? [],
    loading: current === null,
    reload: () => setVersion((v) => v + 1),
  };
}
