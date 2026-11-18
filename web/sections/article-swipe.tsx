import * as bg from "@bgord/ui";
import { Check, X } from "../icons";

const intents = {
  [bg.SwipeActionDirection.right]: {
    pulling: { "data-bg": "neutral-900", "data-color": "neutral-500", "data-main": "start" },
    armed: { "data-bg": "positive-900", "data-color": "positive-400", "data-main": "start" },
  },
  [bg.SwipeActionDirection.left]: {
    pulling: { "data-bg": "neutral-900", "data-color": "neutral-500", "data-main": "end" },
    armed: { "data-bg": "danger-900", "data-color": "danger-400", "data-main": "end" },
  },
} as const;

export function ArticleSwipe(props: {
  read: bg.UseMutationReturnType;
  dismiss: bg.UseMutationReturnType;
  children: React.ReactNode;
}) {
  const pending = props.read.isLoading || props.dismiss.isLoading;
  const swipe = bg.useSwipeAction({
    enabled: !pending,
    onSwipe: (direction) =>
      (direction === bg.SwipeActionDirection.right ? props.read : props.dismiss).mutate(),
  });

  return (
    <div
      data-grow="1"
      data-minw="0"
      data-position="relative"
      data-stack="x"
      style={{ touchAction: "pan-y" }}
      {...swipe.handlers}
    >
      {swipe.direction && (
        <div
          aria-hidden="true"
          data-cross="center"
          data-position="absolute"
          data-px="3"
          data-stack="x"
          style={{ inset: "calc(-1 * var(--spacing-4)) 0" }}
          {...intents[swipe.direction][
            swipe.state.kind === bg.SwipeActionStateKind.pulling ? "pulling" : "armed"
          ]}
        >
          {swipe.direction === bg.SwipeActionDirection.right ? (
            <Check data-size="sm" />
          ) : (
            <X data-size="sm" />
          )}
        </div>
      )}

      <div
        data-article-swipe-surface={swipe.state.kind}
        data-grow="1"
        data-minw="0"
        data-position="relative"
        data-stack="x"
        style={{
          translate: `${swipe.translate} 0`,
          ...(swipe.direction && {
            backgroundColor: "var(--color-canvas)",
            boxShadow: "0 0 0 var(--spacing-4) var(--color-canvas)",
          }),
        }}
      >
        {props.children}
      </div>
    </div>
  );
}
