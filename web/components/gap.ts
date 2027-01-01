export const Gap = {
  // Title + description read as one block (ArticleRowBody)
  text: { "data-gap": "0-5" },
  // Text lines in a row or header (ArticleRail, SourceRow, SourceHeader), xs icon + text
  // (ArticleSource), input + button inline forms (profile blacklists, newspaper delivery email), Tile content
  inline: { "data-gap": "1" },
  // Label + control inside a form field (SourceAdd, ProfileAccountDelete)
  field: { "data-gap": "1-5" },
  // Filter toolbars (ArchiveFilters, SourceListFilters), sm icon + text (CardHeader, AlarmCard, DialogStatus,
  // DialogError), chip lists (profile blacklists), Tiles, inbox article lines (ArticleRowBody), avatar + text (SourceRow), DialogFooter buttons
  cluster: { "data-gap": "2" },
  // Card content, DialogBody, heading → content (SourceArticles, RouteError, SourceNotFound),
  // profile title + Logout
  related: { "data-gap": "3" },
  // Filters → list (ArchiveArticles, SourceList), article row metadata (ArchiveArticleRow, ArticleRowBody,
  // SourceArticleRow), avatar + score (SourceScore)
  block: { "data-gap": "4" },
  // Main page sections, NavigationDesktop links
  section: { "data-gap": "6" },
  // Dialog blocks (header → body → form), dialog form content (SourceAdd, SourceRemove, ProfileAccountDelete)
  stack: { "data-gap": "5" },
} as const;
