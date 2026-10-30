import * as bg from "@bgord/ui";
import { Link, useRouter } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import type { NewspaperFailedEventType } from "../../modules/newspapers/events/NEWSPAPER_FAILED_EVENT";
import type { NewspaperSentEventType } from "../../modules/newspapers/events/NEWSPAPER_SENT_EVENT";
import * as ui from "../components";
import { inboxRoute, newspapersRoute } from "../router";
import { NewspaperFailureLabels } from "./newspaper-failure";

export function NewspaperEvents() {
  const t = bg.useTranslations();
  const pluralize = bg.usePluralize();
  const router = useRouter();
  const [event, setEvent] = useState<NewspaperSentEventType | NewspaperFailedEventType | null>(null);

  // biome-ignore lint: lint/correctness/useExhaustiveDependencies
  useEffect(() => {
    const source = new EventSource("/api/sse");

    const refresh = async () =>
      router.invalidate({
        filter: (match) => match.routeId === inboxRoute.id || match.routeId === newspapersRoute.id,
      });

    for (const name of ["NEWSPAPER_SENT_EVENT", "NEWSPAPER_FAILED_EVENT"]) {
      source.addEventListener(name, async (message: MessageEvent<string>) => {
        setEvent(JSON.parse(message.data));
        await refresh();
      });
    }

    /* v8 ignore next */
    return () => source.close();
  }, []);

  if (event === null) return null;

  const toast =
    event.name === "NEWSPAPER_FAILED_EVENT"
      ? {
          label: t("newspaper.toast.failed"),
          color: "danger-400" as const,
          detail: t(NewspaperFailureLabels[event.payload.reason]),
        }
      : {
          label: t("newspaper.toast.sent"),
          color: "positive-400" as const,
          detail: t("newspaper.articles.count", {
            count: event.payload.articleIds.length,
            noun: pluralize({
              value: event.payload.articleIds.length,
              singular: t("newspaper.articles.noun.singular"),
              plural: t("newspaper.articles.noun.plural"),
              genitive: t("newspaper.articles.noun.genitive"),
            }),
          }),
        };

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
          aria-label={toast.label}
          data-bc="alpha-soft"
          data-bg="neutral-900"
          data-br="lg"
          data-bs="solid"
          data-bw="hairline"
          data-cross="center"
          data-mb="8"
          data-shadow="lg"
          data-stack="x"
          {...ui.Spacing.surfaceCompact}
          {...ui.Gap.cluster}
        >
          <output aria-live="polite" data-grow="1" data-minw="0" data-stack="y">
            <span data-color="neutral-500" data-fs="xs">
              {toast.label}
            </span>

            <span data-color={toast.color} data-fs="sm" data-fw="medium">
              {toast.detail}
            </span>
          </output>

          <Link
            className="c-button"
            data-shrink="0"
            data-variant="ghost"
            onClick={() => setEvent(null)}
            to="/newspapers"
          >
            {t("newspaper.toast.cta")}
          </Link>

          <ui.IconButton aria-label={t("app.close")} onClick={() => setEvent(null)} title={t("app.close")}>
            <X data-size="sm" />
          </ui.IconButton>
        </section>
      </div>
    </div>
  );
}
