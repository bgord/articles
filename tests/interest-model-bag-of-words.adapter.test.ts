import { Database } from "bun:sqlite";
import { describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import * as bg from "@bgord/bun";
import { InterestModelBagOfWordsAdapter } from "+infra/adapters/assessments/interest-model-bag-of-words.adapter";
import * as mocks from "./mocks";

const deps = { Clock: new bg.ClockFixedAdapter(mocks.T0) };

describe("InterestModelBagOfWordsAdapter", () => {
  test("fit", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);

    const result = await adapter.fit(mocks.interestModelSamples);

    expect(result?.auc).toEqual(mocks.interestModelAuc);
  });

  test("predict - no active model", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);

    const result = await adapter.predict(mocks.userId, mocks.interestArticle);

    expect(result).toEqual(null);
  });

  test("predict - positive", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);
    await adapter.activate(mocks.userId, (await adapter.fit(mocks.interestModelSamples))!);

    const result = await adapter.predict(mocks.userId, mocks.interestArticlePositive);

    expect(result?.version).toEqual(mocks.interestModelVersion);
    expect(result?.probability).toBeGreaterThan(0.5);
  });

  test("predict - negative", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);
    await adapter.activate(mocks.userId, (await adapter.fit(mocks.interestModelSamples))!);

    const result = await adapter.predict(mocks.userId, mocks.interestArticleNegative);

    expect(result?.probability).toBeLessThan(0.5);
  });

  test("predict - latest version", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);
    await adapter.activate(mocks.userId, (await adapter.fit(mocks.interestModelSamples))!);
    await adapter.activate(mocks.userId, (await adapter.fit(mocks.interestModelSamples))!);

    const result = await adapter.predict(mocks.userId, mocks.interestArticlePositive);

    expect(result?.version).toEqual(mocks.interestModelVersionSecond);
  });

  test("predict - fitted but not activated", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);
    await adapter.fit(mocks.interestModelSamples);

    const result = await adapter.predict(mocks.userId, mocks.interestArticlePositive);

    expect(result).toEqual(null);
  });

  test("predict - pick rate of the source", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);
    await adapter.activate(mocks.userId, (await adapter.fit(mocks.interestModelSamples))!);

    const picked = await adapter.predict(mocks.userId, mocks.interestArticleUnseenRss);
    const dismissed = await adapter.predict(mocks.userId, mocks.interestArticleUnseenWeb);

    expect(picked?.probability).toBeGreaterThan(0.5);
    expect(dismissed?.probability).toBeLessThan(0.5);
  });

  test("model trained before pick rates", async () => {
    const directory = mkdtempSync(path.join(tmpdir(), "interest-model-"));
    using _ = { [Symbol.dispose]: () => rmSync(directory, { recursive: true }) };
    const config = { database: path.join(directory, "interest-model.db") };

    using legacy = new Database(config.database);
    legacy.run(`
      CREATE TABLE interest_models (
        userId TEXT NOT NULL, version INTEGER NOT NULL, weights BLOB NOT NULL, bias REAL NOT NULL,
        auc REAL NOT NULL, positives INTEGER NOT NULL, negatives INTEGER NOT NULL, trainedAt INTEGER NOT NULL,
        PRIMARY KEY (userId, version)
      )
    `);
    legacy.run("INSERT INTO interest_models VALUES (?, 1, x'00', 0, 0.8, 50, 50, 0)", [mocks.userId]);

    const adapter = new InterestModelBagOfWordsAdapter(config, deps);

    expect(await adapter.predict(mocks.userId, mocks.interestArticlePositive)).toEqual(null);

    await adapter.activate(mocks.userId, (await adapter.fit(mocks.interestModelSamples))!);
    const reopened = new InterestModelBagOfWordsAdapter(config, deps);
    const result = await reopened.predict(mocks.userId, mocks.interestArticlePositive);

    expect(result?.version).toEqual(mocks.interestModelVersionSecond);
  });

  test("forget", async () => {
    const adapter = new InterestModelBagOfWordsAdapter(mocks.interestModelBagOfWordsConfig, deps);
    const candidate = (await adapter.fit(mocks.interestModelSamples))!;
    await adapter.activate(mocks.userId, candidate);
    await adapter.activate(mocks.userId, candidate);
    await adapter.activate(mocks.anotherUserId, candidate);

    await adapter.forget(mocks.userId);

    expect(await adapter.predict(mocks.userId, mocks.interestArticlePositive)).toEqual(null);
    expect(await adapter.predict(mocks.anotherUserId, mocks.interestArticlePositive)).not.toEqual(null);
  });
});
