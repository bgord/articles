import type * as bg from "@bgord/ui";

export type ShortcutType = { keys: string; trigger: string; label: bg.TranslationsKeyType };

export const GoToInbox: ShortcutType = { keys: "g i", trigger: "g i", label: "app.inbox" };
export const GoToArchive: ShortcutType = { keys: "g a", trigger: "g a", label: "app.archive" };
export const GoToSources: ShortcutType = { keys: "g s", trigger: "g s", label: "app.sources" };
export const GoToProfile: ShortcutType = { keys: "g p", trigger: "g p", label: "app.profile" };
export const ToggleHelp: ShortcutType = { keys: "?", trigger: "[Shift]+?", label: "app.shortcuts.help" };
export const CloseHelp: ShortcutType = { keys: "Esc", trigger: "Escape", label: "app.shortcuts.close" };

export const GlobalGroup: Array<ShortcutType> = [
  GoToInbox,
  GoToArchive,
  GoToSources,
  GoToProfile,
  ToggleHelp,
];
