import type * as Assessments from "+assessments";

export class ClickbaitAssessorNoopAdapter implements Assessments.Ports.ClickbaitAssessorPort {
  async assess(_text: string): Promise<boolean | null> {
    return null;
  }
}
