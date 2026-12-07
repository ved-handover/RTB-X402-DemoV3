/* =========================================================================
   AI ASSISTANT ENGINE — deterministic, rule-based Q&A over the current
   decision result. No ML model, no network call: it routes a free-text
   query to the same `buildNarrative()` used by <ReasoningPanel/>, so the
   assistant's answers can never contradict what's shown in Why/Reasoning.

   This mirrors the aiRespond() pattern from the original single-file demo,
   but reads from the *real* evaluateDecision() result (result.failedRules,
   result.warnings, result.dimensions, result.trace, result.economicImpact)
   instead of a hand-rolled subset — so multi-rule failures are always
   fully represented, not just the first one.
========================================================================= */

import { buildNarrative, formatEconomicImpact } from './reasoningNarrative.js';

function productWord(page) {
  return page === 'rtb' ? 'bid' : 'payment';
}

/** Canned quick-prompt chips shown above the AI Assistant input. */
export const AI_QUICK_PROMPTS = [
  'Why this decision?',
  'Which rules failed?',
  'What would fix it?',
  'Explain it simply',
  'What is the economic impact?',
];

/**
 * Answers a free-text query about the current decision result.
 * @param {string} query
 * @param {object|null} result - output of evaluateDecision(), or null if no run yet
 * @param {'x402'|'rtb'} page
 * @returns {string}
 */
export function answerQuery(query, result, page) {
  if (!result) {
    return "Run a decision check first — once Vynqe evaluates the current signals, I can walk you through the result.";
  }

  const q = (query || '').toLowerCase().trim();
  const word = productWord(page);
  const { readiness, failedRules = [], warnings = [], coherenceScore, coherenceLabel } = result;
  const narrative = buildNarrative(result, page);
  const impactLine = formatEconomicImpact(result.economicImpact, page);

  const failList = failedRules.join('; ');
  const warnList = warnings.join('; ');

  if (q.includes('which rule') || q.includes('what failed') || q.includes('what fail')) {
    if (failedRules.length) {
      return `${failedRules.length} rule${failedRules.length === 1 ? '' : 's'} failed: ${failList}.`;
    }
    if (warnings.length) return `No hard failures. Flagged for review: ${warnList}.`;
    return 'All rules passed — nothing failed or flagged for review.';
  }

  if (q.includes('why') && (readiness === 'BLOCKED' || readiness === 'NOT_READY' || q.includes('block'))) {
    if (readiness !== 'BLOCKED' && readiness !== 'NOT_READY') {
      return `This ${word} isn't blocked — current state is ${readiness}.`;
    }
    return narrative.join(' ');
  }

  if (q.includes('why') && (readiness === 'REVIEW' || readiness === 'CONDITIONAL' || q.includes('review'))) {
    if (readiness !== 'REVIEW' && readiness !== 'CONDITIONAL') {
      return `This ${word} isn't in review — current state is ${readiness}.`;
    }
    return narrative.join(' ');
  }

  if (q.includes('why')) {
    return narrative.join(' ');
  }

  if (q.includes('fix') || q.includes('should be fixed') || q.includes('what should i')) {
    if (!failedRules.length && !warnings.length) return 'Nothing to fix — every condition is satisfied.';
    const items = [...failedRules, ...warnings];
    return `To reach READY, address:\n${items.map((r, i) => `${i + 1}. ${r}`).join('\n')}`;
  }

  if (q.includes('simple') || q.includes('explain')) {
    const outcomeLine =
      readiness === 'BLOCKED' || readiness === 'NOT_READY'
        ? "A hard condition failed, so it's blocked."
        : readiness === 'REVIEW' || readiness === 'CONDITIONAL'
          ? "Something needs a second look, so it's paused for review."
          : "Everything lined up, so it's clear to proceed.";
    return `In short: Vynqe checked every rule before letting this ${word} happen. Result: ${readiness}. ${outcomeLine}`;
  }

  if (q.includes('economic') || q.includes('impact') || q.includes('cost') || q.includes('exposure')) {
    return impactLine || `No economic exposure to report for this ${word}.`;
  }

  if (q.includes('coherence') || q.includes('score')) {
    return `Coherence scored ${coherenceScore} (${coherenceLabel}).`;
  }

  if (q.includes('what if') || q.includes('increase') || q.includes('change')) {
    return 'Switch to Manual mode and adjust that signal directly — re-run the decision and I\'ll reflect exactly what changed.';
  }

  // Default fallback — same shape as the narrative, condensed.
  return `Current state: ${readiness} (coherence ${coherenceScore}). ${
    failedRules.length ? `Blocked on ${failList}.` : warnings.length ? `Pending review on ${warnList}.` : 'All conditions satisfied.'
  } Ask me why, what to fix, or what the economic impact is.`;
}
