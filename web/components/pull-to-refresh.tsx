import { PullToRefreshStateKind, usePullToRefresh } from "../hooks/use-pull-to-refresh";
import { RefreshCw } from "../icons";

export function PullToRefresh(props: { onRefresh: () => Promise<unknown>; children: React.ReactNode }) {
  const pull = usePullToRefresh(props.onRefresh);

  const distance = "distance" in pull.state ? pull.state.distance : 0;

  return (
    <div {...pull.handlers}>
      <div
        aria-hidden="true"
        data-color={pull.state.kind === PullToRefreshStateKind.armed ? "brand-400" : "neutral-500"}
        data-cross="end"
        data-main="center"
        data-overflow="hidden"
        data-stack="x"
        style={{ height: pull.state.kind === PullToRefreshStateKind.refreshing ? 64 : distance }}
      >
        <RefreshCw data-size="sm" style={{ rotate: `${distance * 4}deg` }} />
      </div>

      {props.children}
    </div>
  );
}
