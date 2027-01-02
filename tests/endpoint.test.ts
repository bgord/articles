import { describe, expect, test } from "bun:test";
import { Hono } from "hono";
import * as v from "valibot";
import { HTTP } from "+app";
import type * as infra from "+infra";

describe("endpoint", () => {
  test("contract - params match the path", () => {
    const article = HTTP.TypedEndpointHonoAdapter.adapt(
      HTTP.endpoint({ params: { articleId: v.string() } }, async () => HTTP.acknowledge()),
    );
    const matching = new Hono<infra.Config>().get("/:articleId/read", article);
    const different = new Hono<infra.Config>().get("/:sourceId/read", article);
    const missing = new Hono<infra.Config>().get("/read", article);

    // The typecheck is the assertion
    const contracts = [
      matching satisfies HTTP.ApiContract<typeof matching>,
      // @ts-expect-error different param
      different satisfies HTTP.ApiContract<typeof different>,
      // @ts-expect-error missing param
      missing satisfies HTTP.ApiContract<typeof missing>,
    ];

    expect(contracts.length).toEqual(3);
  });

  // Never called, the typecheck is the assertion
  test("contract", () => {
    const violations = () => [
      // @ts-expect-error plain Response carries no type
      HTTP.endpoint({}, async () => Response.json({ id: "" })),
      // @ts-expect-error field outside of the contract
      HTTP.endpoint({}, async ({ body }) => HTTP.respond({ id: body.id })),
    ];

    expect(violations).toBeFunction();
  });
});
