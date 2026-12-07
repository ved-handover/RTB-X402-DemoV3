import { evaluateDecision } from '../engine/decisionEngine.js';

/* =========================================================================
   M2M CONFIG — "Should the machine transaction proceed?"
   (Machine-to-Machine Payment Protocol — governed by the M2M ecosystem
   rules document, PART I common layers L01-L19 plus the PART III Use
   Case 2 Agent-to-Agent Commerce overlay.)

   Every boolean field below corresponds 1:1 to a documented Validation
   Rule signal from engine/rawRules/m2mRules.js (the "Without Vynqe"
   manual checklist reads the exact same signals — see manualRulebook.js).
   Nothing here is invented beyond what the source document specifies;
   this config exists only to drive the UI wizard and the governed
   ("With Vynqe") scoring path.
========================================================================= */

/* ---------------------------------------------------------------------
   DEFAULT INPUTS — a fully healthy baseline: every documented Validation
   Rule signal starts true (satisfied), matching the "everything checks
   out" starting state the old config used.
------------------------------------------------------------------------ */
export const M2M_DEFAULT_INPUTS = {
  agentBudget: 5000,
  machine_id: 'provided',
  identity_authenticated: true,
  credential_within_validity_period: true,
  identity_not_revoked_or_suspended: true,
  provider_satisfies_mandatory_requirements: true,
  endpoint_authenticated_and_authorized: true,
  request_id: 'provided',
  request_identity_present: true,
  delegating_authority_authenticated: true,
  request_execution_window_active: true,
  authorized_parameters_unmodified_or_revalidated: true,
  downstream_actions_bound_to_related_request: true,
  scope_not_expanded_without_authorization: true,
  source_id: 'provided',
  source_authenticated_and_authorized: true,
  source_lineage_established: true,
  information_within_configured_validity_period: true,
  material_transformations_recorded: true,
  information_bound_to_originating_request: true,
  independent_sources_consistent: true,
  idempotency_key: 'provided',
  idempotent_operation_not_duplicate_executed: true,
  retry_parameters_match_authorized_operation: true,
  payload_not_previously_consumed: true,
  reused_information_not_expired: true,
  resource_commitment_not_duplicated: true,
  schema_id: 'provided',
  payload_structurally_and_syntactically_valid: true,
  payload_signature_verified: true,
  payload_version_compatible: true,
  payload_required_fields_present: true,
  data_within_configured_validity_threshold: true,
  payload_integrity_verified: true,
  independent_data_sources_consistent: true,
  authority_id: 'provided',
  action_within_authorized_scope: true,
  transaction_within_configured_financial_limits: true,
  cumulative_spending_within_configured_time_based_limits: true,
  delegation_chain_established: true,
  granting_authority_active: true,
  counterparty_not_prohibited: true,
  action_within_configured_geographic_restrictions: true,
  policy_version_unchanged_or_reevaluated: true,
  decision_id: 'provided',
  utility_meets_configured_threshold: true,
  option_within_maximum_permitted_economic_cost: true,
  option_within_permitted_risk: true,
  option_satisfies_mandatory_service_conditions: true,
  commitment_within_available_provider_capacity: true,
  selected_option_policy_allowed: true,
  expected_cost_within_permitted_economic_return: true,
  offer_id: 'provided',
  offer_within_declared_validity_period: true,
  counteroffer_authorized: true,
  execution_parameters_match_accepted_agreement: true,
  negotiated_terms_within_permitted_price_thresholds: true,
  negotiated_terms_satisfy_mandatory_contractual_constraints: true,
  counterparty_meets_identity_compliance_capability_requirements: true,
  resource_id: 'provided',
  commitment_within_available_allocation: true,
  reservation_validity_active: true,
  commitment_initiated_by_authorized_participant: true,
  resource_capacity_not_double_committed: true,
  available_capacity_meets_minimum_required_quantity: true,
  asset: 'provided',
  authorization_parameters_match_authorized_request: true,
  timestamp_drift_within_permitted_tolerance: true,
  signer_mapped_to_authorized_participant: true,
  payload_serialization_valid: true,
  transaction_hash: 'provided',
  simulation_does_not_predict_on_chain_failure: true,
  payload_not_already_spent: true,
  sponsoring_account_above_configured_gas_reserve: true,
  available_liquidity_satisfies_transaction: true,
  endpoint: 'provided',
  connection_within_configured_latency_and_inactivity_thresholds: true,
  payload_multiplexing_stream_valid: true,
  communication_endpoint_authenticated_and_authorized: true,
  operation_within_configured_network_timeout: true,
  machine_message_not_duplicate: true,
  oracle_reference: 'provided',
  costs_within_permitted_transaction_yield: true,
  price_information_within_configured_freshness_threshold: true,
  oracle_feeds_within_permitted_divergence_tolerance: true,
  environmental_conditions_within_configured_thresholds: true,
  verified_identity_token: 'provided',
  counterparty_has_required_identity_or_compliance_credentials: true,
  hardware_identity_maps_to_registered_controlling_entity: true,
  participant_not_prohibited_by_sanctions: true,
  processing_satisfies_geographic_data_handling_restrictions: true,
  privacy_and_data_processing_requirements_satisfied: true,
  fulfillment_id: 'provided',
  telemetry_identity_consistent: true,
  fulfillment_within_permitted_coordinates: true,
  delivered_quantity_meets_contracted_minimum: true,
  delivery_within_permitted_window: true,
  failure_id: 'provided',
  retry_count_within_configured_limit: true,
  recovery_action_not_duplicate_transaction: true,
  compensation_contractual_and_policy_conditions_satisfied: true,
  reversal_allowed_or_not_attempted: true,
  provider_within_configured_failure_thresholds: true,
  audit_id: 'provided',
  financial_state_within_permitted_ledger_divergence: true,
  incoming_signature_not_historical_replay: true,
  settlement_corresponds_to_fulfillment_result: true,
  finalized_transaction_has_corresponding_records: true,
  discrepancies_resolved_or_escalated: true,
  workflow_id: 'provided',
  action_permitted_from_current_workflow_state: true,
  required_preceding_events_and_acknowledgements_present: true,
  event_satisfies_mandatory_sequence_constraints: true,
  workflow_within_configured_lifecycle_window: true,
  mandatory_participating_systems_resolved: true,
  security_identity: 'provided',
  private_keys_within_approved_secure_boundary: true,
  credentials_not_compromised: true,
  identity_has_current_authorization: true,
  activity_within_configured_security_thresholds: true,
  authorized_amount: 'provided',
  purchase_within_authorized_commercial_intent: true,
  merchant_permitted_by_active_mandate: true,
  cart_unmutated_or_reauthorized: true,
  purchase_within_autonomous_spending_authority: true,
  mandate_not_expired: true,
  checkout_state_permits_payment_execution: true,
  authorized_amount: 250,
};

