# ⬡ AI Stack Advisor

**Find the perfect tech stack for your AI agent in 30 seconds.**

Stop Googling "best LLM for RAG" at 2am. Answer 5 questions, get a complete stack recommendation — model, framework, vector DB, and hosting — tailored to your use case, budget, and scale.

[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![npm version](https://img.shields.io/npm/v/ai-stack-advisor.svg)](https://www.npmjs.com/package/ai-stack-advisor)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](CONTRIBUTING.md)

**[Try the Web Version →](https://aiagentsbuzz.com/tools/stack-advisor)** | **[Browse AI Agents →](https://aiagentsbuzz.com)**

---

## Why This Exists

Building an AI agent means making 4 decisions before writing a single line of code:

1. **Which model?** GPT-4o vs Claude vs Gemini vs open source — pricing changes weekly
2. **Which framework?** LangChain vs CrewAI vs LlamaIndex vs 5 others
3. **Which vector DB?** Pinecone vs Chroma vs pgvector — all claim to be "the best"
4. **Where to host?** Vercel vs AWS Bedrock vs self-hosted GPUs

Each decision has 7-10 options. That's 2,400+ possible combinations. This tool narrows it to 3.

## Quick Start

```bash
# Interactive mode (recommended)
npx ai-stack-advisor

# One-liner
npx ai-stack-advisor --usecase rag --budget 200 --scale startup

# Install globally
npm install -g ai-stack-advisor
ai-stack-advisor --interactive
```

## What You Get

```
╔══════════════════════════════════════════════════╗
║           ⬡ AI Stack Advisor ⬡                   ║
╚══════════════════════════════════════════════════╝

Use Case: RAG Application

⚡ Recommended Stack
  LLM Model:       Claude 4 Sonnet (Anthropic)
                    $3.00/$15.00 per 1M tokens (in/out)
                    Context: 200K tokens
  Framework:        LlamaIndex (python, javascript)
                    purpose-built for RAG
                    ⭐ 37,000 GitHub stars
  Vector DB:        Qdrant (self_hosted_or_managed)
                    rust-based high performance
                    Free tier: 1GB cluster (cloud) or unlimited self-hosted
  Hosting:          Vercel AI SDK (serverless)
                    one-click deployment from git

💰 Budget Stack
  ...

🏢 Enterprise Stack
  ...
```

## Use Cases

| Use Case | Example | What It Optimizes For |
|----------|---------|----------------------|
| `chatbot` | Customer support bot | Speed, cost efficiency, ease of setup |
| `rag` | Document Q&A system | Retrieval quality, context handling |
| `autonomous_agent` | Research automation | Reasoning, multi-agent, tool use |
| `code_assistant` | Code review bot | Code quality, function calling |
| `content_generation` | Blog writer | Writing quality, multilingual |
| `data_analysis` | Report generator | Reasoning, code execution |

## CLI Options

```
-i, --interactive    Interactive questionnaire (default)
-u, --usecase        chatbot | rag | autonomous_agent | code_assistant |
                     content_generation | data_analysis
-b, --budget         Monthly budget in USD
-s, --scale          prototype | startup | enterprise
-r, --requests       Expected monthly requests
-o, --open-source    Prefer open source options
-l, --latency        realtime | fast | batch
    --language       Filter frameworks: python,javascript,csharp
    --json           Output as JSON (for piping to other tools)
```

## Use as a Library

```javascript
const { recommend } = require('ai-stack-advisor');

const results = recommend({
  useCase: 'rag',
  budget: 200,
  monthlyRequests: 50000,
  preferOpenSource: true,
  latency: 'fast',
  scale: 'startup',
});

console.log(results.stacks[0].model.name);     // "Llama 3.3 70B"
console.log(results.stacks[0].framework.name);  // "LlamaIndex"
console.log(results.stacks[0].vectorDb.name);   // "Qdrant"
console.log(results.stacks[0].hosting.name);    // "Together AI"
```

## What's Inside

```
ai-stack-advisor/
├── data/
│   ├── models.yaml          # 10 LLMs with pricing & benchmarks
│   ├── frameworks.yaml      # 8 agent frameworks compared
│   ├── vector-dbs.yaml      # 7 vector databases rated
│   └── hosting.yaml         # 7 hosting platforms scored
├── src/
│   └── recommender.js       # Scoring & recommendation engine
├── cli/
│   └── index.js             # Terminal interface
└── web/                     # React UI (coming soon)
```

### The Data

All data lives in readable YAML files. Every component is scored 1-10 across multiple dimensions. The recommendation engine weights these scores based on your use case profile.

**Models tracked:** GPT-4o, GPT-4o Mini, Claude 4 Sonnet, Claude 4.5 Haiku, Gemini 2.5 Pro, Gemini 2.0 Flash, Llama 3.3 70B, Mistral Large, DeepSeek V3, Command R+

**Frameworks tracked:** LangChain, LlamaIndex, CrewAI, AutoGen, Semantic Kernel, Haystack, Dify, n8n

**Vector DBs tracked:** Pinecone, Chroma, Qdrant, Weaviate, pgvector, Milvus, FAISS

**Hosting tracked:** Vercel AI, AWS Bedrock, Google Vertex AI, Azure AI Studio, Replicate, Together AI, Modal

### How Scoring Works

Each use case has a **weight profile** that defines what matters most. For example, a RAG application weighs `query_speed` and `reasoning` heavily, while a chatbot prioritizes `speed` and `cost_efficiency`.

Components are scored against these weights, filtered by your constraints (budget, language, scale), and assembled into compatible stacks. No AI black box — just transparent, weighted scoring you can inspect and modify.

## Contributing

**This project lives and dies by community data.** If you notice outdated pricing, a missing framework, or incorrect benchmarks — please open a PR. The YAML data files are designed to be human-readable and easy to edit.

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

### Quick Contribution Ideas

- 🔄 **Update pricing** — LLM pricing changes frequently
- ➕ **Add a component** — New model, framework, or vector DB
- 🐛 **Fix a score** — Disagree with a rating? Make your case
- 🌍 **Add a use case** — New use case profile with weights
- 🖥️ **Build the web UI** — React components for the web version

## Roadmap

- [x] Core recommendation engine
- [x] CLI with interactive mode
- [x] 4 layers: LLM, Framework, Vector DB, Hosting
- [ ] Web UI (React)
- [ ] Layer 5: Observability/Monitoring (LangSmith, Helicone, Langfuse)
- [ ] Layer 6: Memory/State (Redis, Zep, Mem0)
- [ ] Cost calculator integration
- [ ] Exportable stack cards (shareable images)
- [ ] Community benchmark submissions
- [ ] Automated pricing verification

## Related Tools

- **[AI Agent Directory](https://aiagentsbuzz.com)** — Browse and compare 100+ AI agents
- **[AI API Cost Calculator](https://aiagentsbuzz.com/tools/ai-cost-calculator/)** — Estimate your monthly AI API spend
- **[Build vs Buy Calculator](https://aiagentsbuzz.com/tools/build-vs-buy-calculator/)** — Should you build or buy your AI solution?

## License

MIT — use it however you want. See [LICENSE](LICENSE) for details.

---

<p align="center">
  Built by <a href="https://aiagentsbuzz.com">AI Agents Buzz</a> ⬡
</p>
