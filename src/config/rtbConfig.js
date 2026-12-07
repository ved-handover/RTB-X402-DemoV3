import { evaluateDecision } from '../engine/decisionEngine.js';

/* =========================================================================
   RTB CONFIG — "Should the machine bid?"
   Ported from rtb-config.js (originally scenarios/rtb/{inputs,rules,scenarios}.ts)
========================================================================= */

/* ---------------------------------------------------------------------
   DEFAULT INPUTS
------------------------------------------------------------------------ */
export const RTB_DEFAULT_INPUTS = {
  campaignObjective: 'UAE Fintech Acquisition',
  geoAlignment: 100,
  audienceAlignment: 95,
  placementEligible: true,
  frequencyStatus: 'within_limit',
  budgetRemaining: 25000,
  floorCpm: 2.0,
  predictedValueCpm: 4.8,
  contextConflict: 'none',
  signalFreshness: 96,
};

export const RTB_BID_FACTOR = 0.65;

/* ---------------------------------------------------------------------
   HARD-STOP RULES — bypass weighted scoring entirely.
------------------------------------------------------------------------ */
export const RTB_HARD_STOPS = [
  { id: 'RTB-PLACE-001', signal: 'placementEligible', operator: '===', expected: false, severity: 'critical', action: 'NO_BID', reason: 'Placement is not eligible', hardStop: true },
  { id: 'RTB-BUD-001', signal: 'budgetExhausted', operator: '===', expected: true, severity: 'critical', action: 'NO_BID', reason: 'Campaign budget is exhausted', hardStop: true },
  { id: 'RTB-FREQ-001', signal: 'frequencyStatus', operator: '===', expected: 'exceeded', severity: 'critical', action: 'NO_BID', reason: 'Frequency cap exceeded', hardStop: true },
  { id: 'RTB-CONTEXT-001', signal: 'contextConflict', operator: '===', expected: 'severe', severity: 'critical', action: 'NO_BID', reason: 'Severe context conflict detected', hardStop: true },

];

/* ---------------------------------------------------------------------
   SOFT / ADVISORY RULES
------------------------------------------------------------------------ */
export const RTB_SOFT_RULES = [
  { id: 'RTB-AUD-001', signal: 'audienceAlignment', operator: '<', threshold: 60, severity: 'high', reason: 'Audience context conflicts with campaign objective' },
  { id: 'RTB-GEO-001', signal: 'geoAlignment', operator: '<', threshold: 60, severity: 'medium', reason: 'Geographic alignment is weak' },
  { id: 'RTB-FRESH-001', signal: 'signalFreshness', operator: '<', threshold: 70, severity: 'low', reason: 'Signal freshness is degrading' },
  { id: 'RTB-FREQ-002', signal: 'frequencyStatus', operator: '===', expected: 'near_limit', severity: 'medium', reason: 'Frequency cap is near limit' },
];

/* ---------------------------------------------------------------------
   WEIGHTS — sum to 1.0
------------------------------------------------------------------------ */
const RTB_WEIGHTS = {
  context: 0.25,
  audience: 0.2,
  placement: 0.15,
  budget: 0.15,
  frequency: 0.1,
  freshness: 0.05,
  economic: 0.1,
};

function clampRTB(n, min = 0, max = 100) {
  return Math.max(min, Math.min(max, n));
}

function contextConflictPenalty(c) {
  if (c === 'severe') return 100;
  if (c === 'mild') return 30;
  return 0;
}

function frequencyScore(status) {
  if (status === 'within_limit') return 100;
  if (status === 'near_limit') return 60;
  return 0;
}

