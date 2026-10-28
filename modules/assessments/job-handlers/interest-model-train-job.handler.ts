import type * as bg from "@bgord/bun";
import type * as Assessments from "+assessments";
import { InterestModelHasEnoughSamples } from "../invariants/interest-model-has-enough-samples";
import { InterestTrainingSet } from "../services/interest-training-set";

type Dependencies = {
  Logger: bg.LoggerPort;
  ListInterestTrainingArticlesQuery: Assessments.Queries.ListInterestTrainingArticles;
  InterestModel: Assessments.Ports.InterestModelPort;
};

export const InterestModelTrainJobHandler =
  (deps: Dependencies) =>
  async (job: Assessments.Jobs.InterestModelTrainJobType): Promise<void> => {
    const userId = job.payload.userId;
    const set = new InterestTrainingSet(await deps.ListInterestTrainingArticlesQuery.execute(userId));
    const counts = set.counts();

    if (!InterestModelHasEnoughSamples.passes(counts)) {
      deps.Logger.info({
        message: "Interest model training skipped: not enough samples",
        component: "assessments",
        operation: "interest_model_train_job_handler",
        metadata: { userId, ...counts },
      });
      return;
    }

    const training = await deps.InterestModel.train(userId, set.samples);

    if (!training) {
      deps.Logger.info({
        message: "Interest model training skipped: model unavailable",
        component: "assessments",
        operation: "interest_model_train_job_handler",
        metadata: { userId },
      });
      return;
    }

    deps.Logger.info({
      message: "Interest model trained",
      component: "assessments",
      operation: "interest_model_train_job_handler",
      metadata: { userId, ...counts, auc: training.auc, activated: training.activated },
    });
  };
