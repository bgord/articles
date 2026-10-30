import * as bg from "@bgord/ui";
import * as ui from "../components";
import { newspapersRoute } from "../router";
import { NewspaperList } from "../sections/newspaper-list";
import { NewspapersEmpty } from "../sections/newspapers-empty";

export function Newspapers() {
  const t = bg.useTranslations();
  const { newspapers } = newspapersRoute.useLoaderData();

  return (
    <ui.Main>
      <h1 data-cross="center" data-stack="x">
        {t("newspaper.list.header")}

        {newspapers.count > 0 && <ui.HeadingCount count={newspapers.count} />}
      </h1>

      <NewspapersEmpty />

      <NewspaperList />
    </ui.Main>
  );
}
