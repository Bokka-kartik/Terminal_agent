# One prompt through milestone 03

[Walkthrough](walkthrough.html) · [System diagram](overview.svg) · Source snapshot [0a4e1d89](https://github.com/Bokka-kartik/Terminal_agent/commit/0a4e1d8918569da4884b1b07c591fab67a698269)

Select a component to inspect its role and source. **Play** follows each transfer and **Pause** holds its position. With reduced motion enabled, follow the highlighted arrow and the sender and recipient named beneath it.

Open `walkthrough.html` locally from a clone or use **Download raw file** on GitHub. The simulation uses fixed examples. It reads no configuration and sends no requests. Choose a path and select any step, use **Step** or toggle **Play** and **Pause**. **Reset** returns to the start of that path. Tab reaches the controls and arrow keys change paths.

## Which program runs?

Each folder has its own entry point. [Milestone 01](../../01-multi-vendor-api/index.js) dispatches to a vendor script. [Milestone 02](../../02-openrouter-api/index.js) accepts a model shortcut or ID through an OpenAI client configured for OpenRouter. The walkthrough starts in [milestone 03](../../03-model-routing/README.md), where the active code uses `fetch` with one model ID. The other folders do not run.

The executable [CLI](../../03-model-routing/index.js) starts at the imports below the commented routing example. It handles `--list` on its own and rejects other argument combinations containing a flag, including `--route=fast`. For a prompt it joins and trims the words. With no text it asks until it receives a nonempty line. Only then does it load `dotenv/config` and call `routePrompt`.

## What reaches the terminal?

- **Answer.** For `node index.js "Reply with Done"`, the [router](../../03-model-routing/src/router.js) sends one user message to OpenRouter with `MODELS.FREE` from [models.js](../../03-model-routing/src/models.js). With a successful response, no provider error and nonblank text in the first choice, the CLI prints the answer under `AI Response`.
- **Bad reply.** The [router tests](../../03-model-routing/src/router.test.js) include HTTP 200 with a completed first choice and an error in a later choice. The router checks all choices and rejects the whole response. The CLI catches the failure, prints a generic message and sets exit code 1. There is no second request or fallback model in this version.
- **List models.** `node index.js --list` prints `openrouter/free` from the local model table and returns before loading configuration. The [CLI tests](../../03-model-routing/index.test.js) intercept configuration loading and network calls to check this early return. They also check one request per prompt and the failure message.

The prompt is illustrative. The reply shapes follow the test fixtures. Relative links follow the current checkout.