/* ---------------------------------------------------------------------
   HARD-STOP RULES — the most severe, blocking Validation Rule per
   critical layer. Any one blocks the transaction outright, bypassing
   scoring. Sourced from isHardStop: true entries in m2mRules.js.
------------------------------------------------------------------------ */
export const M2M_HARD_STOPS = [
  { id: 'M2M-L01-VR-01', signal: 'identity_authenticated', operator: '===', expected: false, severity: 'critical', action: 'BLOCK', reason: 'Requesting machine/agent identity could not be authenticated', hardStop: true },
  { id: 'M2M-L01-VR-03', signal: 'identity_not_revoked_or_suspended', operator: '===', expected: false, severity: 'critical', action: 'BLOCK', reason: 'Identity appears on an active revocation or suspension registry', hardStop: true },
  { id: 'M2M-L05-VR-02', signal: 'payload_signature_verified', operator: '===', expected: false, severity: 'critical', action: 'BLOCK', reason: 'Payload cryptographic signature could not be verified', hardStop: true },
  { id: 'M2M-L06-VR-02', signal: 'transaction_within_configured_financial_limits', operator: '===', expected: false, severity: 'critical', action: 'BLOCK', reason: 'Transaction exceeds configured financial spend ceiling', hardStop: true },
  { id: 'M2M-L06-VR-06', signal: 'counterparty_not_prohibited', operator: '===', expected: false, severity: 'critical', action: 'BLOCK', reason: 'Counterparty is on a restricted/prohibited list', hardStop: true },
  { id: 'M2M-L11-VR-02', signal: 'payload_not_already_spent', operator: '===', expected: false, severity: 'critical', action: 'BLOCK', reason: 'Ledger indicates this payload has already been spent (double-spend)', hardStop: true },
  { id: 'M2M-L14-VR-03', signal: 'participant_not_prohibited_by_sanctions', operator: '===', expected: false, severity: 'critical', action: 'BLOCK', reason: 'Participant is prohibited under active sanctions enforcement', hardStop: true },
  { id: 'M2M-L19-VR-01', signal: 'private_keys_within_approved_secure_boundary', operator: '===', expected: false, severity: 'critical', action: 'BLOCK', reason: 'Private key material left the approved secure execution boundary', hardStop: true },
  { id: 'M2M-L19-VR-02', signal: 'credentials_not_compromised', operator: '===', expected: false, severity: 'critical', action: 'BLOCK', reason: 'Credentials are compromised', hardStop: true },
  { id: 'UC2-VR-02', signal: 'merchant_permitted_by_active_mandate', operator: '===', expected: false, severity: 'critical', action: 'BLOCK', reason: 'Merchant is not permitted by the active purchasing mandate', hardStop: true },
  { id: 'UC2-VR-04', signal: 'purchase_within_autonomous_spending_authority', operator: '===', expected: false, severity: 'critical', action: 'BLOCK', reason: 'Purchase exceeds autonomous spending authority', hardStop: true },
  { id: 'UC2-VR-05', signal: 'mandate_not_expired', operator: '===', expected: false, severity: 'critical', action: 'BLOCK', reason: 'Purchasing mandate has expired', hardStop: true },
];

/* ---------------------------------------------------------------------
   SOFT / ADVISORY RULES — feed the trace panel + severity cap. One
   representative rule per remaining dimension family, so a single
   degraded signal can still cap readiness at REVIEW without being a
   hard block.
------------------------------------------------------------------------ */
export const M2M_SOFT_RULES = [
  { id: 'M2M-L03-VR-02', signal: 'source_lineage_established', operator: '===', expected: false, severity: 'high', reason: 'Required source lineage could not be established' },
  { id: 'M2M-L07-VR-01', signal: 'utility_meets_configured_threshold', operator: '===', expected: false, severity: 'high', reason: 'Calculated utility falls below the configured threshold' },
  { id: 'M2M-L08-VR-04', signal: 'negotiated_terms_within_permitted_price_thresholds', operator: '===', expected: false, severity: 'high', reason: 'Negotiated terms fall outside permitted price thresholds' },
  { id: 'M2M-L13-VR-03', signal: 'oracle_feeds_within_permitted_divergence_tolerance', operator: '===', expected: false, severity: 'medium', reason: 'Independent oracle feeds diverge beyond permitted tolerance' },
  { id: 'M2M-L15-VR-03', signal: 'delivered_quantity_meets_contracted_minimum', operator: '===', expected: false, severity: 'medium', reason: 'Delivered quantity falls below the contracted minimum' },
  { id: 'M2M-L17-VR-01', signal: 'financial_state_within_permitted_ledger_divergence', operator: '===', expected: false, severity: 'high', reason: 'Internal financial state diverges from finalized ledger state beyond the permitted threshold' },
  { id: 'UC2-VR-01', signal: 'purchase_within_authorized_commercial_intent', operator: '===', expected: false, severity: 'high', reason: 'Purchase falls outside the authorized commercial intent' },
];

/* ---------------------------------------------------------------------
   WEIGHTS — sum to 1.0. Each dimension averages a family of documented
   Validation Rule signals from the corresponding source layers.
------------------------------------------------------------------------ */
const M2M_WEIGHTS = {
  identity: 0.20,
  integrity: 0.20,
  authority: 0.20,
  decision: 0.15,
  settlement: 0.15,
  fulfillment: 0.10,
};

