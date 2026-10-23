import * as ui from "../components";
import { sourceRoute } from "../router";

export function SourceHeader() {
  const { source } = sourceRoute.useLoaderData();
  const { url } = source.data;

  return (
    <div data-cross="center" data-stack="x" {...ui.Gap.inline}>
      <ui.ButtonBack to="/sources" />

      <div data-grow="1" data-minw="0" data-stack="y" {...ui.Gap.inline}>
        <h1 data-transform="truncate" title={url.full}>
          {url.host}
        </h1>

        <span data-color="neutral-600" data-fs="xs" data-transform="truncate">
          {url.path}
        </span>
      </div>
    </div>
  );
}
