import { useRef, useState } from "react";

export enum ArticleSwipeIntent {
  read = "read",
  dismiss = "dismiss",
}

export enum ArticleSwipePhase {
  pulling = "pulling",
  armed = "armed",
}

const SLOP = 8;
const COMMIT = 96;
const LIMIT = 160;

export function useArticleSwipe(config: { onRead: () => void; onDismiss: () => void }) {
  const [offset, setOffset] = useState(0);
  const start = useRef<number | null>(null);
  const swiped = useRef(false);

  const intent = offset > SLOP ? ArticleSwipeIntent.read : offset < -SLOP ? ArticleSwipeIntent.dismiss : null;
  const phase = Math.abs(offset) >= COMMIT ? ArticleSwipePhase.armed : ArticleSwipePhase.pulling;

  function stop() {
    start.current = null;
    setOffset(0);
  }

  return {
    intent,
    phase,
    offset,
    handlers: {
      onPointerDown(event: React.PointerEvent<HTMLElement>) {
        if (!(event.isPrimary && event.pointerType === "touch")) return;
        start.current = event.clientX;
        swiped.current = false;
      },
      onPointerMove(event: React.PointerEvent<HTMLElement>) {
        if (start.current === null) return;
        const distance = Math.max(-LIMIT, Math.min(LIMIT, event.clientX - start.current));

        if (!swiped.current && Math.abs(distance) > SLOP) {
          swiped.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
        }

        setOffset(distance);
      },
      onPointerUp() {
        if (start.current === null) return;
        if (phase === ArticleSwipePhase.armed) {
          intent === ArticleSwipeIntent.read ? config.onRead() : config.onDismiss();
        }
        stop();
      },
      onPointerCancel: stop,
    },
  };
}
