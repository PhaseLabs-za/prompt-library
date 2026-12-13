// SPDX-License-Identifier: AGPL-3.0-or-later
// Copyright (C) 2026 PhaseLabs. Created by clschalkwyk.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { bridge } from "./lib/bridge";
import { collectionsOf, newId, parseTags, titleFromBody } from "./lib/library";
import { viewTitle, visiblePrompts } from "./lib/search";
import type { Prompt, View } from "./lib/types";
import { useLibrary } from "./lib/useLibrary";
import { EmptyShelf } from "./components/EmptyShelf";
import { PromptCard } from "./components/PromptCard";
import { PromptEditor, type EditorValues } from "./components/PromptEditor";
import { Sidebar } from "./components/Sidebar";
import { Hints, Toast } from "./components/Toast";
import { CloseIcon, PlusIcon, SearchIcon } from "./components/icons";

type ToastState = {
  id: number;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
};

function columnCount(element: HTMLElement | null): number {
  if (!element) return 1;
  const columns = getComputedStyle(element).gridTemplateColumns.split(" ").filter(Boolean).length;
  return Math.max(1, columns);
}

export default function App() {
  const { library, ready, problem, commit, clearProblem } = useLibrary();

  const [query, setQuery] = useState("");
  const [view, setView] = useState<View>({ kind: "all" });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editor, setEditor] = useState<EditorValues | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [entering, setEntering] = useState(true);
  const [summons, setSummons] = useState(0);

  const searchRef = useRef<HTMLInputElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const lastCopied = useRef<string | null>(null);
  const dirty = useRef(false);
  const focusedSince = useRef(0);
  const toastSeq = useRef(0);

  const prompts = library.prompts;
  const collections = useMemo(() => collectionsOf(prompts), [prompts]);
  const visible = useMemo(() => visiblePrompts(prompts, view, query), [prompts, view, query]);
  const selected = useMemo(
    () => visible.find((prompt) => prompt.id === selectedId) ?? null,
    [visible, selectedId],
  );

  const showToast = useCallback((message: string, action?: { label: string; run: () => void }) => {
    toastSeq.current += 1;
    setToast({ id: toastSeq.current, message, actionLabel: action?.label, onAction: action?.run });
  }, []);

  useEffect(() => {
    dirty.current = editor !== null;
  }, [editor]);

  /* ---------------------------------------------------------------- summon */

  useEffect(() => {
    let unlisten: (() => void) | undefined;
    void bridge.onSummon(() => setSummons((count) => count + 1)).then((fn) => {
      unlisten = fn;
    });
    return () => unlisten?.();
  }, []);

  useEffect(() => {
    setQuery("");
    setEditor(null);
    setView({ kind: "all" });
    setEntering(true);
    searchRef.current?.focus();
    if (lastCopied.current) showToast(`Copied “${lastCopied.current}”`);
    const timer = window.setTimeout(() => setEntering(false), 340);
    return () => window.clearTimeout(timer);
  }, [summons, showToast]);

  useEffect(() => {
    let unlisten: (() => void) | undefined;
    void bridge.onFocusChanged((focused) => {
      if (focused) {
        focusedSince.current = Date.now();
        return;
      }
      // Summoning briefly flips focus while macOS activates the app; only treat
      // a loss of focus as "the reader clicked away" once the window has
      // actually held the keyboard for a moment.
      if (Date.now() - focusedSince.current < 400) return;
      if (!dirty.current) void bridge.dismiss();
    }).then((fn) => {
      unlisten = fn;
    });
    return () => unlisten?.();
  }, []);

  /* --------------------------------------------------------------- actions */

  const startNew = useCallback(() => {
    setEditor({
      id: null,
      title: "",
      body: "",
      collection: view.kind === "collection" ? view.name : "",
      tags: "",
      favorite: false,
    });
  }, [view]);

  const startEditing = useCallback((prompt: Prompt) => {
    setEditor({
      id: prompt.id,
      title: prompt.title,
      body: prompt.body,
      collection: prompt.collection,
      tags: prompt.tags.join(", "),
      favorite: prompt.favorite,
    });
  }, []);

  const saveDraft = useCallback(
    (values: EditorValues) => {
      const now = new Date().toISOString();
      const title = values.title.trim() || titleFromBody(values.body);
      const collection = values.collection.trim();
      const tags = parseTags(values.tags);

      if (values.id) {
        const id = values.id;
        void commit((current) => ({
          ...current,
          prompts: current.prompts.map((prompt) =>
            prompt.id === id
              ? {
                  ...prompt,
                  title,
                  body: values.body,
                  collection,
                  tags,
                  favorite: values.favorite,
                  updatedAt: now,
                }
              : prompt,
          ),
        }));
        setSelectedId(id);
      } else {
        const prompt: Prompt = {
          id: newId(),
          title,
          body: values.body,
          collection,
          tags,
          favorite: values.favorite,
          createdAt: now,
          updatedAt: now,
          useCount: 0,
          lastUsedAt: null,
        };
        void commit((current) => ({ ...current, prompts: [prompt, ...current.prompts] }));
        setSelectedId(prompt.id);
        if (view.kind === "favorites" || (view.kind === "collection" && view.name !== collection)) {
          setView({ kind: "all" });
        }
      }

      setEditor(null);
      searchRef.current?.focus();
    },
    [commit, view],
  );

  const copyPrompt = useCallback(
    async (prompt: Prompt) => {
      const now = new Date().toISOString();
      const used: Prompt = { ...prompt, useCount: prompt.useCount + 1, lastUsedAt: now };
      lastCopied.current = prompt.title;

      await commit((current) => ({
        ...current,
        prompts: current.prompts.map((entry) => (entry.id === prompt.id ? used : entry)),
      }));

      try {
        await bridge.copyAndDismiss(prompt.body);
      } catch (error) {
        showToast(`Couldn't copy that one: ${String(error)}`);
      }
    },
    [commit, showToast],
  );

  const removePrompt = useCallback(
    (prompt: Prompt) => {
      void commit((current) => ({
        ...current,
        prompts: current.prompts.filter((entry) => entry.id !== prompt.id),
      }));
      showToast(`Removed “${prompt.title}”`, {
        label: "Undo",
        run: () => {
          void commit((current) => ({ ...current, prompts: [prompt, ...current.prompts] }));
          setSelectedId(prompt.id);
          setToast(null);
        },
      });
    },
    [commit, showToast],
  );

  const toggleFavorite = useCallback(
    (prompt: Prompt) => {
      void commit((current) => ({
        ...current,
        prompts: current.prompts.map((entry) =>
          entry.id === prompt.id ? { ...entry, favorite: !entry.favorite } : entry,
        ),
      }));
    },
    [commit],
  );

  /* -------------------------------------------------------------- keyboard */

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (editor) return;

      const target = event.target as HTMLElement | null;
      const inField = target?.tagName === "INPUT" || target?.tagName === "TEXTAREA";
      const mod = event.metaKey || event.ctrlKey;

      if (event.key === "Escape") {
        event.preventDefault();
        if (query) {
          setQuery("");
        } else {
          void bridge.dismiss();
        }
        return;
      }

      if (mod && (event.key.toLowerCase() === "f" || event.key.toLowerCase() === "k")) {
        event.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
        return;
      }

      if (mod && event.key.toLowerCase() === "n") {
        event.preventDefault();
        startNew();
        return;
      }

      if (mod && event.key.toLowerCase() === "e") {
        if (selected) {
          event.preventDefault();
          startEditing(selected);
        }
        return;
      }

      if (mod && (event.key === "Backspace" || event.key === "Delete")) {
        if (selected) {
          event.preventDefault();
          removePrompt(selected);
        }
        return;
      }

      if (event.key === "Enter") {
        if (target instanceof HTMLElement && target.dataset.ownEnter !== undefined) return;
        if (selected) {
          event.preventDefault();
          void copyPrompt(selected);
        }
        return;
      }

      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        if (visible.length === 0) return;
        event.preventDefault();
        const step = event.key === "ArrowDown" ? columnCount(gridRef.current) : -columnCount(gridRef.current);
        const index = Math.max(0, visible.findIndex((prompt) => prompt.id === selectedId));
        const next = Math.min(visible.length - 1, Math.max(0, index + step));
        setSelectedId(visible[next]?.id ?? null);
        return;
      }

      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        if (inField || visible.length === 0) return;
        event.preventDefault();
        const index = Math.max(0, visible.findIndex((prompt) => prompt.id === selectedId));
        const next =
          event.key === "ArrowRight"
            ? Math.min(visible.length - 1, index + 1)
            : Math.max(0, index - 1);
        setSelectedId(visible[next]?.id ?? null);
        return;
      }

      if (!inField && !mod && event.key.length === 1) {
        searchRef.current?.focus();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [editor, query, selected, selectedId, visible, copyPrompt, removePrompt, startNew, startEditing]);

  /* ---------------------------------------------------------------- layout */

  useEffect(() => {
    if (visible.length === 0) {
      setSelectedId(null);
      return;
    }
    setSelectedId((current) =>
      current && visible.some((prompt) => prompt.id === current) ? current : (visible[0]?.id ?? null),
    );
  }, [visible]);

  useEffect(() => {
    if (!selectedId) return;
    gridRef.current
      ?.querySelector<HTMLElement>('[data-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [selectedId]);

  useEffect(() => {
    if (!toast) return;    const timer = window.setTimeout(() => setToast(null), toast.actionLabel ? 7000 : 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const counts = useMemo(    () => ({
      all: prompts.length,
      favorites: prompts.filter((prompt) => prompt.favorite).length,
      recent: prompts.filter((prompt) => prompt.lastUsedAt !== null).length,
    }),
    [prompts],
  );

  const emptyVariant = query.trim()
    ? "search"
    : view.kind === "favorites"
      ? "favorites"
      : view.kind === "recent"
        ? "recent"
        : view.kind === "collection"
          ? "shelf"
          : "library";

  return (
    <div className={`shell${entering ? " is-entering" : ""}`}>
      <Sidebar
        view={view}
        collections={collections}
        counts={counts}
        onSelect={(next) => {
          setView(next);
          setQuery("");
          searchRef.current?.focus();
        }}
      />

      <section className="stage">
        <header className="toolbar">
          <div className="search">
            <SearchIcon className="search-icon" />
            <input
              ref={searchRef}
              className="search-input"
              value={query}
              placeholder="Search your library…"
              aria-label="Search prompts"
              autoFocus
              spellCheck={false}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query ? (
              <button
                type="button"
                className="search-clear"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");
                  searchRef.current?.focus();
                }}
              >
                <CloseIcon />
              </button>
            ) : (
              <kbd className="search-key">⌘F</kbd>
            )}
          </div>
          <button type="button" className="new-btn" onClick={startNew} title="New prompt (⌘N)">
            <PlusIcon />
            <span>New</span>
          </button>
        </header>

        {problem && (
          <div className="problem" role="alert">
            <span>{problem}</span>
            <button type="button" className="icon-btn" aria-label="Dismiss" onClick={clearProblem}>
              <CloseIcon />
            </button>
          </div>
        )}

        <div className="stage-head" data-tauri-drag-region>
          <h2 className="stage-title">
            {view.kind === "collection" && (
              <span
                className="stage-dot"
                style={{ background: collections.find((shelf) => shelf.name === view.name)?.color }}
              />
            )}
            {viewTitle(view)}
          </h2>
          <span className="stage-count">
            {visible.length} {visible.length === 1 ? "prompt" : "prompts"}
          </span>
        </div>

        <div className="stage-body">
          {visible.length > 0 ? (
            <div className="grid" role="list" ref={gridRef}>
              {visible.map((prompt) => (
                <PromptCard
                  key={prompt.id}
                  prompt={prompt}
                  selected={prompt.id === selectedId}
                  onSelect={() => setSelectedId(prompt.id)}
                  onCopy={() => void copyPrompt(prompt)}
                  onEdit={() => startEditing(prompt)}
                  onToggleFavorite={() => toggleFavorite(prompt)}
                />
              ))}
            </div>
          ) : ready ? (
            <EmptyShelf
              variant={emptyVariant}
              query={query}
              primaryLabel={
                query.trim()
                  ? "Clear the search"
                  : view.kind === "collection"
                    ? "Add a prompt here"
                    : "Write a prompt"
              }
              onPrimary={() => {
                if (query.trim()) {
                  setQuery("");
                  searchRef.current?.focus();
                } else {
                  startNew();
                }
              }}
            />
          ) : null}
        </div>

        <Hints />
      </section>

      {editor && (
        <PromptEditor
          draft={editor}
          isNew={editor.id === null}
          shelves={collections}
          onCancel={() => {
            setEditor(null);
            searchRef.current?.focus();
          }}
          onSave={saveDraft}
          onDelete={
            editor.id
              ? () => {
                  const prompt = prompts.find((entry) => entry.id === editor.id);
                  setEditor(null);
                  if (prompt) removePrompt(prompt);
                }
              : null
          }
        />
      )}

      {toast && <Toast message={toast.message} actionLabel={toast.actionLabel} onAction={toast.onAction} />}
    </div>
  );
}
