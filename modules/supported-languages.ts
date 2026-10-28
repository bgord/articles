export const SupportedLanguages = ["en", "pl"] as const;
export type SupportedLanguage = (typeof SupportedLanguages)[number];
