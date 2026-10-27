import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useContext, useEffect } from "react";
import * as ui from "../components";
import { ArticleCursorContext } from "../hooks/use-article-cursor";
import { type ArticleUndoEntry, ArticleUndoKind, useArticleUndo } from "../hooks/use-article-undo";
import { inboxRoute } from "../router";
import * as ShortcutDefinitions from "../services/shortcuts";

const ArticleUndoTimeoutMs = 6000;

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
        <section
          aria-label={t("article.undo.cta")}
          data-bc="alpha-soft"
          data-bg="neutral-900"
          data-br="lg"
          data-bs="solid"
          data-bw="hairline"
          data-mb="8"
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
          <div data-cross="center" data-md-gap="1" data-stack="x" {...ui.Gap.cluster}>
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

            <button
              aria-busy={mutation.isLoading}
              className="c-button"
              data-md-px="2"
              data-shrink="0"
              data-variant="ghost"
              disabled={mutation.isLoading}
              onClick={() => mutation.mutate()}
              type="button"
              {...ui.Gap.cluster}
            >
              {t("article.undo.cta")}
              <kbd data-md-disp="none">{ShortcutDefinitions.UndoArticle.keys}</kbd>
            </button>

            <ui.IconButton
              aria-label={t("app.close")}
              data-md-disp="none"
              onClick={undo.clear}
              title={t("app.close")}
            >
              <X data-size="sm" />
            </ui.IconButton>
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
