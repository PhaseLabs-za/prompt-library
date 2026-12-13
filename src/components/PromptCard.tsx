import type { CSSProperties } from "react";
import { colorFor } from "../lib/library";
import type { Prompt } from "../lib/types";
import { PencilIcon, StarIcon } from "./icons";

type Props = {
  prompt: Prompt;
  selected: boolean;
  onCopy: () => void;
  onSelect: () => void;
  onEdit: () => void;
  onToggleFavorite: () => void;
};

export function PromptCard({ prompt, selected, onCopy, onSelect, onEdit, onToggleFavorite }: Props) {
  const color = prompt.collection.trim() ? colorFor(prompt.collection) : "#B9AC98";
  const style = { "--spine": color } as CSSProperties;
  // Blank lines in a prompt are structure, not preview material.
  const preview = prompt.body.replace(/\s*\n\s*/g, " ").trim();

  return (
    <li className="card" data-selected={selected || undefined} style={style} onMouseEnter={onSelect}>
      <button
        type="button"
        className="card-hit"
        tabIndex={selected ? 0 : -1}
        aria-label={`Copy “${prompt.title}”`}
        onFocus={onSelect}
        onClick={onCopy}
      />
      <span className="card-spine" aria-hidden="true" />
      <div className="card-inner">
        <h3 className="card-title">{prompt.title}</h3>
        <div className="card-preview">
          <p className="card-body">{preview}</p>
        </div>
        <div className="card-foot">
          {prompt.collection.trim() ? (
            <span className="chip chip-shelf">{prompt.collection}</span>
          ) : (
            <span className="chip chip-quiet">unshelved</span>
          )}
          {prompt.tags.slice(0, 2).map((tag) => (
            <span key={tag} className="chip">
              #{tag}
            </span>
          ))}
          {prompt.useCount > 0 && <span className="card-uses">used {prompt.useCount}×</span>}
        </div>
      </div>
      <div className="card-actions">
        <button
          type="button"
          className="icon-btn"
          data-own-enter
          aria-pressed={prompt.favorite}
          aria-label={prompt.favorite ? "Remove from favourites" : "Add to favourites"}
          onClick={(event) => {
            event.stopPropagation();
            onToggleFavorite();
          }}
        >
          <StarIcon filled={prompt.favorite} className={prompt.favorite ? "is-starred" : undefined} />
        </button>
        <button
          type="button"
          className="icon-btn icon-btn-edit"
          data-own-enter
          aria-label={`Edit “${prompt.title}”`}
          onClick={(event) => {
            event.stopPropagation();
            onEdit();
          }}
        >
          <PencilIcon />
        </button>
      </div>
    </li>
  );
}
