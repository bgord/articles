import * as bg from "@bgord/ui";
import type { SourceListResponse } from "../../modules/sources/queries/list-sources";

export class Sources {
  static async list(request: Request | null): Promise<SourceListResponse> {
    return bg.ApiClient.json<SourceListResponse>("/api/sources", request, { data: [] });
  }
}
