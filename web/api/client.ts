import * as bg from "@bgord/ui";
import { redirect } from "@tanstack/react-router";
import { type ClientResponse, hc } from "hono/client";
import type { UndeclaredRejection } from "../../app/http/endpoint";
import type { Api } from "../../server";

// During SSR the incoming request is forwarded in-process, in the browser there is none
export const apiFor = (request: Request | null) =>
  hc<Api>("/", {
    // hc always passes the path as a string
    fetch: ((path: string, init?: RequestInit) => bg.ApiClient.fetch(path, request, init)) as typeof fetch,
    init: { credentials: "include" },
  }).api;

export const api = apiFor(null);

export type ApiResponse = ClientResponse<unknown>;

type Payload<Result> =
  Extract<Result, { ok: true }> extends { json(): Promise<infer Output> } ? Output : never;

// The codes an endpoint declares in its contract
export type Rejection<Result> =
  Extract<Result, { ok: false }> extends { json(): Promise<{ message: infer Code extends string }> }
    ? Exclude<Code, UndeclaredRejection>
    : never;

export class ApiError extends Error {
  private constructor(
    readonly status: number,
    readonly code: string | null,
  ) {
    super(`api.error.${status}`);
  }

  static async from(response: Pick<Response, "status" | "json">): Promise<ApiError> {
    const body = await response.json().catch(() => null);

    return new ApiError(response.status, body?.message ?? null);
  }
}

// A failure reaches the error component of a route instead of passing for an empty result
export async function jsonOrThrow<Result extends ApiResponse>(
  request: Promise<Result>,
): Promise<Payload<Result>> {
  const response = await request;

  if (response.ok) return response.json() as Promise<Payload<Result>>;
  if (response.status === 401) throw redirect({ href: "/public/login.html", reloadDocument: true });
  throw await ApiError.from(response);
}

// Only for data a page can do without
export async function jsonOr<Result extends ApiResponse, Fallback>(
  request: Promise<Result>,
  fallback: Fallback,
): Promise<Payload<Result> | Fallback> {
  const response = await request;

  return response.ok ? (response.json() as Promise<Payload<Result>>) : fallback;
}
