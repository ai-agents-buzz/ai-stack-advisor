#!/usr/bin/env node

/**
 * AI Stack Advisor CLI
 * 
 * Usage:
 *   npx ai-stack-advisor --usecase rag --budget 200 --scale startup
 *   npx ai-stack-advisor --interactive
 */

const { recommend, USE_CASE_PROFILES } = require('../src/recommender');
const readline = require('readline');

// =============================================================================
// FORMATTING
// =============================================================================

const BOLD = '\x1b[1m';
const DIM = '\x1b[2m';
const RESET = '\x1b[0m';
const YELLOW = '\x1b[33m';
const GREEN = '\x1b[32m';
const CYAN = '\x1b[36m';
const WHITE = '\x1b[37m';

function printHeader() {
  console.log(`
${YELLOW}╔══════════════════════════════════════════════════╗
║           ⬡ AI Stack Advisor ⬡                   ║
║     Find your perfect AI agent tech stack        ║
╚══════════════════════════════════════════════════╝${RESET}

  ${DIM}Powered by aiagentsbuzz.com${RESET}
`);
}

function printStack(stack) {
  console.log(`\n${BOLD}${YELLOW}${stack.name}${RESET}`);
  console.log(`${DIM}${stack.description}${RESET}\n`);
  
  // Model
  console.log(`  ${CYAN}LLM Model:${RESET}       ${BOLD}${stack.model.name}${RESET} ${DIM}(${stack.model.provider})${RESET}`);
  console.log(`                   $${stack.model.pricing.input_per_1m_tokens}/$${stack.model.pricing.output_per_1m_tokens} per 1M tokens (in/out)`);
  console.log(`                   Context: ${(stack.model.specs.context_window / 1000)}K tokens`);
  if (stack.model._estimated_monthly_cost) {
    console.log(`                   ${GREEN}~$${stack.model._estimated_monthly_cost}/mo estimated${RESET}`);
  }
  
  // Framework
  console.log(`  ${CYAN}Framework:${RESET}       ${BOLD}${stack.framework.name}${RESET} ${DIM}(${stack.framework.language.join(', ')})${RESET}`);
  console.log(`                   ${stack.framework.features[0]}`);
  console.log(`                   ⭐ ${stack.framework.github_stars?.toLocaleString()} GitHub stars`);
  
  // Vector DB
  if (stack.vectorDb) {
    console.log(`  ${CYAN}Vector DB:${RESET}       ${BOLD}${stack.vectorDb.name}${RESET} ${DIM}(${stack.vectorDb.type})${RESET}`);
    console.log(`                   ${stack.vectorDb.features[0]}`);
    const pricing = stack.vectorDb.pricing.free_tier ? `Free tier: ${stack.vectorDb.pricing.free_tier}` : '';
    if (pricing) console.log(`                   ${GREEN}${pricing}${RESET}`);
  } else {
    console.log(`  ${CYAN}Vector DB:${RESET}       ${DIM}Not required for this use case${RESET}`);
  }
  
  // Hosting
  console.log(`  ${CYAN}Hosting:${RESET}         ${BOLD}${stack.hosting.name}${RESET} ${DIM}(${stack.hosting.type})${RESET}`);
  console.log(`                   ${stack.hosting.features[0]}`);
  
  console.log(`\n  ${DIM}${'─'.repeat(48)}${RESET}`);
}

function printResults(results) {
  console.log(`\n${BOLD}${WHITE}Use Case: ${results.useCase.label}${RESET}`);
  console.log(`${DIM}${results.useCase.description}${RESET}`);
  
  for (const stack of results.stacks) {
    printStack(stack);
  }
  
  // Top picks per layer
  console.log(`\n${BOLD}${YELLOW}Full Rankings${RESET}\n`);
  
  console.log(`${CYAN}Top Models:${RESET}`);
  results.rankings.models.forEach((m, i) => {
    console.log(`  ${i + 1}. ${m.name} ${DIM}(score: ${m._score.toFixed(1)})${RESET}`);
  });
  
  console.log(`\n${CYAN}Top Frameworks:${RESET}`);
  results.rankings.frameworks.forEach((f, i) => {
    console.log(`  ${i + 1}. ${f.name} ${DIM}(score: ${f._score.toFixed(1)})${RESET}`);
  });
  
  console.log(`\n${CYAN}Top Vector DBs:${RESET}`);
  results.rankings.vectorDbs.forEach((v, i) => {
    console.log(`  ${i + 1}. ${v.name} ${DIM}(score: ${v._score.toFixed(1)})${RESET}`);
  });
  
  console.log(`\n${CYAN}Top Hosting:${RESET}`);
  results.rankings.hosting.forEach((h, i) => {
    console.log(`  ${i + 1}. ${h.name} ${DIM}(score: ${h._score.toFixed(1)})${RESET}`);
  });
  
  console.log(`\n${DIM}Explore more at https://aiagentsbuzz.com/tools/stack-advisor${RESET}`);
  console.log(`${DIM}Data last verified: 2026-03-10 | Submit updates: github.com/ai-agents-buzz/ai-stack-advisor${RESET}\n`);
}


// =============================================================================
// INTERACTIVE MODE
// =============================================================================

