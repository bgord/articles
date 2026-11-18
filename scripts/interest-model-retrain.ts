// Build:  bun build scripts/interest-model-retrain.ts --outdir tmp --target bun --production --minify
// Copy:   scp tmp/interest-model-retrain.js production:/var/www/articles/
// Run:    ssh production 'cd /var/www/articles && bun interest-model-retrain.js [userId]'
import * as bg from "@bgord/bun";
import * as v from "valibot";
import * as Assessments from "+assessments";
import * as Auth from "+auth";

const Clock = new bg.ClockSystemAdapter();
const IdProvider = new bg.IdProviderCryptoAdapter();

void (async function main() {
  const userId = v.safeParse(Auth.VO.UserId, process.argv[2] ?? Auth.VO.ADMIN_USER_ID);

  if (!userId.success) {
    console.log("Usage: bun interest-model-retrain.js [userId]");
    process.exit(1);
  }

  const store = new bg.JobQueueSqliteStore({ database: "jobs.db" });
  const enqueuer = new bg.JobEnqueuerSqliteAdapter({ db: store.db, Clock });
  const serializer = new bg.PayloadSerializerJsonAdapter();
  const correlationId = v.parse(bg.CorrelationId, IdProvider.generate());

  await bg.CorrelationStorage.run(correlationId, async () => {
    const job = bg.job(
      Assessments.Jobs.InterestModelTrainJobSchema,
      { userId: userId.output },
      { IdProvider, Clock },
    );

    await enqueuer.enqueue({ ...job, payload: serializer.serialize(job.payload) });

    console.log(`${job.name} ${job.id} enqueued for ${userId.output}`);
  });
})();
