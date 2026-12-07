import { createContext, useContext, useMemo, useState, useCallback, useRef } from 'react';

import { M2M_CONFIG, M2M_SCHEMA, M2M_SCENARIOS, M2M_DEFAULT, M2M_DEFAULT_INPUTS, evaluateM2M } from '../config/m2mConfig.js';
import { RTB_CONFIG, RTB_SCHEMA, RTB_SCENARIOS, RTB_DEFAULT, RTB_DEFAULT_INPUTS, evaluateRTB } from '../config/rtbConfig.js';
import { evaluateWithoutGovernance } from '../engine/decisionEngine.js';
import { rtbRules } from '../engine/rawRules/rtbRules.js';
import { m2mRules } from '../engine/rawRules/m2mRules.js';

/* =========================================================================
   STATE — two independent input trees (m2m, rtb), each driven by its own
   config/schema in config/m2mConfig.js / config/rtbConfig.js. `ui` state
   is per-page since each page has its own wizard step count, but shares
   one shape. This is a React-context port of the original state.js.
========================================================================= */

function freshInputs(defaults) {
  return JSON.parse(JSON.stringify(defaults));
}

function freshUI() {
  return {
    manualMode: false,
    currentManualStep: 1,
    processing: false,
    result: null,
    revealedCount: 0,
    runId: 0,
    aiPanelOpen: false,
  };
}

const VynqeContext = createContext(null);