async function interactive() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  
  const ask = (question) => new Promise(resolve => rl.question(question, resolve));
  
  printHeader();
  
  // Use case
  console.log(`${BOLD}What are you building?${RESET}\n`);
  const useCases = Object.entries(USE_CASE_PROFILES);
  useCases.forEach(([key, profile], i) => {
    console.log(`  ${YELLOW}${i + 1}.${RESET} ${profile.label} ${DIM}— ${profile.description}${RESET}`);
  });
  const ucChoice = await ask(`\n${CYAN}Choose (1-${useCases.length}):${RESET} `);
  const useCase = useCases[parseInt(ucChoice) - 1]?.[0] || 'chatbot';
  
  // Budget
  const budgetStr = await ask(`\n${CYAN}Monthly LLM budget in USD (press Enter to skip):${RESET} `);
  const budget = budgetStr ? parseInt(budgetStr) : null;
  
  // Scale
  console.log(`\n${BOLD}Expected scale?${RESET}`);
  console.log(`  ${YELLOW}1.${RESET} Prototype ${DIM}(< 1K requests/day)${RESET}`);
  console.log(`  ${YELLOW}2.${RESET} Startup ${DIM}(1K-50K requests/day)${RESET}`);
  console.log(`  ${YELLOW}3.${RESET} Enterprise ${DIM}(50K+ requests/day)${RESET}`);
  const scaleChoice = await ask(`\n${CYAN}Choose (1-3):${RESET} `);
  const scale = ['prototype', 'startup', 'enterprise'][parseInt(scaleChoice) - 1] || 'startup';
  
  // Open source
  const osChoice = await ask(`\n${CYAN}Prefer open source? (y/n):${RESET} `);
  const preferOpenSource = osChoice.toLowerCase() === 'y';
  
  // Latency
  console.log(`\n${BOLD}Latency requirement?${RESET}`);
  console.log(`  ${YELLOW}1.${RESET} Real-time ${DIM}(< 500ms first token)${RESET}`);
  console.log(`  ${YELLOW}2.${RESET} Fast ${DIM}(< 2s acceptable)${RESET}`);
  console.log(`  ${YELLOW}3.${RESET} Batch ${DIM}(speed doesn't matter)${RESET}`);
  const latChoice = await ask(`\n${CYAN}Choose (1-3):${RESET} `);
  const latency = ['realtime', 'fast', 'batch'][parseInt(latChoice) - 1] || 'fast';
  
  rl.close();
  
  // Generate recommendations
  const monthlyRequests = scale === 'prototype' ? 5000 : scale === 'startup' ? 100000 : 1000000;
  
  const results = recommend({
    useCase,
    budget,
    monthlyRequests,
    preferOpenSource,
    latency,
    scale,
  });
  
  printResults(results);
}


// =============================================================================
// CLI ARGS MODE
// =============================================================================

function parseArgs() {
  const args = process.argv.slice(2);
  const parsed = {};
  
  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--usecase':
      case '-u':
        parsed.useCase = args[++i];
        break;
      case '--budget':
      case '-b':
        parsed.budget = parseInt(args[++i]);
        break;
      case '--scale':
      case '-s':
        parsed.scale = args[++i];
        break;
      case '--requests':
      case '-r':
        parsed.monthlyRequests = parseInt(args[++i]);
        break;
      case '--open-source':
      case '-o':
        parsed.preferOpenSource = true;
        break;
      case '--latency':
      case '-l':
        parsed.latency = args[++i];
        break;
      case '--language':
        parsed.languages = args[++i].split(',');
        break;
      case '--interactive':
      case '-i':
        parsed._interactive = true;
        break;
      case '--json':
        parsed._json = true;
        break;
      case '--help':
      case '-h':
        printHelp();
        process.exit(0);
    }
  }
  
  return parsed;
}

function printHelp() {
  console.log(`
${BOLD}AI Stack Advisor${RESET} — Find your perfect AI agent tech stack

${BOLD}Usage:${RESET}
  npx ai-stack-advisor --interactive         Interactive mode (recommended)
  npx ai-stack-advisor --usecase rag         Quick recommendation
  npx ai-stack-advisor --usecase chatbot --budget 100 --scale startup

${BOLD}Options:${RESET}
  -i, --interactive    Interactive questionnaire
  -u, --usecase        Use case: chatbot, rag, autonomous_agent, code_assistant,
                       content_generation, data_analysis
  -b, --budget         Monthly budget in USD
  -s, --scale          Scale: prototype, startup, enterprise
  -r, --requests       Expected monthly requests
  -o, --open-source    Prefer open source options
  -l, --latency        Latency: realtime, fast, batch
      --language       Languages: python,javascript,csharp
      --json           Output as JSON
  -h, --help           Show this help

${BOLD}Examples:${RESET}
  npx ai-stack-advisor -u rag -b 200 -s startup
  npx ai-stack-advisor -u autonomous_agent -o --scale enterprise
  npx ai-stack-advisor -u chatbot --budget 50 --json

${DIM}Explore the web version: https://aiagentsbuzz.com/tools/stack-advisor${RESET}
`);
}


// =============================================================================
// MAIN
// =============================================================================

async function main() {
  const args = parseArgs();
  
  if (args._interactive || process.argv.length <= 2) {
    await interactive();
    return;
  }
  
  if (!args.useCase) {
    console.error('Error: --usecase is required. Use --help for options.');
    process.exit(1);
  }
  
  try {
    const results = recommend({
      useCase: args.useCase,
      budget: args.budget || null,
      monthlyRequests: args.monthlyRequests || 10000,
      preferOpenSource: args.preferOpenSource || false,
      latency: args.latency || 'fast',
      scale: args.scale || 'startup',
      languages: args.languages || null,
    });
    
    if (args._json) {
      console.log(JSON.stringify(results, null, 2));
    } else {
      printHeader();
      printResults(results);
    }
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}

main();
