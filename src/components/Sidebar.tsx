import type { Collection, View } from "../lib/types";
import { SUMMON_KEYS } from "../lib/keys";
import { ClockIcon, LibraryMark, ShelfIcon, StarIcon } from "./icons";

type Props = {
  view: View;
  collections: Collection[];
  counts: { all: number; favorites: number; recent: number };
  onSelect: (view: View) => void;
};

function active(view: View, candidate: View): boolean {
  if (view.kind !== candidate.kind) return false;
  if (view.kind === "collection" && candidate.kind === "collection") {
    return view.name === candidate.name;
  }
  return true;
}

export function Sidebar({ view, collections, counts, onSelect }: Props) {
  return (
    <aside className="shelf-index">
      <div className="brand" data-tauri-drag-region>
        <LibraryMark size={26} />
        <div className="brand-text" data-tauri-drag-region>
          <span className="brand-name">Marginalia</span>
          <span className="brand-sub">prompt library</span>
        </div>
      </div>

      <nav className="index-group" aria-label="Views">
        <button
          type="button"
          className="index-row"
          aria-current={active(view, { kind: "all" })}
          onClick={() => onSelect({ kind: "all" })}
        >
          <ShelfIcon />
          <span className="index-label">All prompts</span>
          <span className="index-count">{counts.all}</span>
        </button>
        <button
          type="button"
          className="index-row"
          aria-current={active(view, { kind: "favorites" })}
          onClick={() => onSelect({ kind: "favorites" })}
        >
          <StarIcon />
          <span className="index-label">Favourites</span>
          <span className="index-count">{counts.favorites}</span>
        </button>
        <button
          type="button"
          className="index-row"
          aria-current={active(view, { kind: "recent" })}
          onClick={() => onSelect({ kind: "recent" })}
        >
          <ClockIcon />
          <span className="index-label">Recently used</span>
          <span className="index-count">{counts.recent}</span>
        </button>
      </nav>

      <div className="shelf-heading">Shelves</div>
      <nav className="index-group shelf-list" aria-label="Shelves">
        {collections.length === 0 ? (
          <p className="shelf-empty">No shelves yet — give a prompt a shelf name and it appears here.</p>
        ) : (
          collections.map((collection) => (
            <button
              key={collection.name}
              type="button"
              className="index-row"
              aria-current={active(view, { kind: "collection", name: collection.name })}
              onClick={() => onSelect({ kind: "collection", name: collection.name })}
            >
              <span className="shelf-dot" style={{ background: collection.color }} />
              <span className="index-label">{collection.name}</span>
              <span className="index-count">{collection.count}</span>
            </button>
          ))
        )}
      </nav>

      <div className="index-foot">
        {SUMMON_KEYS.map((key) => (
          <kbd key={key}>{key}</kbd>
        ))}
        <span>summons</span>
      </div>
    </aside>
  );
}
