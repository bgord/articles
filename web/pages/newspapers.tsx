import * as bg from "@bgord/ui";
import * as ui from "../components";
import { NewspaperList } from "../sections/newspaper-list";
import { NewspapersEmpty } from "../sections/newspapers-empty";

export function Newspapers() {
  const t = bg.useTranslations();

  return (
    <ui.Main>
      <h1>{t("newspaper.list.header")}</h1>

      <NewspapersEmpty />

      <NewspaperList />
    </ui.Main>
  );
}
