import { useRef, useState } from "react";

export enum ArticleSwipeIntent {
  read = "read",
  dismiss = "dismiss",
}

export enum ArticleSwipePhase {
  pulling = "pulling",
  armed = "armed",
}

enum ArticleSwipeStateKind {
  idle = "idle",
  pressed = "pressed",
  swiping = "swiping",
  committed = "committed",
}

type ArticleSwipeState =
  | { kind: ArticleSwipeStateKind.idle }
  | { kind: ArticleSwipeStateKind.pressed; start: number; at: number }
  | { kind: ArticleSwipeStateKind.swiping; start: number; at: number; offset: number }
  | { kind: ArticleSwipeStateKind.committed; offset: number };

const SLOP = 8;
const COMMIT = 96;
const LIMIT = 160;
const FLICK = 40;
const FLICK_MS = 200;

const idle: ArticleSwipeState = { kind: ArticleSwipeStateKind.idle };

export function useArticleSwipe(config: {
  onRead: () => Promise<Response | undefined>;
  onDismiss: () => Promise<Response | undefined>;
}) {
  const current = useRef<ArticleSwipeState>(idle);
  const [state, setState] = useState<ArticleSwipeState>(idle);

  function set(next: ArticleSwipeState) {
    current.current = next;
    setState(next);
  }

  const committed = state.kind === ArticleSwipeStateKind.committed;
  const offset = state.kind === ArticleSwipeStateKind.swiping || committed ? state.offset : 0;

  return {
    kind: state.kind,
    intent:
      Math.abs(offset) > SLOP ? (offset > 0 ? ArticleSwipeIntent.read : ArticleSwipeIntent.dismiss) : null,
    phase: committed || Math.abs(offset) >= COMMIT ? ArticleSwipePhase.armed : ArticleSwipePhase.pulling,
    translate: committed ? `${Math.sign(offset) * 100}%` : `${offset}px`,
    handlers: {
      onPointerDown(event: React.PointerEvent<HTMLElement>) {
        if (!(event.isPrimary && event.pointerType === "touch")) return;

        set({ kind: ArticleSwipeStateKind.pressed, start: event.clientX, at: event.timeStamp });
      },
      onPointerMove(event: React.PointerEvent<HTMLElement>) {
        const previous = current.current;

        if (
          previous.kind !== ArticleSwipeStateKind.pressed &&
          previous.kind !== ArticleSwipeStateKind.swiping
        ) {
          return;
        }

        const offset = Math.max(-LIMIT, Math.min(LIMIT, event.clientX - previous.start));

        if (previous.kind === ArticleSwipeStateKind.pressed && Math.abs(offset) <= SLOP) return;

        set({ kind: ArticleSwipeStateKind.swiping, start: previous.start, at: previous.at, offset });

        if (previous.kind === ArticleSwipeStateKind.pressed)
          event.currentTarget.setPointerCapture(event.pointerId);
      },
      async onPointerUp(event: React.PointerEvent<HTMLElement>) {
        const previous = current.current;

        if (previous.kind !== ArticleSwipeStateKind.swiping) return set(idle);

        const flick = event.timeStamp - previous.at <= FLICK_MS && Math.abs(previous.offset) >= FLICK;

        if (!(flick || Math.abs(previous.offset) >= COMMIT)) return set(idle);

        set({ kind: ArticleSwipeStateKind.committed, offset: previous.offset });

        const response = await (previous.offset > 0 ? config.onRead() : config.onDismiss());

        if (!response) set(idle);
      },
      onPointerCancel() {
        set(idle);
      },
    },
  };
}
