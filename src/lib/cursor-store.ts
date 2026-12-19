// Lightweight external store for custom cursor labels so pointerover updates
// only re-render CustomCursor instead of MotionProvider and its consumers.
type Listener = () => void;

let currentLabel: string | null = null;
const listeners = new Set<Listener>();

export function getCursorLabel(): string | null {
  return currentLabel;
}

export function setCursorLabel(label: string | null): void {
  if (currentLabel === label) return;
  currentLabel = label;
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeCursorLabel(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
