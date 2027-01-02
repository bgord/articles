import { describe, expect, jest, spyOn, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { api } from "../web/api";
import { useApiCall } from "../web/hooks/use-api-call";

const form = {} as HTMLFormElement;

function setup(onSuccess: jest.Mock, onError: jest.Mock) {
  const calls: Array<ReturnType<typeof useApiCall>> = [];

  const Harness = () => {
    calls.push(
      useApiCall({ perform: () => api.post("/sources/add", { body: { url: "" } }), onSuccess, onError }),
    );
    return null;
  };
  renderToStaticMarkup(<Harness />);

  const [call] = calls;
  if (!call) throw new Error("Expected a call");
  return call;
}

describe("useApiCall", () => {
  test("success - passes the output and the form", async () => {
    using _ = spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ id: "id" }));
    const onSuccess = jest.fn();
    const onError = jest.fn();

    await setup(onSuccess, onError).mutate(form);

    expect(onSuccess).toHaveBeenCalledWith({ id: "id" }, { form });
    expect(onError).not.toHaveBeenCalled();
  });

  test("rejection - passes the error and the form to onError only", async () => {
    using _ = spyOn(globalThis, "fetch").mockResolvedValue(
      Response.json({ message: "source.url.is.unique" }, { status: 403 }),
    );
    const onSuccess = jest.fn();
    const onError = jest.fn();

    await setup(onSuccess, onError).mutate(form);

    expect(onSuccess).not.toHaveBeenCalled();
    expect(onError.mock.calls[0]?.[0]).toMatchObject({ status: 403, code: "source.url.is.unique" });
    expect(onError.mock.calls[0]?.[1].form).toBe(form);
  });
});
