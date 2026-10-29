export const ClickbaitAssessorError = {
  RateLimited: "clickbait.assessor.rate.limited",
  Unavailable: "clickbait.assessor.unavailable",
  ResponseInvalid: "clickbait.assessor.response.invalid",
};

export interface ClickbaitAssessorPort {
  assess(text: string): Promise<boolean | null>;
}
