import type * as bg from "@bgord/bun";
import type * as Assessments from "+assessments";
import { InterestModelHasEnoughSamples } from "../invariants/interest-model-has-enough-samples";
import { InterestModelIsAccurate } from "../invariants/interest-model-is-accurate";
import { InterestTrainingSet } from "../services/interest-training-set";

type Dependencies<Model> = {
  Logger: bg.LoggerPort;
  ListInterestTrainingArticlesQuery: Assessments.Queries.ListInterestTrainingArticles;
  InterestModel: Assessments.Ports.InterestModelPort<Model>;
};

export const InterestModelTrainJobHandler =
  <Model>(deps: Dependencies<Model>) =>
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

    const candidate = await deps.InterestModel.fit(set.samples);

    if (!candidate) {
      deps.Logger.info({
        message: "Interest model training skipped: model unavailable",
        component: "assessments",
        operation: "interest_model_train_job_handler",
        metadata: { userId },
      });
      return;
    }

    const activated = InterestModelIsAccurate.passes({ auc: candidate.auc });

    if (activated) await deps.InterestModel.activate(userId, candidate);

    deps.Logger.info({
      message: "Interest model trained",
      component: "assessments",
      operation: "interest_model_train_job_handler",
      metadata: { userId, ...counts, auc: candidate.auc, activated },
    });
  };
