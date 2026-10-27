import type * as bg from "@bgord/ui";

export type ShortcutType = { keys: string; trigger: string; label: bg.TranslationsKeyType };

export const GoToInbox: ShortcutType = { keys: "g i", trigger: "g i", label: "app.inbox" };
export const GoToArchive: ShortcutType = { keys: "g a", trigger: "g a", label: "app.archive" };
export const GoToSources: ShortcutType = { keys: "g s", trigger: "g s", label: "app.sources" };
export const GoToProfile: ShortcutType = { keys: "g p", trigger: "g p", label: "app.profile" };
export const ToggleHelp: ShortcutType = { keys: "?", trigger: "[Shift]+?", label: "app.shortcuts.help" };
export const CloseHelp: ShortcutType = { keys: "Esc", trigger: "Escape", label: "app.shortcuts.close" };

export const FocusArticleAdd: ShortcutType = {
  keys: "Shift+A",
  trigger: "Shift+a",
  label: "inbox.shortcuts.add",
};
export const StartNewspaper: ShortcutType = {
  keys: "n",
  trigger: "n",
  label: "inbox.shortcuts.newspaper",
};

export const NextArticle: ShortcutType = { keys: "j", trigger: "j", label: "article.shortcuts.next" };
export const PreviousArticle: ShortcutType = {
  keys: "k",
  trigger: "k",
  label: "article.shortcuts.previous",
};

export const FocusArchiveSearch: ShortcutType = {
  keys: "/",
  trigger: "/",
  label: "archive.shortcuts.search",
};

export const FocusSourceAdd: ShortcutType = {
  keys: "Shift+A",
  trigger: "Shift+a",
  label: "source.add.shortcuts.focus",
};
export const FocusSourceSearch: ShortcutType = {
  keys: "/",
  trigger: "/",
  label: "source.list.shortcuts.search",
};

export const FocusTitleBlacklist: ShortcutType = {
  keys: "Shift+A",
  trigger: "Shift+a",
  label: "profile.title_blacklist.shortcuts.focus",
};

export const InboxGroup: Array<ShortcutType> = [
  FocusArticleAdd,
  StartNewspaper,
  NextArticle,
  PreviousArticle,
];

export const ArchiveGroup: Array<ShortcutType> = [FocusArchiveSearch];

export const SourcesGroup: Array<ShortcutType> = [FocusSourceAdd, FocusSourceSearch];

export const ProfileGroup: Array<ShortcutType> = [FocusTitleBlacklist];

export const GlobalGroup: Array<ShortcutType> = [
  GoToInbox,
  GoToArchive,
  GoToSources,
  GoToProfile,
  ToggleHelp,
];
