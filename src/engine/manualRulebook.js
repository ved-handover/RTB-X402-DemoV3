/* =========================================================================
   MANUAL RULEBOOK ENGINE — the "Without Vynqe" checklist.

   This is what runs instead of the governed decisionEngine when the header
   toggle is off. It is NOT a lighter version of governance — there's no
   coherence score, no weighting, no hard-stop gate that can actually block
   anything (see evaluateWithoutGovernance in decisionEngine.js — the
   transaction always proceeds regardless of what's found here). What this
   *does* do is walk the full raw rule catalog (rawRules/rtbRules.js /
   m2mRules.js) one rule at a time and give each one a real verdict:

     PASS        - a live input signal maps to this rule and satisfies it
     FAIL        - a live input signal maps to this rule and violates it
     UNVERIFIED  - no signal in the current input schema corresponds to
                   this rule, so a manual reviewer would have nothing to
                   check it against (nothing invented, nothing guessed)

   This is deterministic and re-run-safe: same inputs always produce the
   same verdicts, because every verdict is either a direct signal
   comparison or a fixed "no mapping exists" result. Nothing here is
   random.

   M2M resolution: every m2mRules.js entry now carries a `signal` field
   that is an exact key into the M2M input schema (m2mConfig.js) — the
   same signal names used by M2M_HARD_STOPS / M2M_SOFT_RULES on the
   governed path. So the M2M checklist resolves by direct lookup rather
   than keyword matching: `inputs[rule.signal]`. A boolean signal PASSes
   when true and FAILs when false; if the named signal isn't present in
   the current inputs at all, the row is honestly UNVERIFIED rather than
   guessed at.

   RTB resolution is unchanged: RTB's raw catalog (rtbRules.js) predates
   this direct-signal convention, so it still resolves via the keyword ->
   resolver table below, exactly as before.
========================================================================= */

function flattenSignals(inputs) {
  const out = {};
  for (const [k, v] of Object.entries(inputs)) {
    if (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') out[k] = v;
  }
  return out;
}

/**
 * Ordered keyword -> resolver tables for RTB. First matching pattern
 * (tested against the rule's name + description) wins. Each resolver
 * returns `true` (compliant) or `false` (violated) using only signals
 * that already exist in rtbConfig.js — nothing new is introduced.
 */
const RTB_RESOLVERS = [
  [/budget|balance|funding|allocation|pacing/i, (s) => s.budgetRemaining > 0 && !s.budgetExhausted],
  [/frequency|throttle|\bcap\b/i, (s) => s.frequencyStatus !== 'exceeded'],
  [/floor|valuation|roi|economic|utility/i, (s) => !s.belowFloor],
  [/context.?(conflict)?/i, (s) => s.contextConflict !== 'severe'],
  [/audience/i, (s) => s.audienceAlignment >= 60],
  [/\bgeo\b|routing path/i, (s) => s.geoAlignment >= 60],
  [/placement|eligib/i, (s) => s.placementEligible === true],
  [/freshness|latency|stale|window/i, (s) => s.signalFreshness >= 60],
];

function resolveRtbVerdict(rule, signals) {
  const haystack = `${rule.name} ${rule.description}`;
  for (const [pattern, fn] of RTB_RESOLVERS) {
    if (pattern.test(haystack)) {
      try {
        return fn(signals) ? 'PASS' : 'FAIL';
      } catch {
        return 'UNVERIFIED';
      }
    }
  }
  return 'UNVERIFIED';
}

/**
 * Direct-signal resolution for M2M. rule.signal is an exact key into the
 * flattened input map (see m2mConfig.js / m2mRules.js — every rule was
 * generated with a signal name matching a real input field). Boolean
 * signals resolve to PASS/FAIL directly; anything else (missing signal,
 * non-boolean text/id field with no pass/fail condition) is UNVERIFIED.
 */
function resolveM2MVerdict(rule, signals) {
  const key = rule.signal;
  if (!key || !(key in signals)) return 'UNVERIFIED';
  const value = signals[key];
  if (typeof value === 'boolean') return value ? 'PASS' : 'FAIL';
  // Non-boolean signals (ids, references) have no documented pass/fail
  // condition of their own — presence is checked elsewhere (mandatory
  // field rules), not here.
  return 'UNVERIFIED';
}

/**
 * evaluateManualChecklist(inputs, rules, page, deriveSignals)
 *
 * `rules` — the full raw catalog for this environment (rtbRules or
 * m2mRules, in catalog/layer order — order is preserved in the output so
 * the animated reveal walks the document the way a human reviewer would).
 * `deriveSignals` — the SAME config.deriveSignals() the governed path
 * uses, so a manual reviewer and Vynqe are looking at identical raw
 * facts — the only difference is coverage and enforcement.
 */
export function evaluateManualChecklist(inputs, rules, page, deriveSignals) {
  const signals = Object.assign({}, flattenSignals(inputs), deriveSignals ? deriveSignals(inputs) : {});
  const resolveVerdict = page === 'rtb' ? resolveRtbVerdict : resolveM2MVerdict;

  const trace = rules.map((rule) => ({
    id: rule.id,
    name: rule.name,
    layer: rule.layer,
    layerNumber: rule.layerNumber,
    category: rule.category,
    isHardStop: !!rule.isHardStop,
    action: rule.action,
    description: rule.description,
    verdict: resolveVerdict(rule, signals),
  }));

  const passCount = trace.filter((t) => t.verdict === 'PASS').length;
  const failCount = trace.filter((t) => t.verdict === 'FAIL').length;
  const unverifiedCount = trace.filter((t) => t.verdict === 'UNVERIFIED').length;
  const hardStopFails = trace.filter((t) => t.isHardStop && t.verdict === 'FAIL');
  const hardStopUnverified = trace.filter((t) => t.isHardStop && t.verdict === 'UNVERIFIED');

  return {
    trace,
    totalChecked: trace.length,
    passCount,
    failCount,
    unverifiedCount,
    hardStopFailCount: hardStopFails.length,
    hardStopFails,
    hardStopUnverifiedCount: hardStopUnverified.length,
  };
}