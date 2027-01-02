import * as bg from "@bgord/bun";
import type * as tools from "@bgord/tools";
import type { Handler, TypedResponse } from "hono";
import type { BlankInput, ExtractSchema, ParamKeys } from "hono/types";
import type { ClientErrorStatusCode, ServerErrorStatusCode } from "hono/utils/http-status";
import type { JSONParsed } from "hono/utils/types";
import * as v from "valibot";
import type * as infra from "+infra";

// Contract =====================
type Precondition<Header, Revision> = {
  // Phantom, the header a client has to send
  readonly header?: Header;
  read(context: bg.RequestContext): Revision;
};

export const WeakETag: Precondition<{ "if-match": string }, tools.Revision> = {
  read: (context) => context.middleware.revision.fromWeakETag(),
};

export type EndpointContract = {
  params?: v.ObjectEntries;
  body?: v.ObjectEntries;
  revision?: Precondition<any, any>;
  // Codes a client is expected to explain, any endpoint can be rejected with others
  rejects?: ReadonlyArray<string>;
};

declare const undeclared: unique symbol;

// A code outside of the contract, like a failed validation or a server error
export type UndeclaredRejection = string & { readonly [undeclared]: true };

type Rejection<Contract extends EndpointContract> =
  (Contract["rejects"] extends ReadonlyArray<infer Code extends string> ? Code : never) | UndeclaredRejection;

type Parsed<Fields> = Fields extends v.ObjectEntries
  ? v.InferOutput<v.ObjectSchema<Fields, undefined>>
  : unknown;

type EndpointRequest<Contract extends EndpointContract> = {
  readonly params: Parsed<Contract["params"]>;
  readonly body: Parsed<Contract["body"]>;
  readonly revision: Contract["revision"] extends Precondition<any, infer Revision> ? Revision : never;
  readonly identity: bg.RequestContext["identity"];
  readonly middleware: bg.RequestContext["middleware"];
};
// =============================

// Response =====================
declare const output: unique symbol;

// A plain Response is not assignable, the functions below are the only way to get one
interface EndpointResponse<Output> extends Response {
  readonly [output]: Output;
}

export function respond<Output>(value: Output): EndpointResponse<Output> {
  return Response.json(value) as EndpointResponse<Output>;
}

export function acknowledge(): EndpointResponse<void> {
  return new Response() as EndpointResponse<void>;
}

export function notFound(message: string): EndpointResponse<never> {
  return Response.json({ message }, { status: 404 }) as EndpointResponse<never>;
}
// =============================

// Endpoint =====================
declare const contract: unique symbol;

export interface TypedEndpoint<Contract extends EndpointContract, Output> extends bg.EndpointPort {
  readonly [contract]?: [Contract, Output];
}

// Parsing field by field keeps the error codes of value objects for missing fields
function parse(fields: v.ObjectEntries, raw: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(fields).map(([name, schema]) => [name, v.parse(schema, raw[name])]),
  );
}

export function endpoint<const Contract extends EndpointContract, Output>(
  definition: Contract,
  handle: (request: EndpointRequest<Contract>) => Promise<EndpointResponse<Output>>,
): TypedEndpoint<Contract, Output> {
  return async (context: bg.RequestContext) => {
    const params = definition.params ? parse(definition.params, context.request.params()) : {};
    const body = definition.body ? parse(definition.body, await context.request.json()) : {};
    const revision = definition.revision?.read(context);

    return handle({
      params,
      body,
      revision,
      identity: context.identity,
      middleware: context.middleware,
    } as EndpointRequest<Contract>);
  };
}
// =============================

// Hono =========================
type HonoInput<Contract extends EndpointContract> = (Contract["params"] extends v.ObjectEntries
  ? { param: { [Name in keyof Contract["params"]]: string } }
  : BlankInput) &
  (Contract["body"] extends v.ObjectEntries
    ? { json: v.InferInput<v.ObjectSchema<Contract["body"], undefined>> }
    : BlankInput) &
  (Contract["revision"] extends Precondition<infer Header, any> ? { header: Header } : BlankInput);

type HonoOutput<Contract extends EndpointContract, Output> =
  | ([Output] extends [void]
      ? TypedResponse<null, 200, "body">
      : TypedResponse<JSONParsed<Output>, 200, "json">)
  | TypedResponse<{ message: Rejection<Contract> }, ClientErrorStatusCode | ServerErrorStatusCode, "json">;

export class TypedEndpointHonoAdapter {
  static adapt<Contract extends EndpointContract, Output>(endpoint: TypedEndpoint<Contract, Output>) {
    return bg.EndpointHonoAdapter.adapt(endpoint) as unknown as Handler<
      infra.Config,
      any,
      { in: HonoInput<Contract>; out: HonoInput<Contract> },
      Promise<HonoOutput<Contract, Output>>
    >;
  }
}

type ParamsDiffer<Path, Input> = Input extends { param: infer Params }
  ? [Exclude<keyof Params, ParamKeys<Path>> | Exclude<ParamKeys<Path>, keyof Params>] extends [never]
    ? false
    : true
  : false;

type MismatchedPaths<Schema> = {
  [Path in keyof Schema]: true extends {
    [Method in keyof Schema[Path]]: Schema[Path][Method] extends { input: infer Input }
      ? ParamsDiffer<Path, Input>
      : false;
  }[keyof Schema[Path]]
    ? Path
    : never;
}[keyof Schema];

type Consistent<Server> = [MismatchedPaths<ExtractSchema<Server>>] extends [never]
  ? unknown
  : { mismatch: MismatchedPaths<ExtractSchema<Server>> };

// An endpoint mounted under a path with other params than its contract fails here, the error names the path
export type ApiContract<Server extends Consistent<Server>> = Server;
// =============================
