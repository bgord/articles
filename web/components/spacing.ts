import { Gap } from "./gap";

export const Spacing = {
  // Viewport side padding: Main, NavigationDesktop inner, NavigationMobileDrawer, NewspaperFooter, ArticleUndo
  gutter: { "data-md-px": "2", "data-px": "3" },
  // EmptyState
  empty: { ...Gap.inline, "data-px": "4", "data-py": "8" },
  // Main list rows: ArticleRow, ArticleRowSelect, SourceRow
  row: { ...Gap.cluster, "data-py": "4" },
  // Dense article rows: ArchiveArticleRow, SourceArticleRow
  rowCompact: { ...Gap.related, "data-py": "2" },
  // Card
  surface: { "data-p": "4" },
  // Dense cards: AlarmCard, Tile, ArticleUndo
  surfaceCompact: { "data-p": "3" },
} as const;
