export const ClickbaitAssessorError = { Unavailable: "clickbait.assessor.unavailable" };

export type ClickbaitAssessment = { clickbait: boolean };

export interface ClickbaitAssessorPort {
  assess(text: string): Promise<ClickbaitAssessment | null>;
}
