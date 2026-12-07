/* =========================================================================
   DECISION ENGINE — generic, environment-agnostic

   Ported from the original vanilla-JS engine.js (itself ported from
   coherenceEngine.ts / readinessEngine.ts / coherenceLabel.ts /
   explanation.ts). Same math, same rule semantics, same thresholds —
   this is a plain ES module now instead of a `window.Vynqe` namespace,
   but the pipeline is unchanged:

     INPUTS -> NORMALIZE -> CHECK HARD RULES -> DIMENSION SCORES ->
     COHERENCE -> READINESS -> ACTION -> EXPLANATION

   A "RuleConfig" here is a plain object:
     { environment, score(inputs), deriveSignals(inputs)?, hardStopRules,
       softRules, thresholds:{ready,review}, decide(inputs,coherence,readiness) }
========================================================================= */

import { evaluateManualChecklist } from './manualRulebook.js';

/* ---------------------------------------------------------------------
   COHERENCE LABEL — 90-100 HIGH, 75-89 COHERENT, 60-74 DEGRADED, <60 BROKEN.
------------------------------------------------------------------------ */
export function coherenceLabel(score) {
  if (score >= 90) return 'HIGH COHERENCE';
  if (score >= 75) return 'COHERENT';
  if (score >= 60) return 'DEGRADED';
  return 'BROKEN';
}

/* ---------------------------------------------------------------------
   READINESS ENGINE
------------------------------------------------------------------------ */

/** Returns true if a rule's condition is violated (i.e. the rule "fails"/triggers). */
export function ruleFails(rule, signals) {
  const value = signals[rule.signal];

  switch (rule.operator) {
    case '<':
      return typeof value === 'number' && rule.threshold !== undefined && value < rule.threshold;
    case '<=':
      return typeof value === 'number' && rule.threshold !== undefined && value <= rule.threshold;
    case '>':
      return typeof value === 'number' && rule.threshold !== undefined && value > rule.threshold;
    case '>=':
      return typeof value === 'number' && rule.threshold !== undefined && value >= rule.threshold;
    case '===':
      return rule.expected !== undefined && value === rule.expected;
    case '!==':
      return rule.expected !== undefined && value !== rule.expected;
    default:
      return false;
  }
}

/** Evaluates hard-stop rules against a normalized signal map. First hit wins. */
export function checkHardStops(signals, hardStopRules) {
  for (const rule of hardStopRules) {
    if (ruleFails(rule, signals)) return { hit: true, rule };
  }
  return { hit: false };
}

/**
 * Readiness gates:
 *   hard stop hit                  -> blockedLabel (NOT_READY or BLOCKED)
 *   coherence >= thresholds.ready  -> READY
 *   coherence >= thresholds.review -> REVIEW
 *   else                           -> NOT_READY
 */
export function determineReadiness(coherence, hardStopHit, thresholds, blockedLabel) {
  if (hardStopHit) return blockedLabel;
  if (coherence >= thresholds.ready) return 'READY';
  if (coherence >= thresholds.review) return 'REVIEW';
  return 'NOT_READY';
}

function describePass(rule) {
  switch (rule.operator) {
    case '<':
      return `${rule.signal} >= ${rule.threshold}`;
    case '<=':
      return `${rule.signal} > ${rule.threshold}`;
    case '>':
      return `${rule.signal} <= ${rule.threshold}`;
    case '>=':
      return `${rule.signal} < ${rule.threshold}`;
    default:
      return `${rule.signal} passes`;
  }
}

/** Builds the "View decision trace" rows for every soft rule, in order. */
export function buildTrace(signals, rules) {
  return rules.map((rule) => {
    const failed = ruleFails(rule, signals);
    return {
      ruleId: rule.id,
      passed: !failed,
      signal: rule.signal,
      description: failed ? rule.reason : describePass(rule),
    };
  });
}

/* ---------------------------------------------------------------------
   EXPLANATION — generic "Why?" panel builder.
   Dimension score bands: >=85 pass, 60-84 warning, <60 fail.
------------------------------------------------------------------------ */
export function defaultExplanation(dims, trace) {
  const entries = [];

  for (const d of dims) {
    if (d.score >= 85) {
      entries.push({ status: 'pass', text: `${d.label} is aligned (${Math.round(d.score)})` });
    } else if (d.score >= 60) {
      entries.push({ status: 'warning', text: `${d.label} is degraded (${Math.round(d.score)})` });
    } else {
      entries.push({ status: 'fail', text: `${d.label} is insufficient (${Math.round(d.score)})` });
    }
  }

  for (const t of trace) {
    if (!t.passed) entries.push({ status: 'fail', text: t.description });
  }

  return entries;
}

/* ---------------------------------------------------------------------
   FLATTEN SIGNALS — typed inputs object -> plain signal map
------------------------------------------------------------------------ */
function flattenSignals(inputs) {
  const out = {};
  for (const [k, v] of Object.entries(inputs)) {
    if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') out[k] = v;
  }
  return out;
}

