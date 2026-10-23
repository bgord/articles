import * as bg from "@bgord/ui";
import { Trash2 } from "lucide-react";
import type { SourceListItem } from "../../modules/sources/queries/list-sources";
import * as ui from "../components";
import { SourceFormat } from "../services/source-format";

export function SourceRemove(props: { source: SourceListItem }) {
  const t = bg.useTranslations();

  const label = t("source.remove.title", { host: SourceFormat.host(props.source.url) });

  return (
    <ui.IconButton aria-label={label} data-shrink="0" title={label} tone="danger">
      <Trash2 {...bg.Rhythm(14).times(1).style.square} />
    </ui.IconButton>
  );
}
