import * as bg from "@bgord/ui";
import { Link } from "@tanstack/react-router";
import { AtSign, CircleAlert, FileX, Inbox, MailX, TimerOff } from "lucide-react";
import { NewspaperFailureReasonOptions } from "../../modules/newspapers/value-objects/newspaper-failure-reason-options";
import * as ui from "../components";

const profile = { to: "/profile", icon: AtSign, label: "newspaper.failure.action.profile" } as const;
const inbox = { to: "/", icon: Inbox, label: "newspaper.failure.action.inbox" } as const;

const failures = {
  [NewspaperFailureReasonOptions.missing_delivery_email]: {
    key: "missing_delivery_email",
    icon: MailX,
    action: profile,
  },
  [NewspaperFailureReasonOptions.no_readable_articles]: {
    key: "no_readable_articles",
    icon: FileX,
    action: inbox,
  },
  [NewspaperFailureReasonOptions.outside_reservation_window]: {
    key: "outside_reservation_window",
    icon: TimerOff,
    action: inbox,
  },
  [NewspaperFailureReasonOptions.unspecified]: { key: "unspecified", icon: CircleAlert, action: inbox },
} as const;

export function NewspaperFailure(props: { reason: NewspaperFailureReasonOptions }) {
  const t = bg.useTranslations();
  const failure = failures[props.reason];

  return (
    <div
      data-br="md"
      data-cross="start"
      data-md-cross="center"
      data-md-stack="x"
      data-mt="3"
      data-p="3"
      data-stack="y"
      role="note"
      style={{ backgroundColor: "color-mix(in oklab, var(--color-danger-400) 7%, transparent)" }}
      {...ui.Gap.related}
    >
      <div data-grow="1" data-stack="x" {...ui.Gap.cluster}>
        <failure.icon data-color="danger-400" data-mt="0-5" data-shrink="0" data-size="sm" />

        <div data-stack="y" {...ui.Gap.inline}>
          <strong data-color="neutral-100" data-fs="sm" data-fw="medium">
            {t(`newspaper.failure.${failure.key}.title`)}
          </strong>

          <p data-color="neutral-400" data-fs="xs">
            {t(`newspaper.failure.${failure.key}.description`)}
          </p>
        </div>
      </div>

      <Link className="c-button" data-shrink="0" data-variant="secondary" to={failure.action.to}>
        <failure.action.icon data-size="sm" />
        {t(failure.action.label)}
      </Link>
    </div>
  );
}
