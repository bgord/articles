import type * as Assessments from "+assessments";
import type * as Auth from "+auth";

export class InterestModelNoopAdapter<Model> implements Assessments.Ports.InterestModelPort<Model> {
  async fit(
    _samples: ReadonlyArray<Assessments.Ports.InterestTrainingSample>,
  ): Promise<Assessments.Ports.InterestModelCandidate<Model> | null> {
    return null;
  }

  async activate(
    _userId: Auth.VO.UserIdType,
    _candidate: Assessments.Ports.InterestModelCandidate<Model>,
  ): Promise<void> {}

  async predict(
    _userId: Auth.VO.UserIdType,
    _article: Assessments.Ports.InterestArticle,
  ): Promise<Assessments.Ports.InterestPrediction | null> {
    return null;
  }

  async forget(_userId: Auth.VO.UserIdType): Promise<void> {}
}
