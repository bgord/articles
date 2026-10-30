import * as bg from "@bgord/ui";
import { NewspaperStatusEnum } from "../../modules/newspapers/value-objects/newspaper-status";

const badge = {
  [NewspaperStatusEnum.scheduled]: {
    "data-bc": "neutral-700",
    "data-bs": "dashed",
    "data-color": "neutral-400",
  },
  [NewspaperStatusEnum.sent]: { "data-bc": "positive-400", "data-color": "positive-400" },
  [NewspaperStatusEnum.failed]: { "data-bc": "danger-400", "data-color": "danger-400" },
} as const;

export function NewspaperStatusBadge(props: { status: NewspaperStatusEnum }) {
  const t = bg.useTranslations();

  return (
    <span className="c-badge" data-shrink="0" {...badge[props.status]}>
      {t(`newspaper.status.${props.status}`)}
    </span>
  );
}
