/**
 * AI Stack Advisor — Recommendation Engine
 * 
 * Takes user requirements and returns ranked stack recommendations
 * across 4 layers: LLM, Framework, Vector DB, Hosting
 */

const yaml = require('js-yaml');
const fs = require('fs');
const path = require('path');

// =============================================================================
// LOAD DATA
// =============================================================================

function loadData() {
  const dataDir = path.join(__dirname, '..', 'data');
  return {
    models: yaml.load(fs.readFileSync(path.join(dataDir, 'models.yaml'), 'utf8')).models,
    frameworks: yaml.load(fs.readFileSync(path.join(dataDir, 'frameworks.yaml'), 'utf8')).frameworks,
    vectorDbs: yaml.load(fs.readFileSync(path.join(dataDir, 'vector-dbs.yaml'), 'utf8')).vector_dbs,
    hosting: yaml.load(fs.readFileSync(path.join(dataDir, 'hosting.yaml'), 'utf8')).hosting,
  };
}

// =============================================================================
// USE CASE PROFILES
// Defines what matters most for each use case type
// =============================================================================

const USE_CASE_PROFILES = {
  chatbot: {
    label: 'Conversational Chatbot',
    description: 'Customer support, sales, or general-purpose chatbot',
    weights: {
      model: { reasoning: 0.7, speed: 1.0, cost_efficiency: 0.9, code_quality: 0.2, multilingual: 0.5 },
      framework: { learning_curve: 0.8, production_ready: 0.9, multi_agent: 0.3, community_size: 0.7 },
      vectorDb: { ease_of_setup: 0.8, query_speed: 0.9, cost_at_scale: 0.7, scalability: 0.6 },
      hosting: { ease_of_deploy: 0.9, scalability: 0.7, cost_at_scale: 0.8, cold_start: 0.8 },
    },
    needs_vector_db: false,  // optional for chatbots
    needs_gpu: false,
  },

  rag: {
    label: 'RAG Application',
    description: 'Document Q&A, knowledge base, or search-augmented generation',
    weights: {
      model: { reasoning: 0.9, speed: 0.6, cost_efficiency: 0.7, code_quality: 0.3, multilingual: 0.4 },
      framework: { learning_curve: 0.6, production_ready: 0.8, multi_agent: 0.3, community_size: 0.6 },
      vectorDb: { ease_of_setup: 0.6, query_speed: 1.0, cost_at_scale: 0.8, scalability: 0.9 },
      hosting: { ease_of_deploy: 0.7, scalability: 0.9, cost_at_scale: 0.7, cold_start: 0.5 },
    },
    needs_vector_db: true,
    needs_gpu: false,
  },

  autonomous_agent: {
    label: 'Autonomous Agent',
    description: 'Multi-step task completion, research agent, or workflow automation',
    weights: {
      model: { reasoning: 1.0, speed: 0.5, cost_efficiency: 0.6, code_quality: 0.7, multilingual: 0.3 },
      framework: { learning_curve: 0.4, production_ready: 0.7, multi_agent: 1.0, community_size: 0.5 },
      vectorDb: { ease_of_setup: 0.5, query_speed: 0.7, cost_at_scale: 0.6, scalability: 0.7 },
      hosting: { ease_of_deploy: 0.6, scalability: 0.8, cost_at_scale: 0.6, cold_start: 0.4 },
    },
    needs_vector_db: true,
    needs_gpu: false,
  },

  code_assistant: {
    label: 'Code Assistant',
    description: 'Code generation, review, debugging, or documentation',
    weights: {
      model: { reasoning: 0.8, speed: 0.7, cost_efficiency: 0.6, code_quality: 1.0, multilingual: 0.2 },
      framework: { learning_curve: 0.7, production_ready: 0.8, multi_agent: 0.4, community_size: 0.6 },
      vectorDb: { ease_of_setup: 0.7, query_speed: 0.6, cost_at_scale: 0.7, scalability: 0.5 },
      hosting: { ease_of_deploy: 0.8, scalability: 0.6, cost_at_scale: 0.7, cold_start: 0.7 },
    },
    needs_vector_db: false,
    needs_gpu: false,
  },

  content_generation: {
    label: 'Content Generation',
    description: 'Blog posts, marketing copy, social media, or creative writing',
    weights: {
      model: { reasoning: 0.7, speed: 0.8, cost_efficiency: 0.8, code_quality: 0.1, multilingual: 0.7 },
      framework: { learning_curve: 0.9, production_ready: 0.7, multi_agent: 0.5, community_size: 0.6 },
      vectorDb: { ease_of_setup: 0.8, query_speed: 0.5, cost_at_scale: 0.8, scalability: 0.4 },
      hosting: { ease_of_deploy: 0.9, scalability: 0.5, cost_at_scale: 0.8, cold_start: 0.6 },
    },
    needs_vector_db: false,
    needs_gpu: false,
  },

  data_analysis: {
    label: 'Data Analysis Agent',
    description: 'Analyzing spreadsheets, databases, or generating reports',
    weights: {
      model: { reasoning: 1.0, speed: 0.5, cost_efficiency: 0.7, code_quality: 0.9, multilingual: 0.2 },
      framework: { learning_curve: 0.7, production_ready: 0.8, multi_agent: 0.5, community_size: 0.5 },
      vectorDb: { ease_of_setup: 0.6, query_speed: 0.7, cost_at_scale: 0.7, scalability: 0.7 },
      hosting: { ease_of_deploy: 0.7, scalability: 0.7, cost_at_scale: 0.7, cold_start: 0.4 },
    },
    needs_vector_db: false,
    needs_gpu: false,
  },
};


