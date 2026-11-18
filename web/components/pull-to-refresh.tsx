import * as bg from "@bgord/ui";
import { RefreshCw } from "../icons";

export function PullToRefresh(props: { onRefresh: () => Promise<unknown>; children: React.ReactNode }) {
  const pull = bg.usePullToRefresh({ onRefresh: props.onRefresh });

  return (
    <div {...pull.handlers}>
      <div
        aria-hidden="true"
        data-color={pull.state.kind === bg.PullToRefreshStateKind.armed ? "brand-400" : "neutral-500"}
        data-cross="end"
        data-main="center"
        data-overflow="hidden"
        data-stack="x"
        style={{ height: pull.state.distance }}
      >
        <RefreshCw data-size="sm" style={{ rotate: `${pull.state.distance * 4}deg` }} />
      </div>

      {props.children}
    </div>
  );
}
