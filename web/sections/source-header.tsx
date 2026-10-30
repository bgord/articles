import * as ui from "../components";
import { sourceRoute } from "../router";
import { SourceRemove } from "./source-remove";

export function SourceHeader() {
  const navigate = sourceRoute.useNavigate();
  const { source } = sourceRoute.useLoaderData();

  return (
    <div data-cross="center" data-stack="x" {...ui.Gap.inline}>
      <ui.ButtonBack to="/sources" />

      <div data-grow="1" data-minw="0" data-stack="y" {...ui.Gap.inline}>
        <h1 data-transform="truncate" title={source.data.url.full}>
          {source.data.title ?? source.data.url.host}
        </h1>

        <span data-color="neutral-600" data-fs="xs" data-transform="truncate">
          {source.data.title ? `${source.data.url.host}${source.data.url.path}` : source.data.url.path}
        </span>
      </div>

      <SourceRemove {...source.data} onRemoved={() => navigate({ to: "/sources" })} />
    </div>
  );
}