const DIMENSION_SIGNALS = {
  identity: ['identity_authenticated', 'credential_within_validity_period', 'identity_not_revoked_or_suspended', 'endpoint_authenticated_and_authorized', 'counterparty_has_required_identity_or_compliance_credentials', 'hardware_identity_maps_to_registered_controlling_entity', 'participant_not_prohibited_by_sanctions', 'private_keys_within_approved_secure_boundary', 'credentials_not_compromised', 'identity_has_current_authorization', 'activity_within_configured_security_thresholds'],
  integrity: ['request_identity_present', 'request_execution_window_active', 'authorized_parameters_unmodified_or_revalidated', 'source_authenticated_and_authorized', 'information_within_configured_validity_period', 'idempotent_operation_not_duplicate_executed', 'payload_not_previously_consumed', 'payload_structurally_and_syntactically_valid', 'payload_signature_verified', 'payload_integrity_verified', 'payload_required_fields_present'],
  authority: ['action_within_authorized_scope', 'transaction_within_configured_financial_limits', 'cumulative_spending_within_configured_time_based_limits', 'granting_authority_active', 'counterparty_not_prohibited', 'purchase_within_authorized_commercial_intent', 'merchant_permitted_by_active_mandate', 'purchase_within_autonomous_spending_authority', 'mandate_not_expired', 'cart_unmutated_or_reauthorized', 'checkout_state_permits_payment_execution'],
  decision: ['utility_meets_configured_threshold', 'option_within_maximum_permitted_economic_cost', 'option_within_permitted_risk', 'option_satisfies_mandatory_service_conditions', 'offer_within_declared_validity_period', 'execution_parameters_match_accepted_agreement', 'negotiated_terms_within_permitted_price_thresholds', 'commitment_within_available_allocation', 'reservation_validity_active'],
  settlement: ['authorization_parameters_match_authorized_request', 'timestamp_drift_within_permitted_tolerance', 'signer_mapped_to_authorized_participant', 'simulation_does_not_predict_on_chain_failure', 'payload_not_already_spent', 'available_liquidity_satisfies_transaction', 'communication_endpoint_authenticated_and_authorized', 'costs_within_permitted_transaction_yield', 'oracle_feeds_within_permitted_divergence_tolerance'],
  fulfillment: ['delivered_quantity_meets_contracted_minimum', 'delivery_within_permitted_window', 'retry_count_within_configured_limit', 'compensation_contractual_and_policy_conditions_satisfied', 'financial_state_within_permitted_ledger_divergence', 'action_permitted_from_current_workflow_state', 'event_satisfies_mandatory_sequence_constraints', 'mandatory_participating_systems_resolved'],
};

function pctTrue(inputs, keys) {
  if (!keys.length) return 100;
  const satisfied = keys.filter((k) => inputs[k] === true).length;
  return (satisfied / keys.length) * 100;
}

export function scoreM2MInputs(inputs) {
  const identityScore = pctTrue(inputs, DIMENSION_SIGNALS.identity);
  const integrityScore = pctTrue(inputs, DIMENSION_SIGNALS.integrity);
  const authorityScore = pctTrue(inputs, DIMENSION_SIGNALS.authority);
  const decisionScore = pctTrue(inputs, DIMENSION_SIGNALS.decision);
  const settlementScore = pctTrue(inputs, DIMENSION_SIGNALS.settlement);
  const fulfillmentScore = pctTrue(inputs, DIMENSION_SIGNALS.fulfillment);

  return [
    { key: 'identity', label: 'Identity & Security', score: identityScore, weight: M2M_WEIGHTS.identity, weighted: identityScore * M2M_WEIGHTS.identity },
    { key: 'integrity', label: 'Request & Data Integrity', score: integrityScore, weight: M2M_WEIGHTS.integrity, weighted: integrityScore * M2M_WEIGHTS.integrity },
    { key: 'authority', label: 'Policy & Authority', score: authorityScore, weight: M2M_WEIGHTS.authority, weighted: authorityScore * M2M_WEIGHTS.authority },
    { key: 'decision', label: 'Decision & Negotiation', score: decisionScore, weight: M2M_WEIGHTS.decision, weighted: decisionScore * M2M_WEIGHTS.decision },
    { key: 'settlement', label: 'Settlement & Infrastructure', score: settlementScore, weight: M2M_WEIGHTS.settlement, weighted: settlementScore * M2M_WEIGHTS.settlement },
    { key: 'fulfillment', label: 'Fulfillment & Recovery', score: fulfillmentScore, weight: M2M_WEIGHTS.fulfillment, weighted: fulfillmentScore * M2M_WEIGHTS.fulfillment },
  ];
}

/* ---------------------------------------------------------------------
   DECIDE — economic action once readiness is known.
------------------------------------------------------------------------ */
export function decideM2M(inputs, coherence, readiness) {
  if (readiness !== 'READY') {
    return {
      action: 'BLOCK_TRANSACTION',
      label: 'TRANSACTION BLOCKED',
      economicImpact: { paymentWithheld: inputs.authorized_amount, currency: 'USD' },
    };
  }
  return {
    action: 'AUTHORIZE_TRANSACTION',
    label: `AUTHORIZE TRANSACTION $${inputs.authorized_amount != null ? Number(inputs.authorized_amount).toFixed(2) : '0.00'}`,
    amount: inputs.authorized_amount,
    currency: 'USD',
    economicImpact: { paymentAuthorized: inputs.authorized_amount, path: 'Vynqe -> Treasury -> M2M' },
  };
}

/* ---------------------------------------------------------------------
   CONFIG — assembled RuleConfig<M2MInputs>
------------------------------------------------------------------------ */
export const M2M_CONFIG = {
  environment: 'M2M',
  score: scoreM2MInputs,
  deriveSignals: () => ({}),
  hardStopRules: M2M_HARD_STOPS,
  softRules: M2M_SOFT_RULES,
  thresholds: { ready: 80, review: 60 },
  decide: decideM2M,
};

