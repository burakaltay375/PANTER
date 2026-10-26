import { useCallback, useEffect, useState } from "react";

export function useAdminResource<T>(enabled: boolean, loader: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    setError("");

    try {
      setData(await loader());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Beklenmeyen bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  }, [enabled, loader]);

  useEffect(() => {
    if (!enabled) return;

    let active = true;
    void Promise.resolve()
      .then(() => {
        if (!active) return undefined;
        setLoading(true);
        setError("");
        return loader();
      })
      .then((result) => {
        if (active && result !== undefined) setData(result);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "Beklenmeyen bir hata oluştu.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [enabled, loader]);

  return {
    data,
    setData,
    loading: loading || (enabled && data === null && error === ""),
    error,
    reload,
  };
}
