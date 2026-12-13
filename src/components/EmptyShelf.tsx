type Variant = "library" | "search" | "favorites" | "shelf" | "recent";

type Props = {
  variant: Variant;
  query?: string;
  onPrimary: () => void;
  primaryLabel: string;
};

const COPY: Record<Variant, { title: string; line: string }> = {
  library: { title: "An empty library", line: "Every collection starts with one good prompt." },
  search: { title: "Nothing on these shelves", line: "No prompt matches what you're looking for." },
  favorites: { title: "No favourites yet", line: "Star the prompts you keep coming back to." },
  shelf: { title: "This shelf is bare", line: "File a prompt here and it will live on this shelf." },
  recent: { title: "Nothing used yet", line: "The prompts you copy will line up here." },
};

export function EmptyShelf({ variant, query, onPrimary, primaryLabel }: Props) {
  const copy = COPY[variant];
  return (
    <div className="empty">
      <svg className="empty-art" viewBox="0 0 240 132" role="presentation" aria-hidden="true">
        <rect x="24" y="99" width="192" height="7" rx="3.5" fill="#E0D3BA" />
        <rect x="36" y="53" width="23" height="46" rx="4" fill="#B85C38" opacity="0.9" />
        <rect x="41.5" y="61" width="12" height="2.2" rx="1.1" fill="#FAF6EE" opacity="0.75" />
        <rect x="41.5" y="87" width="12" height="2.2" rx="1.1" fill="#FAF6EE" opacity="0.75" />
        <rect x="64" y="63" width="19" height="36" rx="3.5" fill="#6C8467" opacity="0.9" />
        <rect x="94" y="45" width="27" height="54" rx="5" fill="none" stroke="#C3B49B" strokeWidth="1.8" strokeDasharray="4 5.5" />
        <path d="M104 60h7M104 70h7M104 80h4" stroke="#C3B49B" strokeWidth="1.6" strokeLinecap="round" />
        <rect x="131" y="57" width="21" height="42" rx="4" fill="#6B85A3" opacity="0.9" />
        <path d="M163 99 178 41" stroke="#C99A3E" strokeWidth="17" strokeLinecap="round" />
        <path d="M163 99 178 41" stroke="#FAF6EE" strokeWidth="1.6" strokeLinecap="round" opacity="0.45" />
        <path d="M44 34c1.6 1.6 1.6 3.4 0 5-1.6-1.6-1.6-3.4 0-5Z" fill="#C99A3E" />
        <path d="M148 28c1.5 1.5 1.5 3.2 0 4.7-1.5-1.5-1.5-3.2 0-4.7Z" fill="#B85C38" opacity="0.7" />
        <path d="M196 62c1.2 1.2 1.2 2.6 0 3.8-1.2-1.2-1.2-2.6 0-3.8Z" fill="#6B85A3" opacity="0.8" />
      </svg>
      <h3 className="empty-title">{copy.title}</h3>
      <p className="empty-line">{copy.line}</p>
      {variant === "search" && query && <p className="empty-query">“{query}”</p>}
      <button type="button" className="btn btn-primary empty-btn" onClick={onPrimary}>
        {primaryLabel}
      </button>
    </div>
  );
}