export function VynqeProvider({ children }) {
  const [activePage, setActivePageState] = useState('m2m');

  // Global, header-level toggle — NOT per-page. Holds its value across
  // m2m <-> RTB navigation, same as the product identity of "is Vynqe
  // governing this or not" should.
  const [governanceEnabled, setGovernanceEnabled] = useState(true);

  const [m2mInputs, setM2MInputs] = useState(() => freshInputs(M2M_DEFAULT_INPUTS));
  const [rtbInputs, setRtbInputs] = useState(() => freshInputs(RTB_DEFAULT_INPUTS));

  const [m2mUI, setM2MUIState] = useState(freshUI);
  const [rtbUI, setRtbUIState] = useState(freshUI);

  const isRtb = activePage === 'rtb';

  const activeInputs = isRtb ? rtbInputs : m2mInputs;
  const setActiveInputs = isRtb ? setRtbInputs : setM2MInputs;
  const activeUI = isRtb ? rtbUI : m2mUI;
  const setActiveUIState = isRtb ? setRtbUIState : setM2MUIState;

  const activeConfig = isRtb ? RTB_CONFIG : M2M_CONFIG;
  const activeSchema = isRtb ? RTB_SCHEMA : M2M_SCHEMA;
  const activeScenarios = isRtb ? RTB_SCENARIOS : M2M_SCENARIOS;
  const activeDefault = isRtb ? RTB_DEFAULT : M2M_DEFAULT;

  // Always-governed evaluation — used by ControlPanel's live dimension
  // pills. Those pills show underlying rule health regardless of the
  // governance toggle; they're the "what Vynqe would say" preview, not
  // the actual run outcome, so they deliberately don't fork on bypass.
  const evaluateActive = useCallback(
    (inputs) => (isRtb ? evaluateRTB(inputs) : evaluateM2M(inputs)),
    [isRtb]
  );

  // The evaluator Outscreen actually runs against — forks on the
  // governance toggle. This is the one true "did the transaction go
  // through, and how" path.
  const evaluateForRun = useCallback(
    (inputs) => {
      if (!governanceEnabled) {
        const rawRules = isRtb ? rtbRules : m2mRules;
        return evaluateWithoutGovernance(inputs, activeConfig, rawRules, isRtb ? 'rtb' : 'm2m');
      }
      return isRtb ? evaluateRTB(inputs) : evaluateM2M(inputs);
    },
    [isRtb, governanceEnabled, activeConfig]
  );

  /** Patch one or more fields on the active page's input tree. */
  const patchInputs = useCallback(
    (patch) => {
      setActiveInputs((prev) => ({ ...prev, ...patch }));
    },
    [setActiveInputs]
  );

  /** Replace the active page's input tree wholesale (scenario load / reset). */
  const replaceInputs = useCallback(
    (nextState) => {
      setActiveInputs(JSON.parse(JSON.stringify(nextState)));
    },
    [setActiveInputs]
  );

  /** Patch the active page's ui state. */
  const patchUI = useCallback(
    (patch) => {
      setActiveUIState((prev) => ({ ...prev, ...patch }));
    },
    [setActiveUIState]
  );

  const setActivePage = useCallback((page) => {
    const next = page === 'rtb' ? 'rtb' : 'm2m';
    // Exiting a page always drops manual mode, mirroring app.js's navigate().
    setM2MUIState((prev) => (prev.manualMode ? { ...prev, manualMode: false } : prev));
    setRtbUIState((prev) => (prev.manualMode ? { ...prev, manualMode: false } : prev));
    setActivePageState(next);
  }, []);

  /** Reset the active page's inputs + ui back to defaults (header Reset button). */
  const resetActive = useCallback(() => {
    replaceInputs(activeDefault);
    setActiveUIState(freshUI());
  }, [activeDefault, replaceInputs, setActiveUIState]);

  /** Kicks off a new decision run: flips into processing, bumps runId so the
   *  Outscreen sequence effect picks it up. */
  const runDecision = useCallback(() => {
    // Always restarts, even mid-processing (mirrors handleAiEvaluate, which
    // cancels an in-flight run and kicks off a fresh one). The Outscreen
    // instance for the previous runId unmounts and cancels its own
    // in-flight animation as part of the remount.
    setActiveUIState((prev) => ({ ...prev, manualMode: false, processing: true, result: null, runId: prev.runId + 1 }));
  }, [setActiveUIState]);

  // Tracks whether the active page currently has a completed decision,
  // read imperatively inside toggleGovernance so flipping the switch can
  // decide whether to auto-replay. A ref (not activeUI.result directly)
  // because toggleGovernance's identity must stay stable across renders —
  // recreating it every time a decision completes would tear down the
  // Header button's click handler mid-interaction.
  const activeUIRef = useRef(activeUI);
  activeUIRef.current = activeUI;

  /** Flips the global governance toggle. If the active page already has a
   *  completed decision on screen, immediately re-runs it against the same
   *  inputs in the new mode — the toggle behaves as a live A/B lever, not
   *  just a setting for the next click. */
  const toggleGovernance = useCallback(() => {
    setGovernanceEnabled((prev) => !prev);
    if (activeUIRef.current.result) {
      runDecision();
    }
  }, [runDecision]);

  /** Called by the Outscreen sequence once it lands on a final verdict. */
  const finishDecision = useCallback(
    (result) => {
      patchUI({ processing: false, result });
    },
    [patchUI]
  );

  /** Toggles the AI Assistant panel open/closed for the active page. */
  const toggleAIPanel = useCallback(() => {
    setActiveUIState((prev) => ({ ...prev, aiPanelOpen: !prev.aiPanelOpen }));
  }, [setActiveUIState]);

  const value = useMemo(
    () => ({
      activePage,
      setActivePage,
      governanceEnabled,
      toggleGovernance,
      activeInputs,
      patchInputs,
      replaceInputs,
      activeUI,
      patchUI,
      activeConfig,
      activeSchema,
      activeScenarios,
      activeDefault,
      evaluateActive,
      evaluateForRun,
      resetActive,
      runDecision,
      finishDecision,
      toggleAIPanel,
    }),
    [
      activePage,
      setActivePage,
      governanceEnabled,
      toggleGovernance,
      activeInputs,
      patchInputs,
      replaceInputs,
      activeUI,
      patchUI,
      activeConfig,
      activeSchema,
      activeScenarios,
      activeDefault,
      evaluateActive,
      evaluateForRun,
      resetActive,
      runDecision,
      finishDecision,
      toggleAIPanel,
    ]
  );

  return <VynqeContext.Provider value={value}>{children}</VynqeContext.Provider>;
}

export function useVynqe() {
  const ctx = useContext(VynqeContext);
  if (!ctx) throw new Error('useVynqe must be used within a VynqeProvider');
  return ctx;
}