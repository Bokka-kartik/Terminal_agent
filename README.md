# Terminal Agent 🚀

A structured, progressive roadmap for building AI terminal agents and CLI tools from scratch using Node.js.

Each folder is a self-contained, independent project representing a milestone in the learning path.

---

## Projects Directory

| Milestone | Project Folder | Description | Status |
|---|---|---|---|
| **01** | [`01-multi-vendor-api`](./01-multi-vendor-api) | Direct API connections with official SDKs for Gemini, Claude, and OpenAI. | ✅ Completed |
| **02** | [`02-openrouter-api`](./02-openrouter-api) | Unified multi-model gateway with OpenRouter & OpenAI SDK (Claude, Llama, DeepSeek, Gemini). | ✅ Completed |
| **03** | [`03-model-routing`](./03-model-routing) | Select models and configure automatic routing with fallback models. | 🚧 Scaffolded |
| **04** | `04-function-calling-agent` | Tool calling, executing terminal commands, and reading local files. | ⏳ Upcoming |
| **05** | `05-mcp-agent` | Model Context Protocol (MCP) client and server integration. | ⏳ Upcoming |

---

## How milestone 03 handles a prompt

Follow a question through `03-model-routing`. See why `--list` stays local and why even an HTTP 200 response can end in an error.

![Milestone 03 handles model listings and invalid flags locally. A prompt goes to OpenRouter once. The router checks the reply before the CLI prints an answer or reports a failure.](docs/architecture/overview.svg)

[Interactive walkthrough](docs/architecture/walkthrough.html) · [Architecture notes and source](docs/architecture/README.md)

Open `walkthrough.html` locally in a browser. On GitHub, use **Download raw file** first. The simulation works offline without Node.js or an API key.

---

## Getting Started

Each project folder has its own dependencies and configuration:

```bash
# Project 1: Multi-Vendor SDKs
cd 01-multi-vendor-api
npm install
node index.js

# Project 2: OpenRouter Gateway
cd 02-openrouter-api
npm install
node index.js

# Project 3: Model selection and routing
cd ../03-model-routing
npm install
node index.js
```

Each app greets you and asks what you need help with. You can also pass a prompt as a command-line argument.

Refer to the individual `README.md` inside each subfolder for detailed setup instructions.
