import * as bg from "@bgord/ui";
import type { SourceAlarm as SourceAlarmType } from "../../modules/sources/services/source-alarms";
import { SourceAlarmKindEnum } from "../../modules/sources/value-objects/source-alarm-kind";
import * as ui from "../components";
import { sourceRoute } from "../router";

export function SourceAlarm() {
  const { source } = sourceRoute.useLoaderData();

  return (
    <>
      {source.data.alarms.map((alarm) => (
        <ui.AlarmCard key={alarm.kind} role="alert">
          <SourceAlarmMessage {...alarm} />
        </ui.AlarmCard>
      ))}
    </>
  );
}

function SourceAlarmMessage(props: SourceAlarmType) {
  const t = bg.useTranslations();
  const format = bg.useDateFormat();

  switch (props.kind) {
    case SourceAlarmKindEnum.failing:
      return (
        <div data-stack="y" {...ui.Gap.inline}>
          <span suppressHydrationWarning>
            {t("source.alarm.failing", { date: format.instantFull(props.since) })}
          </span>

          <span data-color="neutral-400" data-fs="xs">
            {props.error}
          </span>
        </div>
      );
    case SourceAlarmKindEnum.unkept:
      return t("source.alarm.unkept");
    case SourceAlarmKindEnum.clickbait_heavy:
      return t("source.alarm.clickbait_heavy");
  }
}
