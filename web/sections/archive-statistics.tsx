import * as bg from "@bgord/ui";
import { ChartNoAxesColumn, Check, ExternalLink, Eye, Inbox, Mail, Plus, Star, X } from "lucide-react";
import * as ui from "../components";
import { archiveRoute } from "../router";

export function ArchiveStatistics() {
  const t = bg.useTranslations();
  const { statistics } = archiveRoute.useLoaderData();

  const archiveStatistics = bg.useToggle({ name: "archive-statistics" });

  if (statistics === null) return null;

  const rows = [
    {
      icon: Plus,
      label: t("archive.statistics.added"),
      value: statistics.added,
      color: "brand-400" as const,
      context:
        statistics.addedPerDay === null
          ? null
          : t("archive.statistics.added_per_day", { count: statistics.addedPerDay }),
    },
    {
      icon: Mail,
      label: t("archive.statistics.delivered"),
      value: statistics.delivered,
      color: "neutral-400" as const,
    },
    {
      icon: Inbox,
      label: t("archive.statistics.unread"),
      value: statistics.unread,
      color: "warning-300" as const,
    },
    {
      icon: ExternalLink,
      label: t("archive.statistics.opened"),
      value: statistics.opened,
      color: "neutral-400" as const,
    },
    {
      icon: Check,
      label: t("archive.statistics.read"),
      value: statistics.read,
      color: "positive-400" as const,
    },
    {
      icon: X,
      label: t("archive.statistics.dismissed"),
      value: statistics.dismissed,
      color: "danger-400" as const,
    },
    {
      icon: Star,
      label: t("archive.statistics.favorites"),
      value: statistics.favorites,
      color: "brand-400" as const,
    },
  ];

  const max = Math.max(1, ...rows.map((row) => row.value));

  return (
    <>
      <ui.IconButton
        aria-label={t("archive.statistics.title")}
        data-ml="auto"
        onClick={archiveStatistics.enable}
        title={t("archive.statistics.title")}
        {...archiveStatistics.props.controller}
      >
        <ChartNoAxesColumn {...bg.Rhythm(14).times(1).style.square} />
      </ui.IconButton>

      <ui.Dialog {...archiveStatistics}>
        <ui.DialogHeader>{t("archive.statistics.title")}</ui.DialogHeader>

        <dl data-stack="y" {...ui.Gap.inline}>
          <div data-cross="baseline" data-main="between" data-py="2" data-stack="x" {...ui.Gap.cluster}>
            <dt data-color="neutral-300" data-cross="center" data-fs="sm" data-stack="x" {...ui.Gap.cluster}>
              <Eye data-color="neutral-400" {...bg.Rhythm(14).times(1).style.square} />
              {t("archive.statistics.visits")}
            </dt>

            <dd data-cross="baseline" data-stack="x" {...ui.Gap.cluster}>
              {statistics.visits.perDay !== null && (
                <small data-color="neutral-500" data-fs="xs">
                  {t("archive.statistics.visits_per_day", { count: statistics.visits.perDay })}
                </small>
              )}

              <span data-color="neutral-100" data-fw="semibold" data-transform="font-variant-numeric">
                {statistics.visits.today}
              </span>
            </dd>
          </div>
        </dl>

        <dl data-stack="y" {...ui.Gap.inline}>
          {rows.map((row) => (
            <div data-py="2" data-stack="y" key={row.label} {...ui.Gap.cluster}>
              <div data-cross="baseline" data-main="between" data-stack="x" {...ui.Gap.cluster}>
                <dt
                  data-color="neutral-300"
                  data-cross="center"
                  data-fs="sm"
                  data-stack="x"
                  {...ui.Gap.cluster}
                >
                  <row.icon data-color={row.color} {...bg.Rhythm(14).times(1).style.square} />
                  {row.label}
                </dt>

                <dd data-cross="baseline" data-stack="x" {...ui.Gap.cluster}>
                  {row.context && (
                    <small data-color="neutral-500" data-fs="xs">
                      {row.context}
                    </small>
                  )}

                  <span data-color="neutral-100" data-fw="semibold" data-transform="font-variant-numeric">
                    {row.value}
                  </span>
                </dd>
              </div>

              <div
                aria-hidden
                data-bg="neutral-800"
                data-br="pill"
                data-overflow="hidden"
                style={{ height: 4 }}
              >
                <div
                  data-bg={row.color}
                  data-br="pill"
                  data-height="100%"
                  style={{ width: `${(row.value / max) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </dl>

        <div data-main="end" data-stack="x">
          <button
            className="c-button"
            data-variant="secondary"
            onClick={archiveStatistics.disable}
            type="button"
          >
            {t("app.close")}
          </button>
        </div>
      </ui.Dialog>
    </>
  );
}
