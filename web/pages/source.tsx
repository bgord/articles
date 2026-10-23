import * as ui from "../components";
import { SourceAlarm } from "../sections/source-alarm";
import { SourceArticlesEmpty } from "../sections/source-articles-empty";
import { SourceHeader } from "../sections/source-header";
import { SourceScore } from "../sections/source-score";
import { SourceTiles } from "../sections/source-tiles";

export function Source() {
  return (
    <ui.Main>
      <SourceHeader />

      <SourceScore />

      <SourceAlarm />

      <SourceTiles />

      <SourceArticlesEmpty />
    </ui.Main>
  );
}
