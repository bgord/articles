import type * as bg from "@bgord/ui";
import { ArticleSwipeIntent, ArticleSwipePhase, useArticleSwipe } from "../hooks/use-article-swipe";
import { Check, X } from "../icons";

const intents = {
  [ArticleSwipeIntent.read]: {
    [ArticleSwipePhase.pulling]: {
      "data-bg": "neutral-900",
      "data-color": "neutral-500",
      "data-main": "start",
    },
    [ArticleSwipePhase.armed]: {
      "data-bg": "positive-900",
      "data-color": "positive-400",
      "data-main": "start",
    },
  },
  [ArticleSwipeIntent.dismiss]: {
    [ArticleSwipePhase.pulling]: {
      "data-bg": "neutral-900",
      "data-color": "neutral-500",
      "data-main": "end",
    },
    [ArticleSwipePhase.armed]: { "data-bg": "danger-900", "data-color": "danger-400", "data-main": "end" },
  },
} as const;

export function ArticleSwipe(props: {
  read: bg.UseMutationReturnType;
  dismiss: bg.UseMutationReturnType;
  children: React.ReactNode;
}) {
  const pending = props.read.isLoading || props.dismiss.isLoading;
  const swipe = useArticleSwipe({
    onRead: () => props.read.mutate(),
    onDismiss: () => props.dismiss.mutate(),
  });

  return (
    <div
      data-grow="1"
      data-minw="0"
      data-position="relative"
      data-stack="x"
      style={{ touchAction: "pan-y" }}
      {...(pending ? {} : swipe.handlers)}
    >
      {swipe.intent && (
        <div
          aria-hidden="true"
          data-cross="center"
          data-position="absolute"
          data-px="3"
          data-stack="x"
          style={{ inset: "calc(-1 * var(--spacing-4)) 0" }}
          {...intents[swipe.intent][swipe.phase]}
        >
          {swipe.intent === ArticleSwipeIntent.read ? <Check data-size="sm" /> : <X data-size="sm" />}
        </div>
      )}

      <div
        data-article-swipe-surface={swipe.kind}
        data-grow="1"
        data-minw="0"
        data-position="relative"
        data-stack="x"
        style={{
          translate: `${swipe.translate} 0`,
          ...(swipe.intent && {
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
