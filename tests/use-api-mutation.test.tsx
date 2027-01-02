import { describe, expect, jest, test } from "bun:test";
import type { ClientResponse } from "hono/client";
import { renderToStaticMarkup } from "react-dom/server";
import { useApiMutation } from "../web/hooks/use-api-mutation";

type Options = Parameters<typeof useApiMutation<ClientResponse<unknown>>>[0];

const form = {} as HTMLFormElement;

function setup(options: Options) {
  const mutations: Array<ReturnType<typeof useApiMutation>> = [];

  const Harness = () => {
    mutations.push(useApiMutation(options));
    return null;
  };
  renderToStaticMarkup(<Harness />);

  const [mutation] = mutations;
  if (!mutation) throw new Error("Expected a mutation");
  return mutation;
}

describe("useApiMutation", () => {
  test("success - passes the response and the form", async () => {
    const response = Response.json({ id: "id" }) as unknown as ClientResponse<unknown>;
    const onSuccess = jest.fn();
    const onError = jest.fn();

    await setup({ perform: async () => response, onSuccess, onError }).mutate(form);

    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(onSuccess.mock.calls[0]?.[0]).toBe(response);
    expect(onSuccess.mock.calls[0]?.[1].form).toBe(form);
    expect(onError).not.toHaveBeenCalled();
  });

  test("rejection - passes the form to onError only", async () => {
    const response = Response.json({ message: "" }, { status: 400 }) as unknown as ClientResponse<unknown>;
    const onSuccess = jest.fn();
    const onError = jest.fn();

    await setup({ perform: async () => response, onSuccess, onError }).mutate(form);

    expect(onSuccess).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0]?.[1].form).toBe(form);
  });

  test("rejection - passes the status and the code", async () => {
    const response = Response.json(
      { message: "source.url.is.unique" },
      { status: 403 },
    ) as unknown as ClientResponse<unknown>;
    const onError = jest.fn();

    await setup({ perform: async () => response, onError }).mutate();

    expect(onError.mock.calls[0]?.[0]).toMatchObject({ status: 403, code: "source.url.is.unique" });
  });

  test("rejection - no body", async () => {
    const response = new Response(null, { status: 500 }) as unknown as ClientResponse<unknown>;
    const onError = jest.fn();

    await setup({ perform: async () => response, onError }).mutate();

    expect(onError.mock.calls[0]?.[0]).toMatchObject({ status: 500, code: null });
  });
});
