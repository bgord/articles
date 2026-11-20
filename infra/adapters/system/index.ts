import * as tools from "@bgord/tools";
import type { EnvironmentResultType } from "+infra/env";
import { createCertificateInspector } from "./certificate-inspector.adapter";
import { createClock } from "./clock.adapter";
import { createDiskSpaceChecker } from "./disk-space-checker.adapter";
import { createFileCleaner } from "./file-cleaner.adapter";
import { createFileInspection } from "./file-inspection.adapter";
import { FileReaderJson } from "./file-reader-json.adapter";
import { createFileReaderRaw } from "./file-reader-raw.adapter";
import { createFileRenamer } from "./file-renamer.adapter";
import { IdProvider } from "./id-provider.adapter";
import { createLogger } from "./logger.adapter";
import { createMailer } from "./mailer.adapter";
import { NonceProvider } from "./nonce-provider.adapter";
import { createSecureKeyGenerator } from "./secure-key-generator";
import { createSleeper } from "./sleeper.adapter";
import { createTimekeeper } from "./timekeeper.adapter";
import { createTimeoutCancellableRunner } from "./timeout-cancellable-runner.adapter";
import { createTimeoutRunner } from "./timeout-runner.adapter";
import { createWebPageFetcher } from "./web-page-fetcher.adapter";

export async function createSystemAdapters(Env: EnvironmentResultType) {
  const Clock = createClock(Env);
  const Logger = createLogger(Env, { Clock });
  const FileCleaner = createFileCleaner(Env);
  const FileRenamer = createFileRenamer(Env);
  const Sleeper = createSleeper(Env);
  const TimeoutRunner = createTimeoutRunner(Env);
  const TimeoutCancellableRunner = createTimeoutCancellableRunner(Env);
  const Mailer = createMailer(Env, { Logger, Clock, Sleeper });
  const Timekeeper = createTimekeeper(Env, { Clock });
  const FileInspection = createFileInspection(Env);

  return {
    CertificateInspector: createCertificateInspector(Env, { Clock }),
    Clock,
    DiskSpaceChecker: createDiskSpaceChecker(Env),
    IdProvider,
    NonceProvider,
    Mailer,
    FileReaderJson,
    FileReaderRaw: createFileReaderRaw(Env),
    Logger,
    Timekeeper,
    FileCleaner,
    FileRenamer,
    Sleeper,
    TimeoutRunner,
    TimeoutCancellableRunner,
    WebPageFetcher: createWebPageFetcher({ max: tools.Size.fromMB(5) }, { TimeoutCancellableRunner }),
    SecureKeyGenerator: createSecureKeyGenerator(Env),
    FileInspection,
  };
}
