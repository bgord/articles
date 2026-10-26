export type ClickbaitAssessment = { clickbait: boolean };

export interface ClickbaitAssessorPort {
  assess(text: string): Promise<ClickbaitAssessment | null>;
}
