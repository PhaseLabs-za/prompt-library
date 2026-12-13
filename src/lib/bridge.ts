import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import { getCurrentWindow } from "@tauri-apps/api/window";

/**
 * Everything the UI needs from the host. Falls back to the browser when the
 * page is opened with plain `vite` so the design can be iterated on without
 * rebuilding the app.
 */
const inTauri = typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

export const bridge = {
  native: inTauri,

  async loadLibrary(): Promise<string | null> {
    if (inTauri) return invoke<string | null>("load_library");
    return localStorage.getItem("prompt-library:library");
  },

  async saveLibrary(json: string): Promise<void> {
    if (inTauri) {
      await invoke("save_library", { json });
      return;
    }
    localStorage.setItem("prompt-library:library", json);
  },

  async copyAndDismiss(text: string): Promise<void> {
    if (inTauri) {
      await invoke("copy_and_dismiss", { text });
      return;
    }
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Browsers can refuse clipboard access without a gesture; the toast still
      // tells the truth about what was attempted.
    }
  },

  async dismiss(): Promise<void> {
    if (inTauri) await invoke("hide_window");
  },

  async location(): Promise<string | null> {
    if (inTauri) return invoke<string>("library_location");
    return null;
  },

  async onSummon(handler: () => void): Promise<UnlistenFn> {
    if (!inTauri) return () => {};
    return listen("library://summoned", handler);
  },

  async onFocusChanged(handler: (focused: boolean) => void): Promise<UnlistenFn> {
    if (!inTauri) return () => {};
    return getCurrentWindow().onFocusChanged(({ payload }) => handler(payload));
  },
};
