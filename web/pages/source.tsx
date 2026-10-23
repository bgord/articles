import * as ui from "../components";
import { SourceHeader } from "../sections/source-header";
import { SourceScore } from "../sections/source-score";

export function Source() {
  return (
    <ui.Main>
      <SourceHeader />

      <SourceScore />
    </ui.Main>
  );
}
