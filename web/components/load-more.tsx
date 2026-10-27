import * as bg from "@bgord/ui";
import { ChevronsDown } from "lucide-react";

type LoadMoreProps = { list: Pick<bg.UseLoadMoreReturnType<unknown, unknown>, "next" | "state" | "more"> };

export function LoadMore(props: LoadMoreProps) {
  const t = bg.useTranslations();

  const loading = props.list.state === bg.LoadMoreState.loading;

  return (
    <>
      {props.list.next !== null && (
        <button
          aria-busy={loading}
          className="c-button"
          data-self="center"
          data-variant="ghost"
          disabled={loading}
          onClick={props.list.more}
          type="button"
        >
          <ChevronsDown data-size="sm" />
          {t("list.more.cta")}
        </button>
      )}

      {props.list.state === bg.LoadMoreState.error && (
        <output aria-live="assertive" data-fs="xs" data-self="center" data-tone="danger">
          {t("list.more.error")}
        </output>
      )}
    </>
  );
}
