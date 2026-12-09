# Vynqe — React Decision Engine
live :https://rtb-x402-demo-v3.vercel.app/
Vynqe is an interactive, browser-based decision-governance demonstration for two machine decision environments:

- **M2M** — whether an autonomous machine-to-machine purchase or payment should be authorized.
- **RTB** — whether a real-time-bidding system should place a bid.

It visualizes a governed versus ungoverned decision path, lets users change the underlying signals manually or through predefined scenarios, and explains the resulting readiness, economic impact, and rule outcomes.

This project is a React/Vite/Tailwind implementation of the Vynqe decision-engine concept. It runs entirely in the browser. It does not make real payments, place real bids, call an external language model, or connect to an auction, wallet, or blockchain system.

---

## Table of contents

- [What the application does](#what-the-application-does)
- [How a decision works](#how-a-decision-works)
- [M2M machine-commerce mode](#m2m-machine-commerce-mode)
- [RTB bidding mode](#rtb-bidding-mode)
- [Governance on versus governance off](#governance-on-versus-governance-off)
- [Main user workflows](#main-user-workflows)
- [Decision result model](#decision-result-model)
- [Project structure](#project-structure)
- [Architecture and data flow](#architecture-and-data-flow)
- [Core engine math](#core-engine-math)
- [Adding or changing rules](#adding-or-changing-rules)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Available scripts](#available-scripts)
- [Build and deployment](#build-and-deployment)
- [Testing and validation](#testing-and-validation)
- [Limitations](#limitations)

---

## What the application does

Vynqe separates the *facts* about an opportunity from the *policy layer* that decides what may happen.

For M2M, it evaluates signals such as identity validity, payload integrity, authorized spending, merchant approval, sanctions, settlement, and fulfillment.

For RTB, it evaluates signals such as geographic alignment, audience alignment, placement eligibility, campaign budget, frequency status, context conflict, signal freshness, floor CPM, and predicted value CPM.

The interface exposes these concepts through:

- A **M2M / RTB** page switch.
- A **Vynqe: On / Vynqe: Off** governance switch.
- A **Manual** step-by-step wizard.
- Preset **scenarios** that intentionally break or satisfy selected signals.
- An animated decision flow showing the route through Vynqe.
- A **Why** panel explaining the score and failures.
- A **Reasoning** panel showing the decision trace.
- A **Raw rules** view for the underlying rule catalog.
- A local, deterministic **AI Assistant** panel.

---

## How a decision works

Both environments use the same generic evaluation pipeline:

```text
Inputs
  -> derive normalized signals
  -> calculate dimension scores
  -> calculate weighted coherence
  -> check hard-stop rules
  -> apply readiness thresholds
  -> apply high-severity review caps
  -> run the environment-specific action
  -> build trace and explanation
  -> return economic impact
```

The implementation is in [src/engine/decisionEngine.js](/Users/ved/Desktop/Projects/Vynqe%20-%20React%20Decision%20Engine%20x402%20RTB/src/engine/decisionEngine.js).

The pipeline is synchronous and deterministic. A governed evaluation has no network request, random delay, or external model call.

### 1. Dimension scoring

The active environment's configuration calculates a score from `0` to `100` for each dimension.

### 2. Coherence

Dimension scores are combined using the environment's weights.

```text
coherence = round(sum(dimensionScore * dimensionWeight))
```

The project maps coherence to a label:

| Coherence | Label |
|---|---|
| 90–100 | HIGH COHERENCE |
| 75–89 | COHERENT |
| 60–74 | DEGRADED |
| Below 60 | BROKEN |

### 3. Hard stops

Hard-stop rules are checked against the normalized signals. The first matching hard stop blocks the outcome regardless of coherence.

For M2M, hard stops include failed authentication, revoked or suspended identity, invalid signatures, financial-limit violations, prohibited counterparties, double-spend signals, sanctions restrictions, compromised credentials, expired mandates, and insufficient autonomous authority.

For RTB, hard stops include an ineligible placement, exhausted budget, exceeded frequency cap, or severe context conflict.

### 4. Readiness

The generic readiness logic first checks hard stops, then uses environment-specific thresholds:

- **READY** — coherent enough and no blocking rule failed.
- **REVIEW** — above the review threshold but below the ready threshold, or capped by a serious soft-rule failure.
- **NOT_READY** or **BLOCKED** — below readiness or stopped by a hard rule.
- **CONDITIONAL** is recognized by the UI engine but is not currently emitted by either built-in configuration.

### 5. Environment action

Only after readiness is determined does the environment-specific decision function choose an action:

- M2M: authorize or block the transaction.
- RTB: submit or withhold a bid.

### 6. Economic impact

The result includes a demonstration-only economic representation:

- M2M reports an authorized payment or withheld payment.
- RTB reports a synthetic bid CPM or withheld CPM.

These values are illustrative and are not financial instructions or live transactions.

---

## M2M machine-commerce mode

M2M stands for machine-to-machine commerce and payment authorization.

The implementation is configured in [src/config/m2mConfig.js](/Users/ved/Desktop/Projects/Vynqe%20-%20React%20Decision%20Engine%20x402%20RTB/src/config/m2mConfig.js).

### M2M inputs

The M2M input tree contains identifiers and compliance signals covering:

- Machine and endpoint identity.
- Credential validity and revocation.
- Request and delegation intent.
- Source provenance and data freshness.
- Idempotency and duplicate execution.
- Payload structure, signatures, and integrity.
- Commercial scope and financial limits.
- Decision and negotiation terms.
- Offers, commitments, and reservation capacity.
- Ledger and signature settlement.
- Network communication.
- Oracle and environmental information.
- Identity, sanctions, privacy, and geographic restrictions.
- Fulfillment and recovery.
- Workflow sequence.
- Security boundaries and compromised credentials.
- Autonomous purchase mandate and checkout state.
- Authorized amount.

The defaults in `M2M_DEFAULT_INPUTS` represent a healthy baseline. Most rule signals begin as `true`; selected identifiers begin as `"provided"`.

### M2M dimensions

The governed M2M configuration uses six weighted dimensions:

| Dimension | Weight |
|---|---:|
| Identity & Security | 20% |
| Request & Data Integrity | 20% |
| Policy & Authority | 20% |
| Decision & Negotiation | 15% |
| Settlement & Infrastructure | 15% |
| Fulfillment & Recovery | 10% |

Each dimension averages the rule signals assigned to it. Every satisfied boolean signal contributes `100 / numberOfSignals` to that dimension.

### M2M thresholds

M2M uses the following readiness thresholds:

- READY at coherence `>= 80`.
- REVIEW at coherence `>= 60`.
- NOT_READY or BLOCKED below 60.

M2M uses **BLOCKED** as the blocked label for its hard-stop path.

### M2M actions

When M2M readiness is READY, the action is:

```text
AUTHORIZE TRANSACTION $<authorized_amount>
```

The economic impact records `paymentAuthorized` and the synthetic path `Vynqe -> Treasury -> M2M`.

When readiness is not READY, the action is:

```text
BLOCK_TRANSACTION
```

The economic impact withholds `authorized_amount`.

### M2M scenarios

The built-in scenarios include:

- Commerce ready.
- Negotiation with price outside policy.
- Delegation mandate scope violation.
- Dispute recovery with ledger drift.
- Capability exchange with a merchant that is not allowlisted.

These are visible in the right-hand control panel and can be previewed before use.

---

## RTB bidding mode

RTB mode answers whether a machine should bid in an advertising auction.

The implementation is configured in [src/config/rtbConfig.js](/Users/ved/Desktop/Projects/Vynqe%20-%20React%20Decision%20Engine%20x402%20RTB/src/config/rtbConfig.js).

### RTB inputs

RTB inputs include:

- Campaign objective.
- Geographic alignment.
- Audience alignment.
- Placement eligibility.
- Frequency status.
- Remaining campaign budget.
- Floor CPM.
- Predicted value CPM.
- Context conflict.
- Signal freshness.

### RTB dimensions

| Dimension | Weight |
|---|---:|
| Context | 25% |
| Audience Alignment | 20% |
| Placement Eligibility | 15% |
| Budget Availability | 15% |
| Frequency Compliance | 10% |
| Signal Freshness | 5% |
| Value / Floor Economics | 10% |

### RTB readiness

RTB uses:

- READY at coherence `>= 75`.
- REVIEW at coherence `>= 60`.
- NOT_READY below 60.

### RTB bid calculation

When the governed RTB decision reaches READY:

```text
bidCPM = round(predictedValueCPM * 0.65, 2)
```

The `0.65` bid factor is exported as `RTB_BID_FACTOR`.

The current demo does not model a campaign-level bid cap.

### RTB scenarios

The built-in RTB scenarios include:

- Coherent/default case.
- Weak audience alignment.
- Severe context conflict.
- Exhausted budget.
- Exceeded frequency.
- Predicted value below the floor CPM.

---

## Governance on versus governance off

The header contains a global governance switch. It is shared between M2M and RTB, and its value remains selected while navigating between the two pages.

### With Vynqe: On

The full governed pipeline runs:

1. Dimension scores are calculated.
2. Coherence is weighted.
3. Hard stops are enforced.
4. Soft-rule failures can trigger REVIEW or cap a READY result.
5. The environment action may proceed or stop.
6. The flow is drawn as a closed four-node circle:

```text
AI / AD -> Vynqe -> M2M / BID -> Wallet / AD Exchange
```

### With Vynqe: Off

The engine calls `evaluateWithoutGovernance`.

This path:

- Skips dimension scoring.
- Skips weighted coherence.
- Skips hard stops.
- Skips readiness gates.
- Forces the environment-specific `decide()` function into its proceed branch.
- Runs an informational manual-rule checklist for comparison.
- Returns `BYPASSED` readiness and an amber, dashed unverified result.

The bypassed display uses a triangle instead of a circle:

```text
AI / AD -> M2M / BID -> Wallet / AD Exchange
```

The Vynqe node is absent. No governance decision is claimed to have occurred.

When governance is toggled after a result is already on screen, Vynqe immediately re-runs the decision for the active inputs in the newly selected mode.

---

## Main user workflows

### Switch environments

Use the M2M or RTB buttons in the header. Inputs and UI state are maintained independently for each page.

Changing pages:

- Keeps the global governance setting.
- Restores the selected page's previous inputs and UI state.
- Exits manual mode.

### Load a scenario

Use a scenario button in the control panel. Selecting one:

1. Replaces the active environment's inputs.
2. Clears the previous decision result.
3. Opens a scenario preview modal.
4. Shows the readiness preview and the first explanation for that state.

The scenario remains applied if the modal is closed.

### Use Manual mode

Manual mode opens a step-by-step wizard:

1. Enter or change the fields for the current rule group.
2. Continue through each group.
3. Review all values on the final step.
4. Select **Decide** to run the active engine.

Manual mode supports text, boolean, toggle, range, and numeric fields. The exact field types come from `M2M_SCHEMA` or `RTB_SCHEMA`.

### Run a decision

The **Get decision** button:

1. Enters processing state.
2. Increments the active run identifier.
3. Remounts the animated Outscreen for that run.
4. Evaluates the active inputs.
5. Animates the flow and rule/score updates.
6. Stores the final result in context.

A run can be restarted while a previous run is processing.

### Review a result

A completed governed result can show:

- Overall readiness and status badge.
- Coherence score and coherence label.
- Action label.
- Economic impact.
- Dimension pass/review/fail bars.
- Failed and warning reasons.
- Raw rule pass/fail trace.
- A **Why** narrative.
- Optional approve/reject overrides for REVIEW outcomes.

For the built-in M2M and RTB results, `READY`, `CONDITIONAL`, and `REVIEW` are mapped to investor-facing status labels as:

- READY → APPROVED
- REVIEW / CONDITIONAL → NEEDS EVALUATION
- NOT_READY / BLOCKED → BLOCKED
- BYPASSED → UNVERIFIED

### Reset

The reset button returns the active environment to its default inputs and resets its page UI state.

It does not change the global governance switch.

### Use the AI Assistant

After a governed result exists, the robot button opens a deterministic assistant panel.

Supported subjects include:

- Why the decision happened.
- Which rules failed.
- What could fix the result.
- A simple explanation.
- Economic impact.
- Coherence score.
- What to change in Manual mode.

The assistant is rule-based. It does not send prompts to a remote API and does not use generated or probabilistic reasoning.

---

## Decision result model

The governed engine returns an object with fields such as:

```js
{
  coherenceScore,
  coherenceLabel,
  readiness,
  action,
  actionLabel,
  reasons,
  failedRules,
  warnings,
  economicImpact,
  dimensions,
  trace,
  explanation,
  evaluationTimeMs
}
```

The Ungoverned engine additionally returns:

```js
{
  bypassed: true,
  manualChecklist
}
```

It reports no coherence, dimensions, trace, reasons, or governed warnings because that governed calculation was deliberately skipped.

---

## Project structure

```text
.
├── public/
│   ├── bg.jpg, bg.svg, bg1.png, bg2.jpg, bg3.jpg
│   ├── outcome...
│   ├── refresh.svg
│   ├── robot.svg
│   ├── user-robot.svg
│   └── vynqe.svg
├── src/
│   ├── App.jsx                  # Top-level two-column application layout
│   ├── main.jsx                 # React entry point and provider mounting
│   ├── components/
│   │   ├── Header.jsx           # Environment navigation and global controls
│   │   ├── ControlPanel.jsx     # Scenarios and decision action
│   │   ├── ManualWizard.jsx     # Step-by-step manual input
│   │   ├── FieldGroup.jsx       # Field renderer
│   │   ├── CenterColumn.jsx     # Wizard/outscreen view switching
│   │   └── outscreen/
│   │       ├── Outscreen.jsx    # Animated governed/bypass flow
│   │       ├── WhyPanel.jsx
│   │       ├── ReasoningPanel.jsx
│   │       ├── RawRulesPanel.jsx
│   │       └── AIAssistantPanel.jsx
│   ├── config/
│   │   ├── m2mConfig.js         # M2M inputs, rules, dimensions, scenarios
│   │   └── rtbConfig.js         # RTB inputs, rules, dimensions, scenarios
│   ├── engine/
│   │   ├── decisionEngine.js    # Generic scoring and readiness engine
│   │   ├── manualRulebook.js
│   │   ├── reasoningNarrative.js
│   │   ├── aiAssistant.js
│   │   └── rawRules/
│   │       ├── m2mRules.js
│   │       └── rtbRules.js
│   ├── state/
│   │   └── VynqeContext.jsx     # Shared inputs, UI state, and run state
│   ├── assets/                  # Imported image assets
│   └── styles/
│       └── index.css            # Tailwind directives and global animations
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

---

## Architecture and data flow

### React context

[src/state/VynqeContext.jsx](/Users/ved/Desktop/Projects/Vynqe%20-%20React%20Decision%20Engine%20x402%20RTB/src/state/VynqeContext.jsx) owns:

- Active environment: M2M or RTB.
- Independent M2M inputs.
- Independent RTB inputs.
- Independent manual step and processing state for each environment.
- The global governance switch.
- Current decision result.
- Run identifiers.
- AI panel state.

### Configuration as schema

The M2M and RTB configuration modules provide the data consumed by both the engine and UI:

- Default inputs.
- Field schema.
- Scenarios.
- Dimension scoring functions.
- Hard-stop rules.
- Soft/advisory rules.
- Thresholds.
- Environment-specific decision function.

This means the manual wizard and preset scenarios are driven by configuration rather than separately maintained form markup.

### Outscreen rendering

[src/components/outscreen/Outscreen.jsx](/Users/ved/Desktop/Projects/Vynqe%20-%20React%20Decision%20Engine%20x402%20RTB/src/components/outscreen/Outscreen.jsx) owns the animated visualization. It intentionally updates SVG and node classes imperatively during its sequence, while React owns the application and result state. This allows the 60fps-style path animation to avoid re-rendering React on every frame.

### Deterministic assistant

[src/engine/aiAssistant.js](/Users/ved/Desktop/Projects/Vynqe%20-%20React%20Decision%20Engine%20x402%20RTB/src/engine/aiAssistant.js) maps question keywords to information already contained in the real decision result. It never generates a contradictory answer from a separate model.

---

## Core engine math

### Rule operators

The generic engine supports:

- `<`
- `<=`
- `>`
- `>=`
- `===`
- `!==`

A soft rule is failed when `ruleFails()` returns true. A hard stop is an ordered rule whose trigger immediately blocks the result.

### Soft-rule severity cap

If an aggregate score reaches READY, but at least one high- or critical-severity soft rule fails, readiness is capped at REVIEW.

This prevents one severe signal failure from being hidden by an otherwise strong weighted average.

### Explanation bands

The default explanation uses these dimension bands:

- Score `>= 85`: pass.
- Score `>= 60`: warning.
- Score `< 60`: fail.

---

## Adding or changing rules

To add or modify environment behavior, start with the appropriate configuration file:

- [src/config/m2mConfig.js](/Users/ved/Desktop/Projects/Vynqe%20-%20React%20Decision%20Engine%20x402%20RTB/src/config/m2mConfig.js)
- [src/config/rtbConfig.js](/Users/ved/Desktop/Projects/Vynqe%20-%20React%20Decision%20Engine%20x402%20RTB/src/config/rtbConfig.js)

Typical changes include:

1. Add a default input.
2. Add a field to the environment schema.
3. Add the signal to a dimension group.
4. Add or update hard-stop and soft-rule definitions.
5. Add a scenario that exercises it.
6. Update labels or derived signals.

Keep weights totaling `1.0` unless intentionally redesigning the score model.

For raw-rule catalog changes, also inspect:

- [src/engine/rawRules/m2mRules.js](/Users/ved/Desktop/Projects/Vynqe%20-%20React%20Decision%20Engine%20x402%20RTB/src/engine/rawRules/m2mRules.js)
- [src/engine/rawRules/rtbRules.js](/Users/ved/Desktop/Projects/Vynqe%20-%20React%20Decision%20Engine%20x402%20RTB/src/engine/rawRules/rtbRules.js)

---

## Tech stack

- React 18
- Vite 5
- Tailwind CSS 3
- PostCSS
- Autoprefixer
- Lucide React
- Browser ES modules

The application has no server-side runtime, database, authentication service, or external decision API.

---

## Getting started

### Requirements

- Node.js and npm
- A modern browser

### Installation

From the project directory:

```bash
npm install
```

### Development server

```bash
npm run dev
```

Open the URL printed by Vite, normally:

```text
http://localhost:5173
```

### Production build

```bash
npm run build
```

The optimized output is written to `dist/`.

### Preview the build

```bash
npm run preview
```

---

## Available scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create an optimized production build in `dist/` |
| `npm run preview` | Serve the production build locally for verification |

There is currently no test script or lint script in `package.json`.

---

## Build and deployment

The Vite build can be deployed as static files.

For the built-in asset paths such as `/vynqe.svg`, deploy at the domain root or update the asset references for a subdirectory deployment.

No environment variables are currently required.

---

## Testing and validation

There is no formal automated test suite in the current package.

Before a production-style deployment, at minimum verify:

1. A healthy M2M default result reaches READY.
2. A M2M hard-stop scenario reaches BLOCKED.
3. A healthy RTB default result reaches READY.
4. RTB budget and placement failures trigger NO_BID behavior.
5. Governance off produces a visibly bypassed/unverified result.
6. Toggling governance reruns the existing result.
7. Reset restores environment defaults.
8. Manual wizard values persist until reset or page navigation.
9. The AI Assistant is unavailable without a governed result.
10. Production build completes successfully.

---

## Limitations

This repository is a **demonstration engine**, not a production risk or payments system.

Important limitations:

- No real wallet or treasury integration.
- No real auction exchange integration.
- No blockchain or cryptographic verification.
- No live identity, sanctions, inventory, or ledger checks.
- No external compliance database.
- No persistent storage: refresh clears in-memory state.
- No authentication or authorization around the UI.
- No server-side audit log.
- No formal automated test suite.
- No external AI model.
- Economic values are synthetic and educational.
- The M2M and RTB configurations are demonstrative rule implementations and should not be treated as legal, financial, or regulatory advice.
