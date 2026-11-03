import * as bg from "@bgord/bun";
import * as tools from "@bgord/tools";
import type { BootstrapType } from "+infra/bootstrap";

export function registerCronTasks({ Tools, Adapters }: BootstrapType) {
  const CronTaskHandler = new bg.CronTaskHandlerWithLoggerStrategy(Adapters.System);

  const PassageOfTimeHourly = CronTaskHandler.handle(
    bg.System.CronTasks.PassageOfTimeHourlyCronTask({ ...Tools, ...Adapters.System }),
  );
  Tools.CronScheduler.schedule(PassageOfTimeHourly);

  const JobQueueWorker = CronTaskHandler.handle(
    bg.JobQueueWorker(
      {
        label: "Job queue worker",
        cron: bg.CronExpressionSchedules.EVERY_MINUTE,
        limit: tools.Int.positive(30),
      },
      { JobQueue: Tools.JobQueue },
    ),
  );
  Tools.CronScheduler.schedule(JobQueueWorker);

  const NewspaperJobQueueWorker = CronTaskHandler.handle(
    bg.JobQueueWorker(
      {
        label: "Newspaper job queue worker",
        cron: bg.CronExpressionSchedules.EVERY_MINUTE,
        limit: tools.Int.positive(5),
      },
      { JobQueue: Tools.NewspaperJobQueue },
    ),
  );
  Tools.CronScheduler.schedule(NewspaperJobQueueWorker);

  const JobPrunerWorker = CronTaskHandler.handle(
    bg.JobPrunerWorker(
      {
        label: "Job pruner worker",
        cron: bg.CronExpressionSchedules.EVERY_MINUTE,
        olderThan: tools.Duration.Days(1),
      },
      { ...Tools },
    ),
  );
  Tools.CronScheduler.schedule(JobPrunerWorker);
}