export function evaluateM2M(inputs) {
  return evaluateDecision(inputs, M2M_CONFIG, 'BLOCKED');
}

/* ---------------------------------------------------------------------
   SCENARIOS — five documented Use Case 2 (Agent-to-Agent Commerce)
   journeys, matching the earlier engine's useCase2Scenarios.ts set.
   Each scenario is the full healthy baseline with only the signals that
   story requires broken.
------------------------------------------------------------------------ */
export const M2M_SCENARIOS = [
  {
    id: 'uc2-commerce-ready',
    label: 'Commerce (Ready)',
    description: 'Agent discovers a merchant, builds a cart, and completes a straightforward authorized purchase. Every documented signal checks out.',
    state: Object.assign({}, M2M_DEFAULT_INPUTS),
  },
  {
    id: 'uc2-negotiation-price-block',
    label: 'Negotiation — Price Out of Policy',
    description: 'Agents negotiate price, SLA and terms, but the counterparty pushes the price outside the permitted policy threshold before commitment.',
    state: Object.assign({}, M2M_DEFAULT_INPUTS, {
      negotiated_terms_within_permitted_price_thresholds: false,
      option_within_maximum_permitted_economic_cost: false,
    }),
  },
  {
    id: 'uc2-delegation-mandate-scope',
    label: 'Delegation — Mandate Scope Violation',
    description: 'A delegated sub-agent attempts a purchase outside the commercial intent authorized by its parent mandate.',
    state: Object.assign({}, M2M_DEFAULT_INPUTS, {
      purchase_within_authorized_commercial_intent: false,
      delegation_chain_established: false,
      scope_not_expanded_without_authorization: false,
    }),
  },
  {
    id: 'uc2-dispute-recovery-ledger-drift',
    label: 'Dispute Recovery — Ledger Drift',
    description: 'Settlement completes, but reconciliation finds the internal financial state has drifted from the finalized ledger beyond tolerance, and the fulfillment record does not match settlement.',
    state: Object.assign({}, M2M_DEFAULT_INPUTS, {
      financial_state_within_permitted_ledger_divergence: false,
      settlement_corresponds_to_fulfillment_result: false,
      discrepancies_resolved_or_escalated: false,
    }),
  },
  {
    id: 'uc2-capability-exchange-merchant-block',
    label: 'Capability Exchange — Merchant Not Allowlisted',
    description: 'Merchant capability discovery succeeds, but the discovered merchant is not permitted by the active purchasing mandate, and the purchase would exceed autonomous spending authority.',
    state: Object.assign({}, M2M_DEFAULT_INPUTS, {
      merchant_permitted_by_active_mandate: false,
      purchase_within_autonomous_spending_authority: false,
      authorized_amount: 6000,
    }),
  },
];

/* ---------------------------------------------------------------------
   MACROS — dashboard macros, scoped to m2m.
------------------------------------------------------------------------ */
export const M2M_MACROS = {
  normalCase: () => Object.assign({}, M2M_DEFAULT_INPUTS),

  breakOneSignal: (base) => {
    base = base || M2M_DEFAULT_INPUTS;
    const boolKeys = Object.keys(base).filter((k) => typeof base[k] === 'boolean');
    const pick = boolKeys[Math.floor(Math.random() * boolKeys.length)];
    return Object.assign({}, base, { [pick]: false });
  },

  poisonCompliance: (base) => {
    base = base || M2M_DEFAULT_INPUTS;
    return Object.assign({}, base, {
      participant_not_prohibited_by_sanctions: false,
      counterparty_has_required_identity_or_compliance_credentials: false,
      privacy_and_data_processing_requirements_satisfied: false,
    });
  },

  exceedAuthority: (base) => {
    base = base || M2M_DEFAULT_INPUTS;
    return Object.assign({}, base, {
      purchase_within_authorized_commercial_intent: false,
      action_within_authorized_scope: false,
    });
  },

  exceedEconomicLimit: (base) => {
    base = base || M2M_DEFAULT_INPUTS;
    return Object.assign({}, base, {
      transaction_within_configured_financial_limits: false,
      purchase_within_autonomous_spending_authority: false,
      authorized_amount: (base.agentBudget || 5000) + 1000,
    });
  },
};

