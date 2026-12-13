import { useCallback, useEffect, useRef, useState } from "react";
import { bridge } from "./bridge";
import { normaliseLibrary, seedLibrary } from "./library";
import type { Library } from "./types";

export type LibraryStore = {
  library: Library;
  ready: boolean;
  problem: string | null;
  commit: (update: (library: Library) => Library) => Promise<void>;
  clearProblem: () => void;
};

export function useLibrary(): LibraryStore {
  const [library, setLibrary] = useState<Library>({ version: 1, prompts: [] });
  const [ready, setReady] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const current = useRef(library);

  useEffect(() => {
    let alive = true;

    void (async () => {
      try {
        const raw = await bridge.loadLibrary();
        if (!alive) return;

        if (!raw) {
          const seeded = seedLibrary();
          current.current = seeded;
          setLibrary(seeded);
          await bridge.saveLibrary(JSON.stringify(seeded, null, 2));
          return;
        }

        let parsed: unknown = null;
        try {
          parsed = JSON.parse(raw);
        } catch {
          setProblem(
            "That library file wouldn't parse, so you're on an empty shelf. Your old file is kept as library.json.bak.",
          );
        }

        const loaded = normaliseLibrary(parsed);
        current.current = loaded;
        setLibrary(loaded);
      } catch (error) {
        if (alive) setProblem(`Couldn't open the library: ${String(error)}`);
      } finally {
        if (alive) setReady(true);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  const commit = useCallback(async (update: (library: Library) => Library) => {
    const next = update(current.current);
    current.current = next;
    setLibrary(next);
    try {
      await bridge.saveLibrary(JSON.stringify(next, null, 2));
      setProblem(null);
    } catch (error) {
      setProblem(`Couldn't save that change: ${String(error)}`);
    }
  }, []);

  const clearProblem = useCallback(() => setProblem(null), []);

  return { library, ready, problem, commit, clearProblem };
}