// =============================================================================
// SCORING ENGINE
// =============================================================================

/**
 * Score a single component against weighted criteria
 */
function scoreComponent(component, weights, scoreField = 'scores') {
  const scores = component[scoreField] || component.scores;
  if (!scores || !weights) return 0;
  
  let totalScore = 0;
  let totalWeight = 0;
  
  for (const [criterion, weight] of Object.entries(weights)) {
    if (scores[criterion] !== undefined) {
      totalScore += scores[criterion] * weight;
      totalWeight += weight;
    }
  }
  
  return totalWeight > 0 ? totalScore / totalWeight : 0;
}

/**
 * Apply budget filter to models
 */
function applyBudgetFilter(models, budget, monthlyRequests) {
  if (!budget || !monthlyRequests) return models;
  
  return models.filter(model => {
    // Estimate: avg 500 input tokens + 500 output tokens per request
    const avgInputTokens = 500;
    const avgOutputTokens = 500;
    const monthlyCost = (
      (monthlyRequests * avgInputTokens * model.pricing.input_per_1m_tokens / 1_000_000) +
      (monthlyRequests * avgOutputTokens * model.pricing.output_per_1m_tokens / 1_000_000)
    );
    model._estimated_monthly_cost = Math.round(monthlyCost * 100) / 100;
    return monthlyCost <= budget;
  });
}

/**
 * Apply open source preference filter
 */
function applyOpenSourceFilter(items, preferOpen, typeField = 'type') {
  if (!preferOpen) return items;
  // Boost open source, don't exclude closed
  return items.map(item => ({
    ...item,
    _openBonus: (item[typeField] === 'open' || item.license === 'MIT' || 
                  item.license === 'Apache-2.0') ? 1.5 : 0,
  }));
}


// =============================================================================
// MAIN RECOMMENDATION FUNCTION
// =============================================================================

/**
 * Generate stack recommendations based on user requirements
 * 
 * @param {Object} requirements
 * @param {string} requirements.useCase - One of: chatbot, rag, autonomous_agent, code_assistant, content_generation, data_analysis
 * @param {number} requirements.budget - Monthly budget in USD (optional)
 * @param {number} requirements.monthlyRequests - Expected requests per month (optional)
 * @param {boolean} requirements.preferOpenSource - Prefer open source options
 * @param {string} requirements.latency - 'realtime' | 'fast' | 'batch'
 * @param {string} requirements.scale - 'prototype' | 'startup' | 'enterprise'
 * @param {string[]} requirements.languages - Preferred programming languages
 * 
 * @returns {Object} Ranked recommendations per layer + assembled stacks
 */