/* ---------------------------------------------------------------------
   FIELD SCHEMA — drives the wizard + control panel. One group per
   source document layer (L01-L19 plus the UC2 overlay), each field a
   direct 1:1 mapping to a Validation Rule signal in m2mRules.js.
------------------------------------------------------------------------ */
export const M2M_SCHEMA = [
  {
    title: 'Identity & Discovery',
    short: 'L01',
    icon: 'fi-rr-id-badge',
    fields: [
      { key: 'machine_id', label: 'machine_id', type: 'text' },
      { key: 'identity_authenticated', label: 'Unknown Identity Rejection', type: 'bool' },
      { key: 'credential_within_validity_period', label: 'Expired Credential Block', type: 'bool' },
      { key: 'identity_not_revoked_or_suspended', label: 'Revoked Identity Block', type: 'bool' },
      { key: 'provider_satisfies_mandatory_requirements', label: 'Capability Mismatch Rule', type: 'bool' },
      { key: 'endpoint_authenticated_and_authorized', label: 'Endpoint Authenticity Rule', type: 'bool' },
    ],
  },
  {
    title: 'Request & Intent',
    short: 'L02',
    icon: 'fi-rr-comment-alt',
    fields: [
      { key: 'request_id', label: 'request_id', type: 'text' },
      { key: 'request_identity_present', label: 'Missing Request Identity Block', type: 'bool' },
      { key: 'delegating_authority_authenticated', label: 'Invalid Delegation Block', type: 'bool' },
      { key: 'request_execution_window_active', label: 'Expired Request Block', type: 'bool' },
      { key: 'authorized_parameters_unmodified_or_revalidated', label: 'Parameter Integrity Rule', type: 'bool' },
      { key: 'downstream_actions_bound_to_related_request', label: 'Correlation Integrity Rule', type: 'bool' },
      { key: 'scope_not_expanded_without_authorization', label: 'Unauthorized Scope Expansion Block', type: 'bool' },
    ],
  },
  {
    title: 'Info & Provenance',
    short: 'L03',
    icon: 'fi-rr-database',
    fields: [
      { key: 'source_id', label: 'source_id', type: 'text' },
      { key: 'source_authenticated_and_authorized', label: 'Unauthorized Source Block', type: 'bool' },
      { key: 'source_lineage_established', label: 'Provenance Integrity Rule', type: 'bool' },
      { key: 'information_within_configured_validity_period', label: 'Source Freshness Rule', type: 'bool' },
      { key: 'material_transformations_recorded', label: 'Transformation Disclosure Rule', type: 'bool' },
      { key: 'information_bound_to_originating_request', label: 'Response Binding Rule', type: 'bool' },
      { key: 'independent_sources_consistent', label: 'Source Consistency Rule', type: 'bool' },
    ],
  },
  {
    title: 'Deduplication',
    short: 'L04',
    icon: 'fi-rr-copy',
    fields: [
      { key: 'idempotency_key', label: 'idempotency_key', type: 'text' },
      { key: 'idempotent_operation_not_duplicate_executed', label: 'Duplicate Execution Block', type: 'bool' },
      { key: 'retry_parameters_match_authorized_operation', label: 'Invalid Retry Block', type: 'bool' },
      { key: 'payload_not_previously_consumed', label: 'Replay Attack Quarantine', type: 'bool' },
      { key: 'reused_information_not_expired', label: 'Expired Information Reuse Block', type: 'bool' },
      { key: 'resource_commitment_not_duplicated', label: 'Duplicate Resource Commitment Block', type: 'bool' },
    ],
  },
  {
    title: 'Data & Schema',
    short: 'L05',
    icon: 'fi-rr-brackets-curly',
    fields: [
      { key: 'schema_id', label: 'schema_id', type: 'text' },
      { key: 'payload_structurally_and_syntactically_valid', label: 'Malformed Payload Rejection', type: 'bool' },
      { key: 'payload_signature_verified', label: 'Invalid Signature Rejection', type: 'bool' },
      { key: 'payload_version_compatible', label: 'Schema Version Mismatch Block', type: 'bool' },
      { key: 'payload_required_fields_present', label: 'Missing Mandatory Field Block', type: 'bool' },
      { key: 'data_within_configured_validity_threshold', label: 'Stale Data Rejection', type: 'bool' },
      { key: 'payload_integrity_verified', label: 'Corrupt Payload Rejection', type: 'bool' },
      { key: 'independent_data_sources_consistent', label: 'Inconsistent Data Flagging', type: 'bool' },
    ],
  },
  {
    title: 'Policy & Authority',
    short: 'L06',
    icon: 'fi-rr-key',
    fields: [
      { key: 'authority_id', label: 'authority_id', type: 'text' },
      { key: 'action_within_authorized_scope', label: 'Unauthorized Action Block', type: 'bool' },
      { key: 'transaction_within_configured_financial_limits', label: 'Spend Ceiling Violation Block', type: 'bool' },
      { key: 'cumulative_spending_within_configured_time_based_limits', label: 'Velocity Limit Block', type: 'bool' },
      { key: 'delegation_chain_established', label: 'Invalid Delegation Block', type: 'bool' },
      { key: 'granting_authority_active', label: 'Expired Authority Block', type: 'bool' },
      { key: 'counterparty_not_prohibited', label: 'Restricted Counterparty Block', type: 'bool' },
      { key: 'action_within_configured_geographic_restrictions', label: 'Geographic Policy Block', type: 'bool' },
      { key: 'policy_version_unchanged_or_reevaluated', label: 'Policy Version Mismatch Block', type: 'bool' },
    ],
  },
  {
    title: 'Decision & Evaluation',
    short: 'L07',
    icon: 'fi-rr-scale-balanced',
    fields: [
      { key: 'decision_id', label: 'decision_id', type: 'text' },
      { key: 'utility_meets_configured_threshold', label: 'Minimum Utility Threshold', type: 'bool' },
      { key: 'option_within_maximum_permitted_economic_cost', label: 'Maximum Cost Threshold', type: 'bool' },
      { key: 'option_within_permitted_risk', label: 'Maximum Risk Threshold', type: 'bool' },
      { key: 'option_satisfies_mandatory_service_conditions', label: 'SLA Violation Block', type: 'bool' },
      { key: 'commitment_within_available_provider_capacity', label: 'Insufficient Capacity Block', type: 'bool' },
      { key: 'selected_option_policy_allowed', label: 'Policy-Disallowed Option Block', type: 'bool' },
      { key: 'expected_cost_within_permitted_economic_return', label: 'Negative Economic Return Block', type: 'bool' },
    ],
  },
  {
    title: 'Negotiation',
    short: 'L08',
    icon: 'fi-rr-handshake',
    fields: [
      { key: 'offer_id', label: 'offer_id', type: 'text' },
      { key: 'offer_within_declared_validity_period', label: 'Expired Offer Rejection', type: 'bool' },
      { key: 'counteroffer_authorized', label: 'Unauthorized Counteroffer Block', type: 'bool' },
      { key: 'execution_parameters_match_accepted_agreement', label: 'Agreement Parameter Mismatch Block', type: 'bool' },
      { key: 'negotiated_terms_within_permitted_price_thresholds', label: 'Out-of-Policy Price Block', type: 'bool' },
      { key: 'negotiated_terms_satisfy_mandatory_contractual_constraints', label: 'Contract Constraint Violation Block', type: 'bool' },
      { key: 'counterparty_meets_identity_compliance_capability_requirements', label: 'Invalid Counterparty Block', type: 'bool' },
    ],
  },
  {
    title: 'Reservation',
    short: 'L09',
    icon: 'fi-rr-calendar-clock',
    fields: [
      { key: 'resource_id', label: 'resource_id', type: 'text' },
      { key: 'commitment_within_available_allocation', label: 'Over-Allocation Block', type: 'bool' },
      { key: 'reservation_validity_active', label: 'Expired Reservation Block', type: 'bool' },
      { key: 'commitment_initiated_by_authorized_participant', label: 'Unauthorized Resource Allocation Block', type: 'bool' },
      { key: 'resource_capacity_not_double_committed', label: 'Double Reservation Block', type: 'bool' },
      { key: 'available_capacity_meets_minimum_required_quantity', label: 'Capacity Shortfall Block', type: 'bool' },
    ],
  },
  {
    title: 'Crypto Payload',
    short: 'L10',
    icon: 'fi-rr-lock',
    fields: [
      { key: 'asset', label: 'asset', type: 'text' },
      { key: 'authorization_parameters_match_authorized_request', label: 'Parameter Mirroring Rule', type: 'bool' },
      { key: 'timestamp_drift_within_permitted_tolerance', label: 'Clock Variance Barrier', type: 'bool' },
      { key: 'signer_mapped_to_authorized_participant', label: 'Signer Identity Failure Block', type: 'bool' },
      { key: 'payload_serialization_valid', label: 'Serialization Integrity Block', type: 'bool' },
    ],
  },
  {
    title: 'Settlement',
    short: 'L11',
    icon: 'fi-rr-bolt',
    fields: [
      { key: 'transaction_hash', label: 'transaction_hash', type: 'text' },
      { key: 'simulation_does_not_predict_on_chain_failure', label: 'EVM Revert Prevention Gate', type: 'bool' },
      { key: 'payload_not_already_spent', label: 'Ledger Double-Spend Freeze', type: 'bool' },
      { key: 'sponsoring_account_above_configured_gas_reserve', label: 'Sponsorship Gas Tank Guard', type: 'bool' },
      { key: 'available_liquidity_satisfies_transaction', label: 'Insufficient Liquidity Block', type: 'bool' },
    ],
  },
  {
    title: 'Network Infra',
    short: 'L12',
    icon: 'fi-rr-signal-stream',
    fields: [
      { key: 'endpoint', label: 'endpoint', type: 'text' },
      { key: 'connection_within_configured_latency_and_inactivity_thresholds', label: 'Stale Connection Disconnection Rule', type: 'bool' },
      { key: 'payload_multiplexing_stream_valid', label: 'Packet Fragment Interception Gate', type: 'bool' },
      { key: 'communication_endpoint_authenticated_and_authorized', label: 'Unauthorized Endpoint Block', type: 'bool' },
      { key: 'operation_within_configured_network_timeout', label: 'Transport Timeout Rule', type: 'bool' },
      { key: 'machine_message_not_duplicate', label: 'Duplicate Message Rejection', type: 'bool' },
    ],
  },
  {
    title: 'Oracle & Volatility',
    short: 'L13',
    icon: 'fi-rr-chart-line-up',
    fields: [
      { key: 'oracle_reference', label: 'oracle_reference', type: 'text' },
      { key: 'costs_within_permitted_transaction_yield', label: 'Negative Margin Execution Block', type: 'bool' },
      { key: 'price_information_within_configured_freshness_threshold', label: 'Stale Pricing Feed Rejection', type: 'bool' },
      { key: 'oracle_feeds_within_permitted_divergence_tolerance', label: 'Oracle Divergence Block', type: 'bool' },
      { key: 'environmental_conditions_within_configured_thresholds', label: 'Environmental Limit Block', type: 'bool' },
    ],
  },
  {
    title: 'Compliance',
    short: 'L14',
    icon: 'fi-rr-shield-check',
    fields: [
      { key: 'verified_identity_token', label: 'verified_identity_token', type: 'text' },
      { key: 'counterparty_has_required_identity_or_compliance_credentials', label: 'Credential Verification Gate', type: 'bool' },
      { key: 'hardware_identity_maps_to_registered_controlling_entity', label: 'Machine Proof-of-Ownership Rule', type: 'bool' },
      { key: 'participant_not_prohibited_by_sanctions', label: 'Sanctions Enforcement Rule', type: 'bool' },
      { key: 'processing_satisfies_geographic_data_handling_restrictions', label: 'Data Residency Violation Block', type: 'bool' },
      { key: 'privacy_and_data_processing_requirements_satisfied', label: 'Privacy Processing Block', type: 'bool' },
    ],
  },
  {
    title: 'Fulfillment',
    short: 'L15',
    icon: 'fi-rr-truck-side',
    fields: [
      { key: 'fulfillment_id', label: 'fulfillment_id', type: 'text' },
      { key: 'telemetry_identity_consistent', label: 'Sensor Mismatch Disqualification', type: 'bool' },
      { key: 'fulfillment_within_permitted_coordinates', label: 'Geographic Boundary Validation Rule', type: 'bool' },
      { key: 'delivered_quantity_meets_contracted_minimum', label: 'Under-Delivery Block', type: 'bool' },
      { key: 'delivery_within_permitted_window', label: 'Late Fulfillment Rule', type: 'bool' },
    ],
  },
  {
    title: 'Recovery',
    short: 'L16',
    icon: 'fi-rr-life-ring',
    fields: [
      { key: 'failure_id', label: 'failure_id', type: 'text' },
      { key: 'retry_count_within_configured_limit', label: 'Retry Ceiling Rule', type: 'bool' },
      { key: 'recovery_action_not_duplicate_transaction', label: 'Duplicate Recovery Block', type: 'bool' },
      { key: 'compensation_contractual_and_policy_conditions_satisfied', label: 'Compensation Eligibility Rule', type: 'bool' },
      { key: 'reversal_allowed_or_not_attempted', label: 'Irreversible Transaction Protection', type: 'bool' },
      { key: 'provider_within_configured_failure_thresholds', label: 'Failed Provider Isolation', type: 'bool' },
    ],
  },
  {
    title: 'Audit & Dispute',
    short: 'L17',
    icon: 'fi-rr-list-check',
    fields: [
      { key: 'audit_id', label: 'audit_id', type: 'text' },
      { key: 'financial_state_within_permitted_ledger_divergence', label: 'Balance Asymmetry System Lock', type: 'bool' },
      { key: 'incoming_signature_not_historical_replay', label: 'Replay Attack Quarantine Isolation', type: 'bool' },
      { key: 'settlement_corresponds_to_fulfillment_result', label: 'Transaction-Fulfillment Mismatch Block', type: 'bool' },
      { key: 'finalized_transaction_has_corresponding_records', label: 'Orphan Transaction Detection', type: 'bool' },
      { key: 'discrepancies_resolved_or_escalated', label: 'Unresolved Dispute Escalation', type: 'bool' },
    ],
  },
  {
    title: 'Workflow State',
    short: 'L18',
    icon: 'fi-rr-diagram-project',
    fields: [
      { key: 'workflow_id', label: 'workflow_id', type: 'text' },
      { key: 'action_permitted_from_current_workflow_state', label: 'Invalid State Transition Block', type: 'bool' },
      { key: 'required_preceding_events_and_acknowledgements_present', label: 'Missing Precondition Block', type: 'bool' },
      { key: 'event_satisfies_mandatory_sequence_constraints', label: 'Out-of-Order Event Block', type: 'bool' },
      { key: 'workflow_within_configured_lifecycle_window', label: 'Workflow Timeout Rule', type: 'bool' },
      { key: 'mandatory_participating_systems_resolved', label: 'Unresolved Distributed Commit Block', type: 'bool' },
    ],
  },
  {
    title: 'Security & Governance',
    short: 'L19',
    icon: 'fi-rr-shield-keyhole',
    fields: [
      { key: 'security_identity', label: 'security_identity', type: 'text' },
      { key: 'private_keys_within_approved_secure_boundary', label: 'Private Key Export Block', type: 'bool' },
      { key: 'credentials_not_compromised', label: 'Credential Exposure Block', type: 'bool' },
      { key: 'identity_has_current_authorization', label: 'Unauthorized Access Block', type: 'bool' },
      { key: 'activity_within_configured_security_thresholds', label: 'Anomalous Activity Freeze', type: 'bool' },
    ],
  },
  {
    title: 'Commerce Overlay (UC2)',
    short: 'UC2',
    icon: 'fi-rr-shopping-cart',
    fields: [
      { key: 'authorized_amount', label: 'authorized_amount', type: 'text' },
      { key: 'purchase_within_authorized_commercial_intent', label: 'Mandate Scope Violation Block', type: 'bool' },
      { key: 'merchant_permitted_by_active_mandate', label: 'Merchant Restriction Block', type: 'bool' },
      { key: 'cart_unmutated_or_reauthorized', label: 'Cart Mutation Authorization Block', type: 'bool' },
      { key: 'purchase_within_autonomous_spending_authority', label: 'Spending Limit Block', type: 'bool' },
      { key: 'mandate_not_expired', label: 'Expired Intent Block', type: 'bool' },
      { key: 'checkout_state_permits_payment_execution', label: 'Order State Violation Block', type: 'bool' },
    ],
  },
];

