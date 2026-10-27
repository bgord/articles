export const ClickbaitAssessorError = { Unavailable: "clickbait.assessor.unavailable" };

export interface ClickbaitAssessorPort {
  assess(text: string): Promise<boolean | null>;
}
