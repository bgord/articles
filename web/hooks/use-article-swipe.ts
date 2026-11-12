import { useRef, useState } from "react";

export enum ArticleSwipeIntent {
  read = "read",
  dismiss = "dismiss",
}

const SLOP = 8;
const COMMIT = 96;
const LIMIT = 160;

export function useArticleSwipe(config: { onRead: () => void; onDismiss: () => void }) {
  const [offset, setOffset] = useState(0);
  const start = useRef<number | null>(null);
  const swiped = useRef(false);

  const intent = offset > SLOP ? ArticleSwipeIntent.read : offset < -SLOP ? ArticleSwipeIntent.dismiss : null;

  function stop() {
    start.current = null;
    setOffset(0);
  }

  return {
    intent,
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
        if (offset >= COMMIT) config.onRead();
        if (offset <= -COMMIT) config.onDismiss();
        stop();
      },
      onPointerCancel: stop,
      onClickCapture(event: React.MouseEvent<HTMLElement>) {
        if (!swiped.current) return;
        swiped.current = false;
        event.preventDefault();
        event.stopPropagation();
      },
    },
  };
}
