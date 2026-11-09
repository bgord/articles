import * as bg from "@bgord/ui";
import type { Statistics as StatisticsType } from "../../modules/statistics/queries/get-statistics";

export class Statistics {
  static async get(request: Request | null): Promise<StatisticsType | null> {
    return bg.ApiClient.json<StatisticsType | null>("/api/statistics", request, null);
  }

  /* v8 ignore next 3 */
  static async appOpen(request: Request): Promise<void> {
    await bg.ApiClient.fetch("/api/statistics/app-open", request, { method: "POST" });
  }
}
