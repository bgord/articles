import * as bg from "@bgord/ui";
import type { ExtractSchema } from "hono/types";
import type { UndeclaredRejection } from "../../app/http/endpoint";

// Errors =======================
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
// =============================

// Contract =====================
type Verb = "get" | "query" | "post" | "patch";

type Routes<Api> = {
  [
    Path in keyof ExtractSchema<Api> as Path extends `/api${infer Route}` ? Route : never
  ]: ExtractSchema<Api>[Path];
};

type Paths<Api, V extends Verb> = {
  [Path in keyof Routes<Api>]: `$${V}` extends keyof Routes<Api>[Path] ? Path : never;
}[keyof Routes<Api>];

type Operation<Api, V extends Verb, Path extends keyof Routes<Api>> = Routes<Api>[Path][`$${V}` &
  keyof Routes<Api>[Path]];

type Input<Op> = Op extends { input: infer Value } ? Value : never;

type Options<Value> = { keepalive?: boolean } & (Value extends { param: infer Params }
  ? { params: Params }
  : unknown) &
  (Value extends { json: infer Body } ? (object extends Body ? { body?: Body } : { body: Body }) : unknown) &
  (Value extends { header: { "if-match": string } } ? { revision: number } : unknown);

type Arguments<Op> =
  object extends Options<Input<Op>> ? [options?: Options<Input<Op>>] : [options: Options<Input<Op>>];

type Output<Op> = Op extends { status: 200; output: infer Value } ? Value : never;

// The codes an endpoint declares in its contract
type Rejection<Op> = Op extends { status: 200 }
  ? never
  : Op extends { output: { message: infer Code } }
    ? Exclude<Code, UndeclaredRejection>
    : never;

declare const rejection: unique symbol;

// Resolves with the output, rejects with an ApiError
export interface ApiCall<Value, Code> extends Promise<Value> {
  // Phantom, a promise has no type for its rejections
  readonly [rejection]?: Code;
}
// =============================

// Client =======================
type Call<Api, V extends Verb> = <Path extends Paths<Api, V>>(
  path: Path,
  ...options: Arguments<Operation<Api, V, Path>>
) => ApiCall<Output<Operation<Api, V, Path>>, Rejection<Operation<Api, V, Path>>>;

type Client<Api> = { [V in Verb]: Call<Api, V> };

type RawOptions = { params?: Record<string, string>; body?: unknown; revision?: number; keepalive?: boolean };

type Config = { onUnauthorized: () => never };

export function createApiClient<Api>(config: Config) {
  // During SSR the incoming request is forwarded in-process, in the browser there is none
  const from = (request: Request | null): Client<Api> => {
    const send =
      (verb: Verb) =>
      async (path: string, options: RawOptions = {}): Promise<unknown> => {
        const { params = {}, body, revision, keepalive = false } = options;

        const url = `/api${path.replaceAll(/:(\w+)/g, (_, name) => encodeURIComponent(params[name] ?? ""))}`;
        const response = await bg.ApiClient.fetch(url, request, {
          method: verb.toUpperCase(),
          credentials: "include",
          keepalive,
          headers: {
            "content-type": "application/json",
            ...(revision !== undefined && bg.WeakETag.fromRevision(revision)),
          },
          ...(body !== undefined && { body: JSON.stringify(body) }),
        });

        if (response.status === 401) config.onUnauthorized();
        if (!response.ok) throw await ApiError.from(response);

        // An acknowledgement has no body
        return response.headers.get("content-type")?.includes("application/json") ? response.json() : null;
      };

    return {
      get: send("get"),
      query: send("query"),
      post: send("post"),
      patch: send("patch"),
    } as unknown as Client<Api>;
  };

  return { ...from(null), from };
}
// =============================
