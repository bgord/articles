import type * as bg from "@bgord/ui";

export type ShortcutType = { keys: string; trigger: string; label: bg.TranslationsKeyType };

export const GoToInbox: ShortcutType = { keys: "g i", trigger: "g i", label: "app.inbox" };
export const GoToArchive: ShortcutType = { keys: "g a", trigger: "g a", label: "app.archive" };
export const GoToSources: ShortcutType = { keys: "g s", trigger: "g s", label: "app.sources" };
export const GoToProfile: ShortcutType = { keys: "g p", trigger: "g p", label: "app.profile" };
export const ShowHelp: ShortcutType = { keys: "?", trigger: "[Shift]+?", label: "app.shortcuts.help" };

export const FocusArticleAdd: ShortcutType = {
  keys: "Shift+A",
  trigger: "Shift+a",
  label: "inbox.shortcuts.add",
};
export const PasteArticle: ShortcutType = {
  keys: "Cmd+V",
  trigger: "$mod+v",
  label: "inbox.shortcuts.paste",
};
export const StartNewspaper: ShortcutType = {
  keys: "N",
  trigger: "Shift+n",
  label: "inbox.shortcuts.newspaper",
};
export const CloseNewspaper: ShortcutType = {
  keys: "Esc",
  trigger: "Escape",
  label: "inbox.shortcuts.newspaper_close",
};

export const NextArticle: ShortcutType = { keys: "j", trigger: "j", label: "article.shortcuts.next" };
export const PreviousArticle: ShortcutType = {
  keys: "k",
  trigger: "k",
  label: "article.shortcuts.previous",
};
export const FirstArticle: ShortcutType = { keys: "g g", trigger: "g g", label: "article.shortcuts.first" };
export const LastArticle: ShortcutType = { keys: "G", trigger: "Shift+g", label: "article.shortcuts.last" };
export const DeselectArticle: ShortcutType = {
  keys: "Esc",
  trigger: "Escape",
  label: "article.shortcuts.deselect",
};
export const OpenArticle: ShortcutType = { keys: "o", trigger: "o", label: "article.shortcuts.open" };
export const OpenArticleRead: ShortcutType = {
  keys: "O",
  trigger: "Shift+o",
  label: "article.shortcuts.open_read",
};
export const OpenHomepage: ShortcutType = { keys: "h", trigger: "h", label: "article.homepage.cta" };
export const OpenComments: ShortcutType = { keys: "c", trigger: "c", label: "article.comments.cta" };
export const OpenCommentsRead: ShortcutType = {
  keys: "C",
  trigger: "Shift+c",
  label: "article.shortcuts.open_comments_read",
};
export const ReadArticle: ShortcutType = { keys: "y", trigger: "y", label: "article.read.cta" };
export const DismissArticle: ShortcutType = { keys: "n", trigger: "n", label: "article.dismiss.cta" };
export const UndoArticle: ShortcutType = { keys: "u", trigger: "u", label: "article.undo.cta" };
export const OpenSource: ShortcutType = { keys: "f", trigger: "f", label: "article.shortcuts.source" };
export const AddSource: ShortcutType = {
  keys: "F",
  trigger: "Shift+f",
  label: "article.shortcuts.source_add",
};
export const RestoreArticle: ShortcutType = { keys: "u", trigger: "u", label: "article.restore.cta" };
export const FavoriteArticle: ShortcutType = { keys: "l", trigger: "l", label: "article.favorite.cta" };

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

export const FocusHostBlacklist: ShortcutType = {
  keys: "Shift+H",
  trigger: "Shift+h",
  label: "profile.host_blacklist.shortcuts.focus",
};

export const InboxGroup: Array<ShortcutType> = [
  FocusArticleAdd,
  PasteArticle,
  StartNewspaper,
  NextArticle,
  PreviousArticle,
  FirstArticle,
  LastArticle,
  DeselectArticle,
  OpenArticle,
  OpenArticleRead,
  OpenHomepage,
  OpenComments,
  OpenCommentsRead,
  ReadArticle,
  DismissArticle,
  UndoArticle,
  OpenSource,
  AddSource,
];

export const ArchiveGroup: Array<ShortcutType> = [
  FocusArchiveSearch,
  NextArticle,
  PreviousArticle,
  FirstArticle,
  LastArticle,
  DeselectArticle,
  OpenArticle,
  OpenComments,
  OpenSource,
  RestoreArticle,
  FavoriteArticle,
];

export const SourcesGroup: Array<ShortcutType> = [FocusSourceAdd, FocusSourceSearch];

export const ProfileGroup: Array<ShortcutType> = [FocusTitleBlacklist, FocusHostBlacklist];

export const GlobalGroup: Array<ShortcutType> = [GoToInbox, GoToArchive, GoToSources, GoToProfile, ShowHelp];
