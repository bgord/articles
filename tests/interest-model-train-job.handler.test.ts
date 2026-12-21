import { describe, expect, spyOn, test } from "bun:test";
import * as Assessments from "+assessments";
import { bootstrap } from "+infra/bootstrap";
import * as mocks from "./mocks";

describe("InterestModelTrainJobHandler", async () => {
  const di = await bootstrap();

  const handler = Assessments.JobHandlers.InterestModelTrainJobHandler({
    ...di.Adapters.System,
    ListInterestTrainingArticlesQuery: di.Adapters.Assessments.ListInterestTrainingArticlesQuery,
    InterestModel: di.Adapters.Assessments.InterestModel,
  });

  test("not enough samples", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Assessments.ListInterestTrainingArticlesQuery, "execute"))
      .mockResolvedValue(mocks.interestTrainingArticlesNotEnough);
    const fit = spies.use(spyOn(di.Adapters.Assessments.InterestModel, "fit"));
    const loggerInfo = spies.use(spyOn(di.Adapters.System.Logger, "info"));

    await handler(mocks.GenericInterestModelTrainJob);

    expect(fit).not.toHaveBeenCalled();
    expect(loggerInfo).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Interest model training skipped: not enough samples",
        component: "assessments",
        operation: "interest_model_train_job_handler",
        metadata: { userId: mocks.userId, positives: 49, negatives: 50 },
      }),
    );
  });

  test("model unavailable", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Assessments.ListInterestTrainingArticlesQuery, "execute"))
      .mockResolvedValue(mocks.interestTrainingArticles);
    spies.use(spyOn(di.Adapters.Assessments.InterestModel, "fit")).mockResolvedValue(null);
    const loggerInfo = spies.use(spyOn(di.Adapters.System.Logger, "info"));

    await handler(mocks.GenericInterestModelTrainJob);

    expect(loggerInfo).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Interest model training skipped: model unavailable",
        component: "assessments",
        operation: "interest_model_train_job_handler",
        metadata: { userId: mocks.userId },
      }),
    );
  });

  test("InterestModelIsAccurate", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Assessments.ListInterestTrainingArticlesQuery, "execute"))
      .mockResolvedValue(mocks.interestTrainingArticles);
    spies
      .use(spyOn(di.Adapters.Assessments.InterestModel, "fit"))
      .mockResolvedValue(mocks.interestModelCandidateInaccurate);
    const activate = spies.use(spyOn(di.Adapters.Assessments.InterestModel, "activate"));
    const loggerInfo = spies.use(spyOn(di.Adapters.System.Logger, "info"));

    await handler(mocks.GenericInterestModelTrainJob);

    expect(activate).not.toHaveBeenCalled();
    expect(loggerInfo).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Interest model trained",
        component: "assessments",
        operation: "interest_model_train_job_handler",
        metadata: { userId: mocks.userId, positives: 50, negatives: 50, auc: 0.64, activated: false },
      }),
    );
  });

  test("happy path - above threshold", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Assessments.ListInterestTrainingArticlesQuery, "execute"))
      .mockResolvedValue(mocks.interestTrainingArticles);
    spies
      .use(spyOn(di.Adapters.Assessments.InterestModel, "fit"))
      .mockResolvedValue(mocks.interestModelCandidateAboveThreshold);
    const activate = spies.use(spyOn(di.Adapters.Assessments.InterestModel, "activate"));

    await handler(mocks.GenericInterestModelTrainJob);

    expect(activate).toHaveBeenCalledWith(mocks.userId, mocks.interestModelCandidateAboveThreshold);
  });

  test("happy path", async () => {
    using spies = new DisposableStack();
    spies
      .use(spyOn(di.Adapters.Assessments.ListInterestTrainingArticlesQuery, "execute"))
      .mockResolvedValue(mocks.interestTrainingArticles);
    const fit = spies
      .use(spyOn(di.Adapters.Assessments.InterestModel, "fit"))
      .mockResolvedValue(mocks.interestModelCandidate);
    const activate = spies.use(spyOn(di.Adapters.Assessments.InterestModel, "activate"));
    const loggerInfo = spies.use(spyOn(di.Adapters.System.Logger, "info"));

    await handler(mocks.GenericInterestModelTrainJob);

    expect(fit).toHaveBeenCalledWith(mocks.interestTrainingSamples);
    expect(activate).toHaveBeenCalledWith(mocks.userId, mocks.interestModelCandidate);
    expect(loggerInfo).toHaveBeenCalledWith(
      expect.objectContaining({
        message: "Interest model trained",
        component: "assessments",
        operation: "interest_model_train_job_handler",
        metadata: { userId: mocks.userId, positives: 50, negatives: 50, auc: 0.65, activated: true },
      }),
    );
  });
});
