import type * as Assessments from "+assessments";

export class ClickbaitAssessorNoopAdapter implements Assessments.Ports.ClickbaitAssessorPort {
  async assess(_text: string): Promise<Assessments.Ports.ClickbaitAssessment | null> {
    return null;
  }
}
