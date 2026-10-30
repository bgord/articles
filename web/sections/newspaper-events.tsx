import * as bg from "@bgord/ui";
import { Link, useRouter } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import type { NewspaperFailedEventType } from "../../modules/newspapers/events/NEWSPAPER_FAILED_EVENT";
import type { NewspaperFailureReasonType } from "../../modules/newspapers/value-objects/newspaper-failure-reason";
import * as ui from "../components";
import { inboxRoute, newspapersRoute } from "../router";
import { NewspaperFailureLabels } from "./newspaper-failure";

export function NewspaperEvents() {
  const t = bg.useTranslations();
  const router = useRouter();
  const [failure, setFailure] = useState<NewspaperFailureReasonType | null>(null);

  // biome-ignore lint: lint/correctness/useExhaustiveDependencies
  useEffect(() => {
    const source = new EventSource("/api/sse");

    const refresh = async () =>
      router.invalidate({
        filter: (match) => match.routeId === inboxRoute.id || match.routeId === newspapersRoute.id,
      });

    source.addEventListener("NEWSPAPER_SENT_EVENT", refresh);
    source.addEventListener("NEWSPAPER_FAILED_EVENT", async (message: MessageEvent<string>) => {
      const event: NewspaperFailedEventType = JSON.parse(message.data);

      setFailure(event.payload.reason);
      await refresh();
    });

    /* v8 ignore next */
    return () => source.close();
  }, []);

  if (failure === null) return null;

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
          aria-label={t("newspaper.toast.failed")}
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
              {t("newspaper.toast.failed")}
            </span>

            <span data-color="danger-400" data-fs="sm" data-fw="medium">
              {t(NewspaperFailureLabels[failure])}
            </span>
          </output>

          <Link
            className="c-button"
            data-shrink="0"
            data-variant="ghost"
            onClick={() => setFailure(null)}
            to="/newspapers"
          >
            {t("newspaper.toast.cta")}
          </Link>

          <ui.IconButton aria-label={t("app.close")} onClick={() => setFailure(null)} title={t("app.close")}>
            <X data-size="sm" />
          </ui.IconButton>
        </section>
      </div>
    </div>
  );
}
