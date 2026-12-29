import * as bg from "@bgord/ui";
import { useRouter } from "@tanstack/react-router";
import { NewspaperArticleCountMax } from "../../modules/newspapers/value-objects/newspaper-article-count";
import * as ui from "../components";
import { useNewspaper } from "../hooks/use-newspaper";
import { Send, X } from "../icons";
import { inboxRoute } from "../router";
import * as ShortcutDefinitions from "../services/shortcuts";
import { NewspaperDownload } from "./newspaper-download";

const slots = Array.from({ length: NewspaperArticleCountMax }, (_, slot) => slot);

export function NewspaperFooter() {
  const t = bg.useTranslations();
  const router = useRouter();
  const { articles } = inboxRoute.useLoaderData();
  const newspaper = useNewspaper();

  const mutation = bg.useMutation({
    perform: () =>
      fetch("/api/newspapers/send", {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ articleIds: newspaper.articleIds }),
      }),
    onSuccess: async () => {
      await router.invalidate({ filter: (match) => match.routeId === inboxRoute.id, sync: true });
      newspaper.schedule();
    },
  });

  bg.useShortcuts(
    {
      [ShortcutDefinitions.CloseNewspaper.trigger]: bg.exec([mutation.reset, newspaper.close]),
    },
    { enabled: newspaper.active },
  );

  if (!(newspaper.active || newspaper.scheduled)) return null;

  return (
    <div
      data-bct="alpha-medium"
      data-bottom="0"
      data-bst="solid"
      data-bwt="hairline"
      data-left="0"
      data-position="fixed"
      data-right="0"
      data-safe-area="bottom"
      data-z="3"
      style={{
        backdropFilter: "blur(12px)",
        backgroundColor: "color-mix(in oklab, var(--color-neutral-950) 88%, transparent)",
      }}
    >
      <div
        data-maxw="md"
        data-mx="auto"
        data-py="5"
        data-stack="y"
        {...ui.Spacing.gutter}
        {...ui.Gap.cluster}
      >
        {newspaper.scheduled && (
          <div data-cross="center" data-stack="x" {...ui.Gap.cluster}>
            <output aria-live="polite" data-fs="sm" data-grow="1" data-tone="positive">
              {t("inbox.newspaper.scheduled")}
            </output>

            <ui.IconButton aria-label={t("app.close")} onClick={newspaper.close} title={t("app.close")}>
              <X data-size="sm" />
            </ui.IconButton>
          </div>
        )}

        {newspaper.active && (
          <div data-cross="center" data-stack="x" {...ui.Gap.cluster}>
            <div data-cross="start" data-md-pl="2" data-mr="auto" data-stack="y" {...ui.Gap.cluster}>
              <div data-cross="baseline" data-stack="x" {...ui.Gap.block}>
                <span
                  data-color="neutral-200"
                  data-fs="sm"
                  data-fw="medium"
                  data-transform="font-variant-numeric"
                >
                  {t("inbox.newspaper.count", {
                    count: newspaper.articleIds.length,
                    max: NewspaperArticleCountMax,
                  })}
                </span>

                {newspaper.readingTime.minutes > 0 && (
                  <span data-color="neutral-500" data-fs="xs" data-transform="font-variant-numeric">
                    {t(
                      newspaper.readingTime.unknown > 0
                        ? "article.reading_time.at_least"
                        : "article.reading_time",
                      { minutes: newspaper.readingTime.minutes },
                    )}
                  </span>
                )}
              </div>

              <div aria-hidden="true" data-stack="x" {...ui.Gap.inline}>
                {slots.map((slot) => (
                  <div
                    data-bg={slot < newspaper.articleIds.length ? "brand-400" : "neutral-800"}
                    data-br="pill"
                    key={slot}
                    style={{ width: 16, height: 4 }}
                  />
                ))}
              </div>
            </div>

            <button
              aria-label={t("app.cancel")}
              className="c-button"
              data-variant="ghost"
              onClick={bg.exec([mutation.reset, newspaper.close])}
              type="button"
            >
              <X data-disp="none" data-md-disp="block" data-size="sm" />
              <span data-md-disp="none">{t("app.cancel")}</span>
            </button>

            <NewspaperDownload />

            {articles.actions.newspaperSend.available && (
              <button
                aria-busy={mutation.isLoading}
                className="c-button"
                data-variant="primary"
                disabled={newspaper.articleIds.length === 0 || mutation.isLoading}
                onClick={() => mutation.mutate()}
                type="button"
              >
                <Send data-size="sm" />
                {t("inbox.newspaper.send.cta")}
              </button>
            )}
          </div>
        )}

        {newspaper.active && mutation.isError && (
          <output aria-live="assertive" data-fs="xs" data-tone="danger">
            {t("inbox.newspaper.send.error")}
          </output>
        )}
      </div>
    </div>
  );
}
