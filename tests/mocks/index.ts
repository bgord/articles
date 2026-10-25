export * from "./articles";
export * from "./assessments";
export * from "./auth";
export * from "./newspapers";
export * from "./notifications";
export * from "./preferences";
export * from "./shared";
export * from "./sources";
export * from "./statistics";

export const IntentionalError = "intentional.error" as const;
export const throwIntentionalError = () => {
  throw new Error(IntentionalError);
};
