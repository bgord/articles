import * as bg from "@bgord/ui";
import * as ui from "../components";
import { ArticleSwipeIntent, useArticleSwipe } from "../hooks/use-article-swipe";
import { Check, X } from "../icons";

const intents = {
  [ArticleSwipeIntent.read]: {
    "data-bg": "positive-900",
    "data-color": "positive-400",
    "data-main": "start",
  },
  [ArticleSwipeIntent.dismiss]: { "data-bg": "danger-900", "data-color": "danger-400", "data-main": "end" },
} as const;

export function ArticleSwipe(props: {
  read: bg.UseMutationReturnType;
  dismiss: bg.UseMutationReturnType;
  children: React.ReactNode;
}) {
  const t = bg.useTranslations();
  const swipe = useArticleSwipe({
    onRead: () => props.read.mutate(),
    onDismiss: () => props.dismiss.mutate(),
  });

  return (
    <div
      data-article-swipe
      data-grow="1"
      data-minw="0"
      data-position="relative"
      data-stack="x"
      {...swipe.handlers}
    >
      {swipe.intent && (
        <div
          aria-hidden="true"
          data-article-swipe-underlay
          data-cross="center"
          data-fs="sm"
          data-px="3"
          data-stack="x"
          {...intents[swipe.intent]}
          {...ui.Gap.cluster}
        >
          {swipe.intent === ArticleSwipeIntent.read ? (
            <>
              <Check data-size="sm" />
              {t("article.read.cta")}
            </>
          ) : (
            <>
              {t("article.dismiss.cta")}
              <X data-size="sm" />
            </>
          )}
        </div>
      )}

      <div
        data-article-swipe-surface={swipe.intent ? "dragging" : "idle"}
        data-grow="1"
        data-minw="0"
        data-stack="x"
        style={{ translate: `${swipe.offset}px 0` }}
      >
        {props.children}
      </div>
    </div>
  );
}
