import * as ui from "../components";
import { SourceHeader } from "../sections/source-header";
import { SourceScore } from "../sections/source-score";
import { SourceTiles } from "../sections/source-tiles";

export function Source() {
  return (
    <ui.Main>
      <SourceHeader />

      <SourceScore />

      <SourceTiles />
    </ui.Main>
  );
}
