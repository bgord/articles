import { useRouter } from "@tanstack/react-router";
import * as ui from "../components";
import { sourceRoute } from "../router";
import { SourceAlarm } from "../sections/source-alarm";
import { SourceArticles } from "../sections/source-articles";
import { SourceArticlesEmpty } from "../sections/source-articles-empty";
import { SourceHeader } from "../sections/source-header";
import { SourceScore } from "../sections/source-score";
import { SourceTiles } from "../sections/source-tiles";

export function Source() {
  const router = useRouter();

  return (
    <ui.PullToRefresh
      onRefresh={() => router.invalidate({ filter: (match) => match.routeId === sourceRoute.id, sync: true })}
    >
      <ui.Main>
        <SourceHeader />

        <SourceScore />

        <SourceAlarm />

        <SourceTiles />

        <SourceArticles />

        <SourceArticlesEmpty />
      </ui.Main>
    </ui.PullToRefresh>
  );
}
