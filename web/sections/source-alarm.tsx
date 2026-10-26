import * as bg from "@bgord/ui";
import { TriangleAlert } from "lucide-react";
import * as ui from "../components";
import { sourceRoute } from "../router";

export function SourceAlarm() {
  const t = bg.useTranslations();
  const format = bg.useDateFormat();
  const { source } = sourceRoute.useLoaderData();

  const { quality, failure } = source.data;

  return (
    <>
      {failure?.alarming && (
        <SourceAlarmCard>
          <div data-stack="y" {...ui.Gap.inline}>
            <span suppressHydrationWarning>
              {t("source.alarm.failing", { date: format.instantFull(failure.since) })}
            </span>

            <span data-color="neutral-400" data-fs="xs">
              {failure.error}
            </span>
          </div>
        </SourceAlarmCard>
      )}

      {quality.alarming && <SourceAlarmCard>{t("source.alarm.quality")}</SourceAlarmCard>}
    </>
  );
}

function SourceAlarmCard(props: { children: React.ReactNode }) {
  return (
    <div
      className="c-card"
      data-color="danger-400"
      data-cross="center"
      data-fs="sm"
      data-stack="x"
      data-variant="flat"
      role="alert"
      style={{
        backgroundColor: "color-mix(in oklab, var(--color-danger-400) 8%, transparent)",
        borderColor: "color-mix(in oklab, var(--color-danger-400) 40%, transparent)",
      }}
      {...ui.Spacing.surfaceCompact}
      {...ui.Gap.cluster}
    >
      <TriangleAlert data-shrink="0" data-size="sm" />

      {props.children}
    </div>
  );
}