function recommend(requirements) {
  const data = loadData();
  const profile = USE_CASE_PROFILES[requirements.useCase];
  
  if (!profile) {
    throw new Error(`Unknown use case: ${requirements.useCase}. Valid options: ${Object.keys(USE_CASE_PROFILES).join(', ')}`);
  }

  // --- Score & rank models ---
  let rankedModels = data.models.map(model => ({
    ...model,
    _score: scoreComponent(model, profile.weights.model),
  }));

  // Budget filter
  if (requirements.budget) {
    rankedModels = applyBudgetFilter(rankedModels, requirements.budget, 
      requirements.monthlyRequests || 10000);
  }

  // Open source boost
  if (requirements.preferOpenSource) {
    rankedModels = rankedModels.map(m => ({
      ...m,
      _score: m._score + (m.type === 'open' ? 1.5 : 0),
    }));
  }

  // Latency boost
  if (requirements.latency === 'realtime') {
    rankedModels = rankedModels.map(m => ({
      ...m,
      _score: m._score + (m.scores.speed >= 9 ? 1.0 : 0),
    }));
  }

  rankedModels.sort((a, b) => b._score - a._score);

  // --- Score & rank frameworks ---
  let rankedFrameworks = data.frameworks.map(fw => ({
    ...fw,
    _score: scoreComponent(fw, profile.weights.framework),
  }));

  // Language filter
  if (requirements.languages && requirements.languages.length > 0) {
    rankedFrameworks = rankedFrameworks.filter(fw => 
      fw.language.some(l => requirements.languages.includes(l))
    );
  }

  // Scale adjustments
  if (requirements.scale === 'enterprise') {
    rankedFrameworks = rankedFrameworks.map(fw => ({
      ...fw,
      _score: fw._score + (fw.scores.production_ready >= 8 ? 1.0 : 0),
    }));
  } else if (requirements.scale === 'prototype') {
    rankedFrameworks = rankedFrameworks.map(fw => ({
      ...fw,
      _score: fw._score + (fw.scores.learning_curve >= 8 ? 1.0 : 0),
    }));
  }

  rankedFrameworks.sort((a, b) => b._score - a._score);

  // --- Score & rank vector DBs ---
  let rankedVectorDbs = data.vectorDbs.map(vdb => ({
    ...vdb,
    _score: scoreComponent(vdb, profile.weights.vectorDb),
  }));

  // Self-host preference
  if (requirements.preferOpenSource) {
    rankedVectorDbs = rankedVectorDbs.map(vdb => ({
      ...vdb,
      _score: vdb._score + (vdb.scores.self_host_option >= 9 ? 1.0 : 0),
    }));
  }

  // Scale adjustments for vector DBs
  if (requirements.scale === 'enterprise') {
    rankedVectorDbs = rankedVectorDbs.map(vdb => ({
      ...vdb,
      _score: vdb._score + (vdb.scores.scalability >= 9 ? 1.0 : 0),
    }));
  } else if (requirements.scale === 'prototype') {
    rankedVectorDbs = rankedVectorDbs.map(vdb => ({
      ...vdb,
      _score: vdb._score + (vdb.scores.ease_of_setup >= 9 ? 1.0 : 0),
    }));
  }

  rankedVectorDbs.sort((a, b) => b._score - a._score);

  // --- Score & rank hosting ---
  let rankedHosting = data.hosting.map(h => ({
    ...h,
    _score: scoreComponent(h, profile.weights.hosting),
  }));

  // Filter hosting by model compatibility
  const topModelId = rankedModels[0]?.id;
  if (topModelId) {
    rankedHosting = rankedHosting.map(h => ({
      ...h,
      _score: h._score + (h.compatible_models?.includes(topModelId) ? 1.5 : -0.5),
    }));
  }

  // GPU need (open source models)
  const topModelType = rankedModels[0]?.type;
  if (topModelType === 'open') {
    rankedHosting = rankedHosting.map(h => ({
      ...h,
      _score: h._score + (h.scores.gpu_access >= 8 ? 2.0 : 0),
    }));
  }

  rankedHosting.sort((a, b) => b._score - a._score);

  // --- Assemble Stacks ---
  const stacks = [
    {
      name: '⚡ Recommended Stack',
      description: 'Best overall fit for your requirements',
      model: rankedModels[0],
      framework: rankedFrameworks[0],
      vectorDb: profile.needs_vector_db ? rankedVectorDbs[0] : null,
      hosting: rankedHosting[0],
    },
    {
      name: '💰 Budget Stack',
      description: 'Lowest cost while meeting requirements',
      model: [...rankedModels].sort((a, b) => 
        (a.pricing.input_per_1m_tokens + a.pricing.output_per_1m_tokens) - 
        (b.pricing.input_per_1m_tokens + b.pricing.output_per_1m_tokens)
      )[0],
      framework: rankedFrameworks.find(fw => fw.pricing === 'free') || rankedFrameworks[0],
      vectorDb: profile.needs_vector_db 
        ? [...rankedVectorDbs].sort((a, b) => b.scores.cost_at_scale - a.scores.cost_at_scale)[0] 
        : null,
      hosting: [...rankedHosting].sort((a, b) => b.scores.cost_at_scale - a.scores.cost_at_scale)[0],
    },
    {
      name: '🏢 Enterprise Stack',
      description: 'Maximum reliability, security, and scale',
      model: rankedModels.find(m => m.type === 'closed' && m.scores.reasoning >= 9) || rankedModels[0],
      framework: [...rankedFrameworks].sort((a, b) => b.scores.production_ready - a.scores.production_ready)[0],
      vectorDb: profile.needs_vector_db 
        ? [...rankedVectorDbs].sort((a, b) => b.scores.scalability - a.scores.scalability)[0] 
        : null,
      hosting: [...rankedHosting].sort((a, b) => b.scores.enterprise_ready - a.scores.enterprise_ready)[0],
    },
  ];

  return {
    useCase: profile,
    requirements,
    stacks,
    rankings: {
      models: rankedModels.slice(0, 5),
      frameworks: rankedFrameworks.slice(0, 5),
      vectorDbs: rankedVectorDbs.slice(0, 5),
      hosting: rankedHosting.slice(0, 5),
    },
  };
}


// =============================================================================
// EXPORTS
// =============================================================================

module.exports = {
  recommend,
  loadData,
  USE_CASE_PROFILES,
  scoreComponent,
};
