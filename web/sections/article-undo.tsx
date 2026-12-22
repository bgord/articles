import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { useContext, useEffect } from "react";
import * as ui from "../components";
import { ArticleCursorContext } from "../hooks/use-article-cursor";
import { type ArticleUndoEntry, ArticleUndoKind, useArticleUndo } from "../hooks/use-article-undo";
import { Undo2, X } from "../icons";
import { inboxRoute } from "../router";
import * as ShortcutDefinitions from "../services/shortcuts";

const ArticleUndoTimeoutMs = 5000;

const labels = {
  [ArticleUndoKind.read]: "article.undo.read",
  [ArticleUndoKind.dismissed]: "article.undo.dismissed",
} as const;

export function ArticleUndo(props: ArticleUndoEntry) {
  const t = bg.useTranslations();
  const router = useRouter();
  const undo = useArticleUndo();
  const cursor = useContext(ArticleCursorContext);
  const paused = bg.useToggle({ name: "article-undo-paused" });
  const swipe = bg.useSwipeDismiss({ onDismiss: undo.clear });

  const mutation = bg.useMutation({
    perform: () =>
      fetch(`/api/articles/${props.id}/restore`, {
        method: "PATCH",
        credentials: "include",
        headers: bg.WeakETag.fromRevision(props.revision),
      }),
    onSuccess: async () => {
      if (cursor?.active) cursor.select(props.id);
      await router.invalidate({ filter: (match) => match.routeId === inboxRoute.id, sync: true });
      undo.clear();
    },
    onError: () => router.invalidate({ filter: (match) => match.routeId === inboxRoute.id, sync: true }),
  });

  bg.useShortcuts({ [ShortcutDefinitions.UndoArticle.trigger]: () => mutation.mutate() });

  useEffect(() => {
    if (paused.on) return;

    const timeout = setTimeout(undo.clear, ArticleUndoTimeoutMs);

    return () => clearTimeout(timeout);
  }, [paused.on, undo.clear]);

  return (
    <div
      data-bottom="0"
      data-fade="canvas"
      data-left="0"
      data-position="fixed"
      data-right="0"
      data-safe-area="bottom"
      data-z="3"
      {...ui.Spacing.gutter}
    >
      <div data-mx="auto" {...bg.Rhythm(560).times(1).style.maxWidth}>
        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
        <section
          aria-label={t("article.undo.cta")}
          data-bc="alpha-soft"
          data-bg="neutral-900"
          data-br="lg"
          data-bs="solid"
          data-bw="hairline"
          data-mb="8"
          data-md-pr="2"
          data-overflow="hidden"
          data-position="relative"
          data-shadow="lg"
          data-stack="y"
          onBlur={paused.disable}
          onFocus={paused.enable}
          onPointerEnter={paused.enable}
          onPointerLeave={paused.disable}
          {...ui.Spacing.surfaceCompact}
          {...ui.Gap.inline}
          {...swipe}
        >
          <div data-cross="center" data-md-cross="start" data-md-gap="1" data-stack="x" {...ui.Gap.cluster}>
            <output aria-live="polite" data-grow="1" data-minw="0" data-stack="y">
              <span data-color="neutral-500" data-fs="xs">
                {t(labels[props.kind])}
              </span>

              <span
                data-color="neutral-100"
                data-fs="sm"
                data-fw="medium"
                data-transform="line-clamp"
                style={{ overflowWrap: "anywhere" }}
                title={props.title ?? props.url.full}
              >
                {props.title ?? props.url.full}
              </span>
            </output>

            <div
              data-cross="center"
              data-md-dir="column-reverse"
              data-shrink="0"
              data-stack="x"
              {...ui.Gap.cluster}
            >
              <button
                aria-busy={mutation.isLoading}
                className="c-button"
                data-md-disp="none"
                data-variant="ghost"
                disabled={mutation.isLoading}
                onClick={() => mutation.mutate()}
                type="button"
                {...ui.Gap.cluster}
              >
                {t("article.undo.cta")}
                <kbd>{ShortcutDefinitions.UndoArticle.keys}</kbd>
              </button>

              <ui.IconButton
                aria-busy={mutation.isLoading}
                aria-label={t("article.undo.cta")}
                data-disp="none"
                data-md-disp="flex"
                data-md-size="lg"
                disabled={mutation.isLoading}
                onClick={() => mutation.mutate()}
                title={t("article.undo.cta")}
              >
                <Undo2 data-size="sm" />
              </ui.IconButton>

              <ui.IconButton
                aria-label={t("app.close")}
                data-md-size="lg"
                onClick={undo.clear}
                title={t("app.close")}
              >
                <X data-size="sm" />
              </ui.IconButton>
            </div>
          </div>

          {mutation.isError && (
            <output aria-live="assertive" data-fs="xs" data-tone="danger">
              {t("article.restore.error")}
            </output>
          )}

          {paused.off && (
            <div
              aria-hidden
              data-bg="brand-400"
              data-bottom="0"
              data-countdown
              data-left="0"
              data-position="absolute"
              style={{ animationDuration: `${ArticleUndoTimeoutMs}ms` }}
            />
          )}
        </section>
      </div>
    </div>
  );
}
