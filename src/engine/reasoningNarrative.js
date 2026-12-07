/* =========================================================================
   REASONING NARRATIVE — turns a decisionEngine `evaluateDecision()` result
   into a numbered, plain-language explanation of *why* the decision landed
   where it did.

   Single source of truth: both <ReasoningPanel/> and the AI Assistant
   (engine/aiAssistant.js) call `buildNarrative()` so the two can never
   disagree with each other. Deterministic — no ML model, no randomness.

   Unlike a "pick the first failed rule" approach, this covers EVERY failed
   hard-stop / soft rule and every degraded dimension, since the underlying
   `result.failedRules` / `result.warnings` arrays already contain the full
   set (see engine/decisionEngine.js).

   ALSO — buildBypassNarrative() (added for the "Vynqe off" reasoning
   requirement): the equivalent plain-language explanation for the
   ungoverned path, built only from `manualChecklist`
   (engine/manualRulebook.js) — the same object RawRulesPanel's
   "Rules Applied" list reads, so the two can't contradict each other.
========================================================================= */

function productWord(page) {
  return page === 'rtb' ? 'bid' : 'payment';
}

/** Turns the config-specific economicImpact object into one readable line. */
export function formatEconomicImpact(economicImpact, page) {
  if (!economicImpact) return null;

  if (page === 'rtb') {
    if (typeof economicImpact.bidCpm === 'number') {
      return `Synthetic bid of $${economicImpact.bidCpm.toFixed(2)} CPM against a floor of $${Number(economicImpact.floorCpm).toFixed(2)} CPM.`;
    }
    if (typeof economicImpact.cpmWithheld === 'number') {
      return `No bid submitted — $${Number(economicImpact.cpmWithheld).toFixed(2)} CPM in predicted value withheld, no economic exposure.`;
    }
    return null;
  }

  if (typeof economicImpact.paymentAuthorized === 'number') {
    return `$${economicImpact.paymentAuthorized.toFixed(2)} USDC authorized via ${economicImpact.path || 'the settlement path'}.`;
  }
  if (typeof economicImpact.paymentWithheld === 'number') {
    return `$${economicImpact.paymentWithheld.toFixed(2)} ${economicImpact.currency || ''} withheld — no funds committed.`.trim();
  }
  return null;
}

/**
 * Builds the numbered reasoning steps for a completed decision result.
 * @param {object} result - output of evaluateDecision()
 * @param {'x402'|'rtb'} page
 * @returns {string[]} ordered plain-language steps
 */
export function buildNarrative(result, page) {
  if (!result) return [];

  const word = productWord(page);
  const {
    readiness,
    failedRules = [],
    warnings = [],
    dimensions = [],
    coherenceScore,
    coherenceLabel,
    economicImpact,
  } = result;

  const steps = [];
  const impactLine = formatEconomicImpact(economicImpact, page);

  if (readiness === 'BLOCKED' || readiness === 'NOT_READY') {
    steps.push(
      `${failedRules.length} condition${failedRules.length === 1 ? '' : 's'} failed to satisfy a hard-authorization boundary.`
    );
    failedRules.forEach((reason) => steps.push(reason));
    if (warnings.length) {
      steps.push(
        `${warnings.length} additional signal${warnings.length === 1 ? '' : 's'} also degraded: ${warnings.join('; ')}.`
      );
    }
    steps.push(`Coherence scored ${coherenceScore} (${coherenceLabel}) — the decision cannot proceed as-is.`);
    if (impactLine) steps.push(impactLine);
    steps.push(`Vynqe recommends: do not execute the ${word}.`);
    return steps;
  }

  if (readiness === 'REVIEW' || readiness === 'CONDITIONAL') {
    if (warnings.length) {
      steps.push(
        `${warnings.length} signal${warnings.length === 1 ? '' : 's'} degraded enough to require review, without triggering a hard block.`
      );
      warnings.forEach((w) => steps.push(w));
    } else {
      steps.push('Aggregate coherence landed in the review band — no single rule failed outright.');
    }
    steps.push(`Coherence scored ${coherenceScore} (${coherenceLabel}).`);
    if (impactLine) steps.push(impactLine);
    steps.push(`Vynqe recommends: request additional verification before proceeding with the ${word}.`);
    return steps;
  }

  // READY
  steps.push(`All conditions were satisfied across ${dimensions.length} weighted dimensions.`);
  steps.push(`Coherence scored ${coherenceScore} (${coherenceLabel}) — no hard-block or review conditions triggered.`);
  if (impactLine) steps.push(impactLine);
  steps.push(`Vynqe recommends: proceed with the ${word}.`);
  return steps;
}

/**
 * BYPASS NARRATIVE — Task 2 ("Vynqe off" reasoning). Built only from
 * manualChecklist (engine/manualRulebook.js) — the same object
 * RawRulesPanel's "Rules Applied" list reads — so it can't claim
 * anything the manual sweep didn't actually find.
 * @param {object} manualChecklist - output of evaluateManualChecklist()
 * @param {'x402'|'rtb'} page
 * @returns {string[]} ordered plain-language steps
 */
export function buildBypassNarrative(manualChecklist, page) {
  if (!manualChecklist) return [];
  const word = productWord(page);
  const { failCount, hardStopFailCount, unverifiedCount, totalChecked, passCount } = manualChecklist;
  const steps = [];

  steps.push(`Vynqe is off, so this ${word} went through without an automated check.`);
  steps.push(
    `A manual sweep of the rulebook checked ${totalChecked} rules: ${passCount} passed, ${failCount} failed, ${unverifiedCount} had no matching signal to check.`
  );

  if (hardStopFailCount > 0) {
    steps.push(
      `${hardStopFailCount} of the failed rules are hard-stop rules — normally these would block the ${word} outright.`
    );
    steps.push(`Nothing is enforcing the rulebook right now, so the ${word} proceeded anyway.`);
  } else if (failCount > 0) {
    steps.push('None of the failures were hard-stops, but without Vynqe nothing acted on them either way.');
  } else {
    steps.push(`Everything checkable came back clean, though ${unverifiedCount} rules had no live signal to verify.`);
  }

  steps.push('Turn Vynqe on to have these rules enforced automatically instead of just recorded.');
  return steps;
}