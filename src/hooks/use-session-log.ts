import { useCallback, useEffect, useState } from "react";

import { sortEntries, type SessionEntry } from "@/lib/session-log";

const KEY = "voltreal.sessions.v1";

type Draft = Omit<SessionEntry, "id">;

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

/** Charging sessions the user recorded, kept in this browser's localStorage. */
export function useSessionLog() {
  const [entries, setEntries] = useState<SessionEntry[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) setEntries(sortEntries(JSON.parse(raw) as SessionEntry[]));
    } catch {
      /* ignore unreadable storage */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(entries));
    } catch {
      /* ignore storage errors */
    }
  }, [entries, loaded]);

  const add = useCallback(
    (d: Draft) => setEntries((list) => sortEntries([...list, { ...d, id: newId() }])),
    [],
  );
  const addMany = useCallback(
    (ds: Draft[]) =>
      setEntries((list) => sortEntries([...list, ...ds.map((d) => ({ ...d, id: newId() }))])),
    [],
  );
  const edit = useCallback(
    (id: string, d: Draft) =>
      setEntries((list) => sortEntries(list.map((e) => (e.id === id ? { ...d, id } : e)))),
    [],
  );
  const remove = useCallback(
    (id: string) => setEntries((list) => list.filter((e) => e.id !== id)),
    [],
  );

  return { entries, loaded, add, addMany, edit, remove };
}

export type SessionLog = ReturnType<typeof useSessionLog>;