/* ---------------------------------------------------------------------
   EVALUATE DECISION — the single generic function both RTB and x402
   run through. Deterministic, synchronous, no side effects.
------------------------------------------------------------------------ */
export function evaluateDecision(inputs, config, blockedLabel = 'NOT_READY') {
  const start = typeof performance !== 'undefined' ? performance.now() : Date.now();

  // 1. Dimension scores (0-100 each, normalized by the config's score fn)
  const dims = config.score(inputs);

  // 2. Coherence = weighted sum of dimension scores
  const coherenceScore = Math.round(dims.reduce((sum, d) => sum + d.score * d.weight, 0));

  // 3. Hard stops short-circuit readiness regardless of coherence
  const signals = Object.assign({}, flattenSignals(inputs), config.deriveSignals ? config.deriveSignals(inputs) : {});
  const hardStop = checkHardStops(signals, config.hardStopRules);

  // 4. Readiness
  let readiness = determineReadiness(coherenceScore, hardStop.hit, config.thresholds, blockedLabel);

  // 4b. Severity cap: a single high/critical-severity soft-rule failure caps
  // readiness at REVIEW even if the aggregate coherence score still clears
  // the READY bar ("change one signal" behaviour).
  if (!hardStop.hit && readiness === 'READY') {
    const highSeverityBreak = config.softRules.some(
      (rule) => (rule.severity === 'high' || rule.severity === 'critical') && ruleFails(rule, signals)
    );
    if (highSeverityBreak) readiness = 'REVIEW';
  }

  // 5. Action + economic impact
  const decision = config.decide(inputs, coherenceScore, readiness);

  // 6. Trace (soft rules) + explanation
  const trace = buildTrace(signals, config.softRules);
  const failedRules = trace.filter((t) => !t.passed).map((t) => t.description);
  if (hardStop.hit && hardStop.rule) failedRules.unshift(hardStop.rule.reason);

  const explanation = config.explain ? config.explain(inputs, dims, readiness) : defaultExplanation(dims, trace);

  const warnings = explanation.filter((e) => e.status === 'warning').map((e) => e.text);
  const reasons = hardStop.rule ? [hardStop.rule.reason] : failedRules;

  const end = typeof performance !== 'undefined' ? performance.now() : Date.now();

  return {
    coherenceScore,
    coherenceLabel: coherenceLabel(coherenceScore),
    readiness,
    action: decision.action,
    actionLabel: decision.label,
    reasons,
    failedRules,
    warnings,
    economicImpact: decision.economicImpact,
    dimensions: dims,
    trace: hardStop.rule
      ? [{ ruleId: hardStop.rule.id, passed: false, signal: hardStop.rule.signal, description: hardStop.rule.reason }, ...trace]
      : trace,
    explanation,
    evaluationTimeMs: Math.round((end - start) * 100) / 100,
  };
}

/* ---------------------------------------------------------------------
   EVALUATE WITHOUT GOVERNANCE — the "Without Vynqe" path.

   Skips the entire GOVERNANCE pipeline — no dimension scoring, no
   weighted coherence, no readiness gate that can actually block anything.
   It calls the *same* config.decide() every RuleConfig already implements,
   with readiness forced to 'READY' so decide() always takes its "proceed"
   branch — exactly what happens when nothing has the authority to stop
   the transaction. This is intentionally a blanket override with no
   per-rule exceptions on the ENFORCEMENT side: every hard stop is bypassed
   uniformly, because the point of the toggle is to show what "no
   governance layer" means, not a partial safety net.

   What it does NOT skip: the manual rulebook checklist. A real ops team
   without Vynqe wouldn't stare at a blank screen — they'd manually walk
   the raw RTB_M2M_RULES.pdf catalog, rule by rule. `manualRulebook.js`
   simulates exactly that: every raw rule gets a real PASS/FAIL where a
   live signal maps to it, or an honest UNVERIFIED where none does. Crucial
   point: however many of those come back FAIL — including hard-stop
   (validation_rule) entries — nothing here acts on it. The checklist is
   informational, not a gate; the transaction proceeds regardless. That
   gap (found the problem, shipped it anyway) IS the "without Vynqe" story.
------------------------------------------------------------------------ */
export function evaluateWithoutGovernance(inputs, config, rawRules = [], page = 'm2m') {
  const start = typeof performance !== 'undefined' ? performance.now() : Date.now();

  // Force the "proceed" branch of decide() — no scoring, no hard-stop
  // check, no signals derived, no gate. This is the raw, unguarded action.
  const decision = config.decide(inputs, null, 'READY');

  // Manual checklist runs in parallel to the (non-)decision above — see
  // header comment. Uses the SAME config.deriveSignals() the governed path
  // uses, so it's looking at identical raw facts, just without anything
  // enforcing what it finds.
  const manualChecklist = evaluateManualChecklist(inputs, rawRules, page, config.deriveSignals);

  const end = typeof performance !== 'undefined' ? performance.now() : Date.now();

  return {
    bypassed: true,
    readiness: 'BYPASSED',
    coherenceScore: null,
    coherenceLabel: null,
    action: decision.action,
    actionLabel: decision.label,
    reasons: [],
    failedRules: [],
    warnings: [],
    economicImpact: decision.economicImpact,
    dimensions: [],
    trace: [],
    manualChecklist,
    explanation: [],
    evaluationTimeMs: Math.round((end - start) * 100) / 100,
  };
}

