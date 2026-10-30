import * as bg from "@bgord/ui";
import { Newspapers } from "../api";
import * as ui from "../components";
import { newspapersRoute } from "../router";
import { NewspaperCard } from "./newspaper-card";

export function NewspaperList() {
  const { newspapers } = newspapersRoute.useLoaderData();

  const list = bg.useLoadMore({
    key: null,
    first: newspapers.data,
    load: (cursor) => Newspapers.page(cursor),
  });

  if (list.entries.length === 0) return null;

  return (
    <div data-stack="y" {...ui.Gap.block}>
      <ul data-stack="y" {...ui.Gap.related}>
        {list.entries.map((newspaper) => (
          <NewspaperCard key={newspaper.id} {...newspaper} />
        ))}
      </ul>

      <ui.LoadMore list={list} />
    </div>
  );
}