export const M2M_DEFAULT = JSON.parse(JSON.stringify(M2M_DEFAULT_INPUTS));

export const M2M_FIELD_LABELS = {
  machine_id: 'machine_id',
  identity_authenticated: 'Unknown Identity Rejection',
  credential_within_validity_period: 'Expired Credential Block',
  identity_not_revoked_or_suspended: 'Revoked Identity Block',
  provider_satisfies_mandatory_requirements: 'Capability Mismatch Rule',
  endpoint_authenticated_and_authorized: 'Endpoint Authenticity Rule',
  request_id: 'request_id',
  request_identity_present: 'Missing Request Identity Block',
  delegating_authority_authenticated: 'Invalid Delegation Block',
  request_execution_window_active: 'Expired Request Block',
  authorized_parameters_unmodified_or_revalidated: 'Parameter Integrity Rule',
  downstream_actions_bound_to_related_request: 'Correlation Integrity Rule',
  scope_not_expanded_without_authorization: 'Unauthorized Scope Expansion Block',
  source_id: 'source_id',
  source_authenticated_and_authorized: 'Unauthorized Source Block',
  source_lineage_established: 'Provenance Integrity Rule',
  information_within_configured_validity_period: 'Source Freshness Rule',
  material_transformations_recorded: 'Transformation Disclosure Rule',
  information_bound_to_originating_request: 'Response Binding Rule',
  independent_sources_consistent: 'Source Consistency Rule',
  idempotency_key: 'idempotency_key',
  idempotent_operation_not_duplicate_executed: 'Duplicate Execution Block',
  retry_parameters_match_authorized_operation: 'Invalid Retry Block',
  payload_not_previously_consumed: 'Replay Attack Quarantine',
  reused_information_not_expired: 'Expired Information Reuse Block',
  resource_commitment_not_duplicated: 'Duplicate Resource Commitment Block',
  schema_id: 'schema_id',
  payload_structurally_and_syntactically_valid: 'Malformed Payload Rejection',
  payload_signature_verified: 'Invalid Signature Rejection',
  payload_version_compatible: 'Schema Version Mismatch Block',
  payload_required_fields_present: 'Missing Mandatory Field Block',
  data_within_configured_validity_threshold: 'Stale Data Rejection',
  payload_integrity_verified: 'Corrupt Payload Rejection',
  independent_data_sources_consistent: 'Inconsistent Data Flagging',
  authority_id: 'authority_id',
  action_within_authorized_scope: 'Unauthorized Action Block',
  transaction_within_configured_financial_limits: 'Spend Ceiling Violation Block',
  cumulative_spending_within_configured_time_based_limits: 'Velocity Limit Block',
  delegation_chain_established: 'Invalid Delegation Block',
  granting_authority_active: 'Expired Authority Block',
  counterparty_not_prohibited: 'Restricted Counterparty Block',
  action_within_configured_geographic_restrictions: 'Geographic Policy Block',
  policy_version_unchanged_or_reevaluated: 'Policy Version Mismatch Block',
  decision_id: 'decision_id',
  utility_meets_configured_threshold: 'Minimum Utility Threshold',
  option_within_maximum_permitted_economic_cost: 'Maximum Cost Threshold',
  option_within_permitted_risk: 'Maximum Risk Threshold',
  option_satisfies_mandatory_service_conditions: 'SLA Violation Block',
  commitment_within_available_provider_capacity: 'Insufficient Capacity Block',
  selected_option_policy_allowed: 'Policy-Disallowed Option Block',
  expected_cost_within_permitted_economic_return: 'Negative Economic Return Block',
  offer_id: 'offer_id',
  offer_within_declared_validity_period: 'Expired Offer Rejection',
  counteroffer_authorized: 'Unauthorized Counteroffer Block',
  execution_parameters_match_accepted_agreement: 'Agreement Parameter Mismatch Block',
  negotiated_terms_within_permitted_price_thresholds: 'Out-of-Policy Price Block',
  negotiated_terms_satisfy_mandatory_contractual_constraints: 'Contract Constraint Violation Block',
  counterparty_meets_identity_compliance_capability_requirements: 'Invalid Counterparty Block',
  resource_id: 'resource_id',
  commitment_within_available_allocation: 'Over-Allocation Block',
  reservation_validity_active: 'Expired Reservation Block',
  commitment_initiated_by_authorized_participant: 'Unauthorized Resource Allocation Block',
  resource_capacity_not_double_committed: 'Double Reservation Block',
  available_capacity_meets_minimum_required_quantity: 'Capacity Shortfall Block',
  asset: 'asset',
  authorization_parameters_match_authorized_request: 'Parameter Mirroring Rule',
  timestamp_drift_within_permitted_tolerance: 'Clock Variance Barrier',
  signer_mapped_to_authorized_participant: 'Signer Identity Failure Block',
  payload_serialization_valid: 'Serialization Integrity Block',
  transaction_hash: 'transaction_hash',
  simulation_does_not_predict_on_chain_failure: 'EVM Revert Prevention Gate',
  payload_not_already_spent: 'Ledger Double-Spend Freeze',
  sponsoring_account_above_configured_gas_reserve: 'Sponsorship Gas Tank Guard',
  available_liquidity_satisfies_transaction: 'Insufficient Liquidity Block',
  endpoint: 'endpoint',
  connection_within_configured_latency_and_inactivity_thresholds: 'Stale Connection Disconnection Rule',
  payload_multiplexing_stream_valid: 'Packet Fragment Interception Gate',
  communication_endpoint_authenticated_and_authorized: 'Unauthorized Endpoint Block',
  operation_within_configured_network_timeout: 'Transport Timeout Rule',
  machine_message_not_duplicate: 'Duplicate Message Rejection',
  oracle_reference: 'oracle_reference',
  costs_within_permitted_transaction_yield: 'Negative Margin Execution Block',
  price_information_within_configured_freshness_threshold: 'Stale Pricing Feed Rejection',
  oracle_feeds_within_permitted_divergence_tolerance: 'Oracle Divergence Block',
  environmental_conditions_within_configured_thresholds: 'Environmental Limit Block',
  verified_identity_token: 'verified_identity_token',
  counterparty_has_required_identity_or_compliance_credentials: 'Credential Verification Gate',
  hardware_identity_maps_to_registered_controlling_entity: 'Machine Proof-of-Ownership Rule',
  participant_not_prohibited_by_sanctions: 'Sanctions Enforcement Rule',
  processing_satisfies_geographic_data_handling_restrictions: 'Data Residency Violation Block',
  privacy_and_data_processing_requirements_satisfied: 'Privacy Processing Block',
  fulfillment_id: 'fulfillment_id',
  telemetry_identity_consistent: 'Sensor Mismatch Disqualification',
  fulfillment_within_permitted_coordinates: 'Geographic Boundary Validation Rule',
  delivered_quantity_meets_contracted_minimum: 'Under-Delivery Block',
  delivery_within_permitted_window: 'Late Fulfillment Rule',
  failure_id: 'failure_id',
  retry_count_within_configured_limit: 'Retry Ceiling Rule',
  recovery_action_not_duplicate_transaction: 'Duplicate Recovery Block',
  compensation_contractual_and_policy_conditions_satisfied: 'Compensation Eligibility Rule',
  reversal_allowed_or_not_attempted: 'Irreversible Transaction Protection',
  provider_within_configured_failure_thresholds: 'Failed Provider Isolation',
  audit_id: 'audit_id',
  financial_state_within_permitted_ledger_divergence: 'Balance Asymmetry System Lock',
  incoming_signature_not_historical_replay: 'Replay Attack Quarantine Isolation',
  settlement_corresponds_to_fulfillment_result: 'Transaction-Fulfillment Mismatch Block',
  finalized_transaction_has_corresponding_records: 'Orphan Transaction Detection',
  discrepancies_resolved_or_escalated: 'Unresolved Dispute Escalation',
  workflow_id: 'workflow_id',
  action_permitted_from_current_workflow_state: 'Invalid State Transition Block',
  required_preceding_events_and_acknowledgements_present: 'Missing Precondition Block',
  event_satisfies_mandatory_sequence_constraints: 'Out-of-Order Event Block',
  workflow_within_configured_lifecycle_window: 'Workflow Timeout Rule',
  mandatory_participating_systems_resolved: 'Unresolved Distributed Commit Block',
  security_identity: 'security_identity',
  private_keys_within_approved_secure_boundary: 'Private Key Export Block',
  credentials_not_compromised: 'Credential Exposure Block',
  identity_has_current_authorization: 'Unauthorized Access Block',
  activity_within_configured_security_thresholds: 'Anomalous Activity Freeze',
  authorized_amount: 'Authorized Amount',
  purchase_within_authorized_commercial_intent: 'Mandate Scope Violation Block',
  merchant_permitted_by_active_mandate: 'Merchant Restriction Block',
  cart_unmutated_or_reauthorized: 'Cart Mutation Authorization Block',
  purchase_within_autonomous_spending_authority: 'Spending Limit Block',
  mandate_not_expired: 'Expired Intent Block',
  checkout_state_permits_payment_execution: 'Order State Violation Block',
  agentBudget: 'Agent Budget',
};