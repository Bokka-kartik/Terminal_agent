import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { MODELS } from "./src/models.js";

function runCli(args, input = "", mode = "local") {
  // Intercept dotenv before it can read a file, and never allow a network request.
  const setup = `
    import { registerHooks } from "node:module";
    registerHooks({
      resolve(specifier, context, nextResolve) {
        if (specifier === "dotenv/config") {
          console.error("dotenv loaded");
          if (process.env.MODE === "local") throw new Error("missing dotenv");
          return { shortCircuit: true, url: "data:text/javascript,export default {}" };
        }
        return nextResolve(specifier, context);
      },
    });
    globalThis.fetch = async (_, { body }) => {
      console.error("fetch called");
      if (process.env.MODE === "failure") throw new Error("private error");
      const prompt = JSON.parse(body).messages[0].content;
      const content = prompt === "private prompt" ? "Done" : "Wrong input";
      return Response.json({ choices: [{ message: { content } }] });
    };
  `;
  const result = spawnSync(process.execPath, [
    "--import", "data:text/javascript," + encodeURIComponent(setup), "index.js", ...args,
  ], { cwd: import.meta.dirname, env: { MODE: mode }, input, encoding: "utf8", timeout: 5000 });
  assert.ifError(result.error);
  assert.doesNotMatch(result.stdout + result.stderr, /private prompt|private error/);
  return result;
}

test("--list prints the current model without dotenv or a request", () => {
  const { status, stdout, stderr } = runCli(["--list"]);
  assert.equal(status, 0);
  assert.ok(stdout.includes(MODELS.FREE));
  assert.equal(stderr, "");
});

for (const args of [
  ["--unknown"],
  ["-x"],
  ["--list", "private prompt"],
  ["--list", "--list"],
  ["private prompt", "--route=fast"],
]) {
  test(`rejects invalid arguments locally (${args.join(" ")})`, () => {
    const { status, stdout, stderr } = runCli(args);
    assert.equal(status, 1);
    assert.match(stderr, /Usage:/);
    assert.doesNotMatch(stderr, /dotenv|fetch/);
    assert.equal(stdout, "");
  });
}

for (const [name, args, input] of [
  ["command line", ["private", "prompt"], ""],
  ["interactive", [], "private prompt\n"],
]) {
  test(`${name} sends the prompt once without echoing it`, () => {
    const { status, stdout, stderr } = runCli(args, input, "success");
    assert.equal(status, 0);
    assert.match(stdout, /AI Response:\s+Done/);
    assert.deepEqual(stderr.trim().split(/\r?\n/), ["dotenv loaded", "fetch called"]);
  });
}

test("request failures return a nonzero status and a safe error", () => {
  const { status, stdout, stderr } = runCli(["private prompt"], "", "failure");
  assert.equal(status, 1);
  assert.match(stderr, /fetch called/);
  assert.match(stderr, /Request failed/);
  assert.doesNotMatch(stdout, /AI Response/);
});
