import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import type { Collection, PromptDraft } from "../lib/types";
import { CloseIcon, StarIcon } from "./icons";

export type EditorValues = PromptDraft;

type Props = {
  draft: PromptDraft;
  shelves: Collection[];
  isNew: boolean;
  onCancel: () => void;
  onSave: (values: EditorValues) => void;
  onDelete: (() => void) | null;
};

export function PromptEditor({ draft, shelves, isNew, onCancel, onSave, onDelete }: Props) {
  const [title, setTitle] = useState(draft.title);
  const [body, setBody] = useState(draft.body);
  const [collection, setCollection] = useState(draft.collection);
  const [tags, setTags] = useState(draft.tags);
  const [favorite, setFavorite] = useState(draft.favorite);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const canSave = title.trim().length > 0 || body.trim().length > 0;

  function submit(event?: FormEvent) {
    event?.preventDefault();
    if (!canSave) return;
    onSave({ id: draft.id, title, body, collection, tags, favorite });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onCancel();
      return;
    }
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      submit();
    }
  }

  return (
    <div className="scrim" onMouseDown={(event) => event.target === event.currentTarget && onCancel()}>
      <form className="sheet" onSubmit={submit} onKeyDown={handleKeyDown} aria-label={isNew ? "New prompt" : "Edit prompt"}>
        <div className="sheet-head">
          <span className="sheet-kicker">{isNew ? "A new leaf" : "Editing"}</span>
          <button type="button" className="icon-btn" aria-label="Close editor" onClick={onCancel}>
            <CloseIcon />
          </button>
        </div>

        <div className="sheet-title-row">
          <input
            ref={titleRef}
            className="sheet-title"
            placeholder="Untitled prompt"
            value={title}
            autoFocus={isNew}
            spellCheck={false}
            aria-label="Prompt title"
            onChange={(event) => setTitle(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                bodyRef.current?.focus();
              }
            }}
          />
          <button
            type="button"
            className="icon-btn sheet-star"
            aria-pressed={favorite}
            aria-label={favorite ? "Remove from favourites" : "Add to favourites"}
            onClick={() => setFavorite((value) => !value)}
          >
            <StarIcon filled={favorite} size={16} className={favorite ? "is-starred" : undefined} />
          </button>
        </div>

        <div className="sheet-row">
          <label className="field">
            <span className="field-label">Shelf</span>
            <input
              className="field-input"
              placeholder="unfiled"
              value={collection}
              spellCheck={false}
              onChange={(event) => setCollection(event.target.value)}
            />
          </label>
          <label className="field">
            <span className="field-label">Tags</span>
            <input
              className="field-input"
              placeholder="comma, separated"
              value={tags}
              spellCheck={false}
              onChange={(event) => setTags(event.target.value)}
            />
          </label>
        </div>

        {shelves.length > 0 && (
          <div className="shelf-picks" aria-label="Existing shelves">
            {shelves.map((shelf) => (
              <button
                key={shelf.name}
                type="button"
                className="shelf-pick"
                data-active={collection === shelf.name || undefined}
                onClick={() => setCollection(collection === shelf.name ? "" : shelf.name)}
              >
                <span className="shelf-dot" style={{ background: shelf.color }} />
                {shelf.name}
              </button>
            ))}
          </div>
        )}

        <label className="field field-body">
          <span className="field-label">The prompt itself</span>
          <textarea
            ref={bodyRef}
            className="sheet-body"
            placeholder="Write the prompt you'd paste into any model…"
            value={body}
            autoFocus={!isNew}
            spellCheck={false}
            onChange={(event) => setBody(event.target.value)}
          />
        </label>

        <div className="sheet-foot">
          {onDelete ? (
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => (confirmDelete ? onDelete() : setConfirmDelete(true))}
              onBlur={() => setConfirmDelete(false)}
            >
              {confirmDelete ? "Delete for good" : "Delete"}
            </button>
          ) : (
            <span className="sheet-note">⌘↵ to file it away</span>
          )}
          <div className="sheet-foot-right">
            <button type="button" className="btn" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={!canSave}>
              {isNew ? "Add to library" : "Save"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
