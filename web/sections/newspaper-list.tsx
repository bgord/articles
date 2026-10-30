import * as ui from "../components";
import { newspapersRoute } from "../router";
import { NewspaperCard } from "./newspaper-card";

export function NewspaperList() {
  const { newspapers } = newspapersRoute.useLoaderData();

  if (newspapers.data.entries.length === 0) return null;

  return (
    <ul data-stack="y" {...ui.Gap.related}>
      {newspapers.data.entries.map((newspaper) => (
        <NewspaperCard key={newspaper.id} {...newspaper} />
      ))}
    </ul>
  );
}
