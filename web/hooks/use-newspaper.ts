import { createContext, useContext, useReducer } from "react";
import type { ArticleUnreadItem } from "../../app/http/articles/article-list-unread";
import { NewspaperArticleCountMax } from "../../modules/newspapers/value-objects/newspaper-article-count";

enum NewspaperMode {
  idle = "idle",
  selecting = "selecting",
  scheduled = "scheduled",
}

type NewspaperState = { mode: NewspaperMode; articles: ReadonlyArray<ArticleUnreadItem> };

type NewspaperAction =
  | { type: "open" }
  | { type: "close" }
  | { type: "schedule" }
  | { type: "toggle"; article: ArticleUnreadItem };

const initial: NewspaperState = { mode: NewspaperMode.idle, articles: [] };

function reducer(state: NewspaperState, action: NewspaperAction): NewspaperState {
  if (action.type === "open") return { mode: NewspaperMode.selecting, articles: [] };
  if (action.type === "close") return initial;
  if (action.type === "schedule") return { mode: NewspaperMode.scheduled, articles: [] };

  return {
    mode: NewspaperMode.selecting,
    articles: state.articles.some((article) => article.id === action.article.id)
      ? state.articles.filter((article) => article.id !== action.article.id)
      : [...state.articles, action.article],
  };
}

export function useNewspaperState() {
  const [state, dispatch] = useReducer(reducer, initial);

  return {
    articleIds: state.articles.map((article) => article.id),
    readingTime: {
      minutes: state.articles.reduce((total, article) => total + (article.readingTime ?? 0), 0),
      unknown: state.articles.filter((article) => article.readingTime === null).length,
    },
    active: state.mode === NewspaperMode.selecting,
    scheduled: state.mode === NewspaperMode.scheduled,
    full: state.articles.length >= NewspaperArticleCountMax,
    open: () => dispatch({ type: "open" }),
    close: () => dispatch({ type: "close" }),
    schedule: () => dispatch({ type: "schedule" }),
    toggle: (article: ArticleUnreadItem) => dispatch({ type: "toggle", article }),
  };
}

export const NewspaperContext = createContext<ReturnType<typeof useNewspaperState> | undefined>(undefined);

export function useNewspaper() {
  const newspaper = useContext(NewspaperContext);

  /* v8 ignore next */
  if (!newspaper) throw new Error("useNewspaper used outside NewspaperContext");

  return newspaper;
}
