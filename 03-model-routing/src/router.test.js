import assert from "node:assert/strict";
import test from "node:test";
import { routePrompt } from "./router.js";

const completed = { finish_reason: "stop", message: { content: "Done" } };
const partial = { message: { content: "Partial" } };
const error = { code: 429, message: "synthetic private detail", metadata: { provider_name: "Fixture" } };

for (const [name, status, body, expectedError] of [
  ["returns completed text", 200, { choices: [completed] }],
  ["rejects top-level errors", 200, { error, choices: [partial] }, error],
  ["rejects choice errors", 200, { choices: [{ ...partial, error }] }, error],
  ["rejects errors in later choices", 200, { choices: [completed, { error }] }, error],
  ["rejects error finish without details", 200, { choices: [{ ...partial, finish_reason: "error" }] }, null],
  ["preserves rate limit details", 429, { error }, error],
  ["preserves status for an empty body", 429, null, null],
  ["preserves status without details", 429, {}, null],
]) {
  test(name, async (t) => {
    const request = t.mock.method(globalThis, "fetch", async () =>
      body === null ? new Response(null, { status }) : Response.json(body, { status })
    );
    const log = t.mock.method(console, "log", () => {});
    const result = routePrompt("fixture");

    if (expectedError === undefined) {
      assert.equal(await result, "Done");
    } else {
      await assert.rejects(result, (failure) => {
        assert.equal(failure.status, status);
        assert.deepEqual(failure.providerError, expectedError);
        assert.doesNotMatch(failure.message, /Partial|synthetic private detail/);
        return true;
      });
    }

    assert.equal(request.mock.callCount(), 1);
    const output = log.mock.calls.map(call => call.arguments.join(" ")).join("\n");
    assert.doesNotMatch(output, /Partial|synthetic private detail|Bearer/);
  });
}
