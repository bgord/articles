import type * as Assessments from "+assessments";
import type * as Auth from "+auth";

export class InterestModelNoopAdapter implements Assessments.Ports.InterestModelPort {
  async train(
    _userId: Auth.VO.UserIdType,
    _samples: ReadonlyArray<Assessments.Ports.InterestTrainingSample>,
  ): Promise<Assessments.Ports.InterestModelTraining | null> {
    return null;
  }

  async predict(
    _userId: Auth.VO.UserIdType,
    _text: string,
  ): Promise<Assessments.Ports.InterestPrediction | null> {
    return null;
  }
}
