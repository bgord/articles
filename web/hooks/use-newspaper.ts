import { createContext, useContext, useReducer } from "react";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import { NewspaperArticleCountMax } from "../../modules/newspapers/value-objects/newspaper-article-count";

type ArticleId = ArticleUnreadItem["id"];

type NewspaperState = { active: boolean; articleIds: ReadonlyArray<ArticleId> };

type NewspaperAction = { type: "open" } | { type: "close" } | { type: "toggle"; id: ArticleId };

const initial: NewspaperState = { active: false, articleIds: [] };

function reducer(state: NewspaperState, action: NewspaperAction): NewspaperState {
  if (action.type === "open") return { active: true, articleIds: [] };
  if (action.type === "close") return initial;

  return {
    active: true,
    articleIds: state.articleIds.includes(action.id)
      ? state.articleIds.filter((id) => id !== action.id)
      : [...state.articleIds, action.id],
  };
}

export function useNewspaperState() {
  const [state, dispatch] = useReducer(reducer, initial);

  return {
    ...state,
    full: state.articleIds.length >= NewspaperArticleCountMax,
    open: () => dispatch({ type: "open" }),
    close: () => dispatch({ type: "close" }),
    toggle: (id: ArticleId) => dispatch({ type: "toggle", id }),
  };
}

export const NewspaperContext = createContext<ReturnType<typeof useNewspaperState> | undefined>(undefined);

export function useNewspaper() {
  const newspaper = useContext(NewspaperContext);

  if (!newspaper) throw new Error("useNewspaper used outside NewspaperContext");

  return newspaper;
}
