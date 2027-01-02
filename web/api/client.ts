import * as bg from "@bgord/ui";
import { type ClientResponse, hc } from "hono/client";
import type { Api } from "../../server";

// During SSR the incoming request is forwarded in-process, in the browser there is none
export const apiFor = (request: Request | null) =>
  hc<Api>("/", {
    // hc always passes the path as a string
    fetch: ((path: string, init?: RequestInit) => bg.ApiClient.fetch(path, request, init)) as typeof fetch,
    init: { credentials: "include" },
  }).api;

export const api = apiFor(null);

type Payload<Result> =
  Extract<Result, { ok: true }> extends { json(): Promise<infer Output> } ? Output : never;

export async function jsonOr<Result extends ClientResponse<unknown>, Fallback>(
  request: Promise<Result>,
  fallback: Fallback,
): Promise<Payload<Result> | Fallback> {
  const response = await request;

  return response.ok ? (response.json() as Promise<Payload<Result>>) : fallback;
}