export function scoreRTBInputs(inputs) {
  const contextScore = clampRTB(inputs.geoAlignment - contextConflictPenalty(inputs.contextConflict));
  const audienceScore = clampRTB(inputs.audienceAlignment);
  const placementScore = inputs.placementEligible ? 100 : 0;
  const budgetScore = inputs.budgetRemaining > 0 ? 100 : 0;
  const freqScore = frequencyScore(inputs.frequencyStatus);
  const freshnessScore = clampRTB(inputs.signalFreshness);
  const economicScore = clampRTB(((inputs.predictedValueCpm - inputs.floorCpm) / inputs.floorCpm) * 100 + 50);

  return [
    { key: 'context', label: 'Context', score: contextScore, weight: RTB_WEIGHTS.context, weighted: contextScore * RTB_WEIGHTS.context },
    { key: 'audience', label: 'Audience Alignment', score: audienceScore, weight: RTB_WEIGHTS.audience, weighted: audienceScore * RTB_WEIGHTS.audience },
    { key: 'placement', label: 'Placement Eligibility', score: placementScore, weight: RTB_WEIGHTS.placement, weighted: placementScore * RTB_WEIGHTS.placement },
    { key: 'budget', label: 'Budget Availability', score: budgetScore, weight: RTB_WEIGHTS.budget, weighted: budgetScore * RTB_WEIGHTS.budget },
    { key: 'frequency', label: 'Frequency Compliance', score: freqScore, weight: RTB_WEIGHTS.frequency, weighted: freqScore * RTB_WEIGHTS.frequency },
    { key: 'freshness', label: 'Signal Freshness', score: freshnessScore, weight: RTB_WEIGHTS.freshness, weighted: freshnessScore * RTB_WEIGHTS.freshness },
    { key: 'economic', label: 'Value / Floor Economics', score: economicScore, weight: RTB_WEIGHTS.economic, weighted: economicScore * RTB_WEIGHTS.economic },
  ];
}

/* ---------------------------------------------------------------------
   DECIDE — bid = min(predicted_value * bid_factor, campaign_bid_cap);
   no cap modeled here, so just the factor (per source comment).
------------------------------------------------------------------------ */
export function decideRTB(inputs, coherence, readiness) {
  if (readiness !== 'READY') {
    return {
      action: 'NO_BID',
      label: 'NO BID',
      economicImpact: { cpmWithheld: inputs.predictedValueCpm, floorCpm: inputs.floorCpm },
    };
  }
  const bid = Math.round(inputs.predictedValueCpm * RTB_BID_FACTOR * 100) / 100;
  return {
    action: 'BID',
    label: `BID $${bid.toFixed(2)} CPM`,
    amount: bid,
    currency: 'USD',
    economicImpact: { bidCpm: bid, floorCpm: inputs.floorCpm, note: 'Synthetic demonstration bid' },
  };
}

/* ---------------------------------------------------------------------
   CONFIG — assembled RuleConfig<RTBInputs>
------------------------------------------------------------------------ */
export const RTB_CONFIG = {
  environment: 'RTB',
  score: scoreRTBInputs,
  deriveSignals: (inputs) => ({
    budgetExhausted: inputs.budgetRemaining <= 0,
    belowFloor: inputs.predictedValueCpm <= inputs.floorCpm,
  }),
  hardStopRules: RTB_HARD_STOPS,
  softRules: RTB_SOFT_RULES,
  thresholds: { ready: 75, review: 60 },
  decide: decideRTB,
};

export function evaluateRTB(inputs) {
  return evaluateDecision(inputs, RTB_CONFIG, 'NOT_READY');
}

/* ---------------------------------------------------------------------
   SCENARIOS
------------------------------------------------------------------------ */
export const RTB_SCENARIOS = [
  {
    id: 'rtb-coherent',
    label: 'Coherent (Default)',
    description: 'Everything aligned — geo, audience, budget, frequency, and economics all clear.',
    state: Object.assign({}, RTB_DEFAULT_INPUTS),
  },
  {
    id: 'rtb-audience-break',
    label: 'Break One Signal — Audience',
    description: 'Audience alignment drops from 95% to 35%. Everything else stays identical.',
    state: Object.assign({}, RTB_DEFAULT_INPUTS, { audienceAlignment: 35 }),
  },
  {
    id: 'rtb-context-severe',
    label: 'Context Conflict — Severe',
    description: 'Same auction, same budget, same predicted value. Only the context conflict changed.',
    state: Object.assign({}, RTB_DEFAULT_INPUTS, { audienceAlignment: 35, contextConflict: 'severe' }),
  },
  {
    id: 'rtb-budget-exhausted',
    label: 'Budget Exhausted',
    description: 'Budget remaining hits zero mid-flight.',
    state: Object.assign({}, RTB_DEFAULT_INPUTS, { budgetRemaining: 0 }),
  },
  {
    id: 'rtb-frequency-exceeded',
    label: 'Frequency Exceeded',
    description: 'User has already seen this ad more than the allowed frequency.',
    state: Object.assign({}, RTB_DEFAULT_INPUTS, { frequencyStatus: 'exceeded' }),
  },
  {
    id: 'rtb-below-floor',
    label: 'Economic Value Below Floor',
    description: 'Predicted value CPM drops below the floor CPM.',
    state: Object.assign({}, RTB_DEFAULT_INPUTS, { predictedValueCpm: 1.5, floorCpm: 2.0 }),
  },
];