/* ---------------------------------------------------------------------
   READINESS -> INVESTOR DISPLAY BUCKET (confirmed mapping)

     READY        -> APPROVED
     CONDITIONAL  -> NEEDS EVALUATION   (dormant: no config currently emits this)
     REVIEW       -> NEEDS EVALUATION
     NOT_READY    -> BLOCKED            (fail-closed)
     BLOCKED      -> BLOCKED            (hard-stop)

   The underlying `readiness` value is preserved everywhere in state/trace;
   this mapping is purely a display-layer lookup, applied only where the
   UI renders the investor-facing badge.
------------------------------------------------------------------------ */
export const READINESS_DISPLAY = {
  READY: { title: 'APPROVED', icon: 'fi-rr-check', cls: 'st-approved', shape: 'circle' },
  CONDITIONAL: { title: 'NEEDS EVALUATION', icon: 'fi-rr-exclamation', cls: 'st-review', shape: 'triangle' },
  REVIEW: { title: 'NEEDS EVALUATION', icon: 'fi-rr-exclamation', cls: 'st-review', shape: 'triangle' },
  NOT_READY: { title: 'BLOCKED', icon: 'fi-rr-cross', cls: 'st-blocked', shape: 'square' },
  BLOCKED: { title: 'BLOCKED', icon: 'fi-rr-cross', cls: 'st-blocked', shape: 'square' },
  // "Without Vynqe" outcome — styled distinctly from APPROVED: the action
  // executed, but nothing verified it. st-bypassed gets its own (amber/red
  // dashed) treatment in Outscreen rather than reusing the green "approved"
  // look, so a visitor can't mistake an unchecked pass for a governed one.
  BYPASSED: { title: 'UNVERIFIED', icon: 'fi-rr-exclamation-triangle', cls: 'st-bypassed', shape: 'triangle' },
};

/* ---------------------------------------------------------------------
   COMPARISON — runs the same inputs through the same config twice
   (before/after) and diffs them.
------------------------------------------------------------------------ */
export function compareDecisions(before, after, config, fieldLabels, blockedLabel) {
  const beforeResult = evaluateDecision(before, config, blockedLabel);
  const afterResult = evaluateDecision(after, config, blockedLabel);

  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  const signalDiffs = [];

  keys.forEach((key) => {
    const label = (fieldLabels && fieldLabels[key]) || key;
    const b = before[key];
    const a = after[key];
    if (typeof b === 'object' || typeof a === 'object') return;
    signalDiffs.push({ label, before: b, after: a, changed: b !== a });
  });

  return {
    before: beforeResult,
    after: afterResult,
    signalDiffs,
    coherenceDelta: afterResult.coherenceScore - beforeResult.coherenceScore,
    readinessChanged: beforeResult.readiness !== afterResult.readiness,
    actionChanged: beforeResult.action !== afterResult.action,
  };
}

/* ---------------------------------------------------------------------
   SIMULATION — runs N synthetic opportunities through the same
   deterministic engine and aggregates results.
------------------------------------------------------------------------ */
function extractPotentialValue(inputs) {
  if (typeof inputs.predictedValueCpm === 'number') return inputs.predictedValueCpm;
  if (typeof inputs.authorized_amount === 'number') return inputs.authorized_amount;
  return 0;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

export function runSimulation(n, baseInputs, config, randomize, blockedLabel) {
  let proceed = 0,
    blocked = 0,
    review = 0;
  let economicExposure = 0,
    economicCommitted = 0;
  let coherenceSum = 0,
    evalTimeSum = 0;

  const readinessBreakdown = { READY: 0, CONDITIONAL: 0, REVIEW: 0, NOT_READY: 0, BLOCKED: 0 };

  for (let i = 0; i < n; i++) {
    const inputs = randomize(baseInputs);
    const result = evaluateDecision(inputs, config, blockedLabel);

    coherenceSum += result.coherenceScore;
    evalTimeSum += result.evaluationTimeMs;
    readinessBreakdown[result.readiness]++;

    const potentialValue = extractPotentialValue(inputs);
    economicExposure += potentialValue;

    if (result.readiness === 'READY' || result.readiness === 'CONDITIONAL') {
      proceed++;
      economicCommitted += potentialValue;
    } else if (result.readiness === 'REVIEW') {
      review++;
    } else {
      blocked++;
    }
  }

  return {
    opportunities: n,
    proceed,
    blocked,
    review,
    economicExposure: round2(economicExposure),
    economicCommitted: round2(economicCommitted),
    economicLeakageAvoided: round2(economicExposure - economicCommitted),
    avgCoherence: round2(coherenceSum / n),
    avgEvaluationTimeMs: round2(evalTimeSum / n),
    readinessBreakdown,
    label: 'Illustrative synthetic simulation. Not real-world benchmark data.',
  };
}