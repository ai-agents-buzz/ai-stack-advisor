# Contributing to AI Stack Advisor

First off — thank you! This project depends on community contributions to keep data accurate and add new components.

## The Easiest Way to Contribute

### Update Pricing or Specs

LLM pricing changes frequently. If you notice outdated numbers:

1. Open the relevant file in `/data/` (e.g., `models.yaml`)
2. Update the pricing or specs
3. Update the `Last verified` date at the top of the file
4. Submit a PR with a link to the source (pricing page, changelog, etc.)

That's it. Takes 5 minutes and helps thousands of developers.

### Add a New Component

Want to add a new model, framework, vector DB, or hosting platform?

1. Open the relevant YAML file in `/data/`
2. Copy an existing entry as a template
3. Fill in all fields — don't skip the scores
4. Add a brief explanation of your scoring rationale in the PR description

**Scoring guidelines:**
- Scores are 1-10 (integers only)
- Base scores on documentation, benchmarks, and real-world usage
- Explain any score of 9-10 or 1-2 in your PR (these are strong claims)
- When in doubt, check how similar components are scored for calibration

### Add a New Use Case

Use case profiles live in `src/recommender.js` under `USE_CASE_PROFILES`. To add one:

1. Define the use case with a label and description
2. Set weights (0.0 to 1.0) for each scoring dimension per layer
3. Specify if vector DB is needed
4. Test with `npx ai-stack-advisor --usecase your_new_case`
5. Include example output in your PR

## Code Contributions

### Setup

```bash
git clone https://github.com/ai-agents-buzz/ai-stack-advisor.git
cd ai-stack-advisor
npm install
npm start  # runs interactive CLI
```

### Project Structure

```
data/         → YAML data files (most contributions go here)
src/          → Core logic (recommender engine)
cli/          → Terminal interface
web/          → React UI (help wanted!)
tests/        → Test files
```

### Guidelines

- Keep it simple — this tool should be understandable by reading the code
- No external APIs required — all data is local YAML
- All recommendations must be deterministic (same input = same output)
- PRs should include a description of what changed and why

## What We Need Help With

- **Keeping pricing current** — especially LLM pricing (changes monthly)
- **Web UI** — React-based interface for the web version
- **More use cases** — customer support, voice agents, image analysis, etc.
- **Benchmark data** — real-world latency and throughput numbers
- **Translations** — CLI output in other languages
- **Testing** — unit tests for the recommendation engine

## Code of Conduct

Be helpful, be kind, be accurate. That's it.
