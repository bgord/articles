import * as bg from "@bgord/ui";
import type { StatisticsGetResponse } from "../../modules/statistics/queries/get-statistics";

export class Statistics {
  static async get(request: Request | null): Promise<StatisticsGetResponse | null> {
    return bg.ApiClient.json<StatisticsGetResponse | null>("/api/statistics", request, null);
  }
}
