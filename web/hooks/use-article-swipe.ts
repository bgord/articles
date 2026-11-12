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
}

enum ArticleSwipeEventKind {
  press = "press",
  move = "move",
  release = "release",
  cancel = "cancel",
}

type ArticleSwipeState =
  | { kind: ArticleSwipeStateKind.idle }
  | { kind: ArticleSwipeStateKind.pressed; start: number }
  | { kind: ArticleSwipeStateKind.swiping; start: number; offset: number };

type ArticleSwipeEvent =
  | { kind: ArticleSwipeEventKind.press; x: number }
  | { kind: ArticleSwipeEventKind.move; x: number }
  | { kind: ArticleSwipeEventKind.release }
  | { kind: ArticleSwipeEventKind.cancel };

const SLOP = 8;
const COMMIT = 96;
const LIMIT = 160;

const idle: ArticleSwipeState = { kind: ArticleSwipeStateKind.idle };

function transition(state: ArticleSwipeState, event: ArticleSwipeEvent): ArticleSwipeState {
  switch (event.kind) {
    case ArticleSwipeEventKind.press:
      return { kind: ArticleSwipeStateKind.pressed, start: event.x };
    case ArticleSwipeEventKind.release:
    case ArticleSwipeEventKind.cancel:
      return idle;
    case ArticleSwipeEventKind.move: {
      if (state.kind === ArticleSwipeStateKind.idle) return state;

      const offset = Math.max(-LIMIT, Math.min(LIMIT, event.x - state.start));

      if (state.kind === ArticleSwipeStateKind.pressed && Math.abs(offset) <= SLOP) return state;

      return { kind: ArticleSwipeStateKind.swiping, start: state.start, offset };
    }
  }
}

function intentOf(offset: number) {
  if (offset > SLOP) return ArticleSwipeIntent.read;
  if (offset < -SLOP) return ArticleSwipeIntent.dismiss;
  return null;
}

function phaseOf(offset: number) {
  return Math.abs(offset) >= COMMIT ? ArticleSwipePhase.armed : ArticleSwipePhase.pulling;
}

export function useArticleSwipe(config: { onRead: () => void; onDismiss: () => void }) {
  const current = useRef<ArticleSwipeState>(idle);
  const [state, setState] = useState<ArticleSwipeState>(idle);

  function send(event: ArticleSwipeEvent) {
    const previous = current.current;
    const next = transition(previous, event);

    current.current = next;
    setState(next);

    return { previous, next };
  }

  const offset = state.kind === ArticleSwipeStateKind.swiping ? state.offset : 0;

  return {
    kind: state.kind,
    intent: intentOf(offset),
    phase: phaseOf(offset),
    offset,
    handlers: {
      onPointerDown(event: React.PointerEvent<HTMLElement>) {
        if (!(event.isPrimary && event.pointerType === "touch")) return;
        send({ kind: ArticleSwipeEventKind.press, x: event.clientX });
      },
      onPointerMove(event: React.PointerEvent<HTMLElement>) {
        const { previous, next } = send({ kind: ArticleSwipeEventKind.move, x: event.clientX });

        if (previous.kind === ArticleSwipeStateKind.pressed && next.kind === ArticleSwipeStateKind.swiping) {
          event.currentTarget.setPointerCapture(event.pointerId);
        }
      },
      onPointerUp() {
        const { previous } = send({ kind: ArticleSwipeEventKind.release });

        if (previous.kind !== ArticleSwipeStateKind.swiping) return;
        if (phaseOf(previous.offset) !== ArticleSwipePhase.armed) return;

        intentOf(previous.offset) === ArticleSwipeIntent.read ? config.onRead() : config.onDismiss();
      },
      onPointerCancel() {
        send({ kind: ArticleSwipeEventKind.cancel });
      },
    },
  };
}
