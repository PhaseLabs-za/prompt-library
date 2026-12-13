type Props = {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function Toast({ message, actionLabel, onAction }: Props) {
  return (
    <div className="toast" role="status" aria-live="polite">
      <span className="toast-message">{message}</span>
      {actionLabel && onAction && (
        <button type="button" className="toast-action" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}

export function Hints() {
  return (
    <footer className="hints">
      <span className="hint">
        <kbd>↑</kbd>
        <kbd>↓</kbd> browse
      </span>
      <span className="hint">
        <kbd>↵</kbd> copy
      </span>
      <span className="hint">
        <kbd>⌘</kbd>
        <kbd>N</kbd> new
      </span>
      <span className="hint">
        <kbd>⌘</kbd>
        <kbd>E</kbd> edit
      </span>
      <span className="hint">
        <kbd>⌘</kbd>
        <kbd>⌫</kbd> remove
      </span>
      <span className="hint hint-quiet">
        <kbd>esc</kbd> close
      </span>
    </footer>
  );
}
