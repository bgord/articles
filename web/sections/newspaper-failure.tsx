import * as bg from "@bgord/ui";
import { NewspaperFailureReasonOptions } from "../../modules/newspapers/value-objects/newspaper-failure-reason-options";
import * as ui from "../components";

export const NewspaperFailureLabels = {
  [NewspaperFailureReasonOptions.missing_delivery_email]: "newspaper.failure.missing_delivery_email",
  [NewspaperFailureReasonOptions.no_readable_articles]: "newspaper.failure.no_readable_articles",
  [NewspaperFailureReasonOptions.outside_reservation_window]: "newspaper.failure.outside_reservation_window",
  [NewspaperFailureReasonOptions.unspecified]: "newspaper.failure.unspecified",
} as const;

export function NewspaperFailure(props: { reason: NewspaperFailureReasonOptions }) {
  const t = bg.useTranslations();

  return (
    <ui.AlarmCard data-mt="3" role="note">
      {t(NewspaperFailureLabels[props.reason])}
    </ui.AlarmCard>
  );
}
