import { sourcesRoute } from "../router";
import { SourceRow } from "./source-row";

export function SourceList() {
  const { sources } = sourcesRoute.useLoaderData();

  if (sources.data.length === 0) return null;

  return (
    <ul data-stack="y">
      {sources.data.map((source, index) => (
        <SourceRow first={index === 0} key={source.id} source={source} />
      ))}
    </ul>
  );
}