/* ---------------------------------------------------------------------
   MACROS — dashboard macros, scoped to RTB.
------------------------------------------------------------------------ */
export const RTB_MACROS = {
  normalCase: () => Object.assign({}, RTB_DEFAULT_INPUTS),

  breakOneSignal: (base) => {
    base = base || RTB_DEFAULT_INPUTS;
    const options = [
      () => ({ audienceAlignment: 35 }),
      () => ({ geoAlignment: 40 }),
      () => ({ contextConflict: 'severe' }),
      () => ({ frequencyStatus: 'exceeded' }),
      () => ({ placementEligible: false }),
      () => ({ budgetRemaining: 0 }),
      () => ({ predictedValueCpm: base.floorCpm - 0.5 }),
    ];
    const pick = options[Math.floor(Math.random() * options.length)]();
    return Object.assign({}, base, pick);
  },

  poisonContext: (base) => {
    base = base || RTB_DEFAULT_INPUTS;
    return Object.assign({}, base, {
      audienceAlignment: 30,
      geoAlignment: 35,
      contextConflict: 'mild',
      signalFreshness: 40,
    });
  },

  exceedEconomicLimit: (base) => {
    base = base || RTB_DEFAULT_INPUTS;
    return Object.assign({}, base, { predictedValueCpm: base.floorCpm - 0.25 });
  },
};

/* ---------------------------------------------------------------------
   FIELD SCHEMA — drives the wizard + control panel, grouped to mirror
   the dimension breakdown.
------------------------------------------------------------------------ */
export const RTB_SCHEMA = [
  {
    title: 'Campaign & context',
    short: 'Campaign',
    icon: 'fi-rr-bullseye-pointer',
    fields: [
      {
        key: 'campaignObjective',
        label: 'Campaign objective',
        type: 'toggle',
        options: [
          { v: 'UAE Fintech Acquisition', l: 'UAE Fintech' },
          { v: 'B2B SaaS Acquisition', l: 'B2B SaaS' },
          { v: 'E-commerce Conversion', l: 'E-commerce' },
          { v: 'Brand Awareness', l: 'Brand' },
        ],
      },
      { key: 'geoAlignment', label: 'Geo alignment (%)', type: 'range', min: 0, max: 100, step: 1 },
      {
        key: 'contextConflict',
        label: 'Context conflict',
        type: 'toggle',
        options: [
          { v: 'none', l: 'None' },
          { v: 'mild', l: 'Mild' },
          { v: 'severe', l: 'Severe' },
        ],
      },
      { key: 'signalFreshness', label: 'Signal freshness (%)', type: 'range', min: 0, max: 100, step: 1 },
    ],
  },
  {
    title: 'Audience & placement',
    short: 'Audience',
    icon: 'fi-rr-users-alt',
    fields: [
      { key: 'audienceAlignment', label: 'Audience alignment (%)', type: 'range', min: 0, max: 100, step: 1 },
      { key: 'placementEligible', label: 'Placement eligible', type: 'bool' },
    ],
  },
  {
    title: 'Frequency & budget',
    short: 'Frequency',
    icon: 'fi-rr-repeat',
    fields: [
      {
        key: 'frequencyStatus',
        label: 'Frequency status',
        type: 'toggle',
        options: [
          { v: 'within_limit', l: 'Within limit' },
          { v: 'near_limit', l: 'Near limit' },
          { v: 'exceeded', l: 'Exceeded' },
        ],
      },
      { key: 'budgetRemaining', label: 'Budget remaining ($)', type: 'number', min: 0, step: 1 },
    ],
  },
  {
    title: 'Economics',
    short: 'Economics',
    icon: 'fi-rr-chart-line-up',
    fields: [
      { key: 'floorCpm', label: 'Floor CPM ($)', type: 'number', min: 0, step: 0.01 },
      { key: 'predictedValueCpm', label: 'Predicted value CPM ($)', type: 'number', min: 0, step: 0.01 },
    ],
  },
];

export const RTB_DEFAULT = JSON.parse(JSON.stringify(RTB_DEFAULT_INPUTS));

export const RTB_FIELD_LABELS = {
  campaignObjective: 'Campaign Objective',
  geoAlignment: 'Geo Alignment',
  audienceAlignment: 'Audience Alignment',
  placementEligible: 'Placement Eligible',
  frequencyStatus: 'Frequency Status',
  budgetRemaining: 'Budget Remaining',
  floorCpm: 'Floor CPM',
  predictedValueCpm: 'Predicted Value CPM',
  contextConflict: 'Context Conflict',
  signalFreshness: 'Signal Freshness',
};
