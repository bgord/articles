import * as bg from "@bgord/ui";
import { TriangleAlert } from "lucide-react";
import * as ui from "../components";
import { sourceRoute } from "../router";

export function SourceAlarm() {
  const t = bg.useTranslations();
  const { source } = sourceRoute.useLoaderData();

  if (!source.data.alarms.quality) return null;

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

      {t("source.alarm.quality")}
    </div>
  );
}
