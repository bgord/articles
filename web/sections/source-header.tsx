import * as ui from "../components";
import { sourceRoute } from "../router";
import { SourceRemove } from "./source-remove";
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
            data-fs="xs"
            data-hover-color="neutral-200"
            data-minw="0"
            data-transform="truncate"
            href={source.data.url.full}
            title={source.data.url.full}
          >
            {source.data.url.full}
          </ui.ExternalLink>
        )}
      </div>

      <SourceRemove {...source.data} onRemoved={() => navigate({ to: "/sources" })} />
    </div>
  );
}
