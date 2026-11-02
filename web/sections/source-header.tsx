import * as bg from "@bgord/ui";
import { Rss } from "lucide-react";
import * as ui from "../components";
import { sourceRoute } from "../router";
import { SourceRefresh } from "./source-refresh";
import { SourceRemoveMenuItem } from "./source-remove";
import { SourceUrl } from "./source-url";

export function SourceHeader() {
  const navigate = sourceRoute.useNavigate();
  const { source } = sourceRoute.useLoaderData();

  return (
    <div data-cross="center" data-stack="x" {...ui.Gap.inline}>
      <ui.ButtonBack to="/sources" />

      <div data-grow="1" data-minw="0" data-stack="y" {...ui.Gap.inline}>
        <h1 data-transform="truncate">
          {source.data.title ?? (
            <ui.ExternalLink
              data-color="neutral-0"
              data-hover-color="neutral-0"
              href={source.data.url.full}
              title={source.data.url.full}
            >
              <SourceUrl {...source.data.url} />
            </ui.ExternalLink>
          )}
        </h1>

        {source.data.title && (
          <ui.ExternalLink
            data-color="neutral-600"
            data-cross="center"
            data-fs="xs"
            data-hover-color="neutral-200"
            data-minw="0"
            data-stack="x"
            href={source.data.url.full}
            title={source.data.url.full}
            {...ui.Gap.inline}
          >
            <Rss data-shrink="0" data-size="xs" />
            <span data-transform="truncate">{source.data.url.full}</span>
          </ui.ExternalLink>
        )}
      </div>

      <bg.Menu data-self="baseline" name="source-menu">
        <ui.MenuTrigger />

        <bg.MenuContent>
          <SourceRefresh />

          <bg.MenuSeparator />

          <SourceRemoveMenuItem {...source.data} onRemoved={() => navigate({ to: "/sources" })} />
        </bg.MenuContent>
      </bg.Menu>
    </div>
  );
}
