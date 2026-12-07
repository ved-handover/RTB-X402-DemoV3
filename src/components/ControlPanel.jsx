import { useEffect, useState } from 'react';

import { useVynqe } from '../state/VynqeContext.jsx';
import bgImage from '../assets/bg.jpg';

const PANEL =
  'bg-white border border-[#E4E4DF] rounded-[14px] shadow-[0_1px_2px_rgba(20,20,15,0.04)]';

const SECTION_TITLE =
  "text-[9.5px] font-['Sora'] uppercase tracking-[0.09em] text-[#A6A8AC] mt-[2px] mb-[7px]";

const MANUAL_BTN_BASE =
  "w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-[10px] shrink-0 text-[12.5px] font-bold font-['Sora'] border transition-colors duration-150 active:scale-[0.98] disabled:opacity-50 disabled:cursor-default";

const MANUAL_BTN_OFF = `${MANUAL_BTN_BASE} border-[#C9CEF5] bg-[#ECEEFB] text-[#3B4CCA] hover:bg-[#3B4CCA] hover:text-white`;

const MANUAL_BTN_ON = `${MANUAL_BTN_BASE} border-[#3B4CCA] bg-[#3B4CCA] text-white`;

const SCENARIO_BTN =
  'border border-[#D3D3CC] bg-white text-[#4A4D54] text-[11px] font-medium px-[9px] py-[5px] rounded-lg transition-colors duration-150 hover:border-[#3B4CCA] hover:text-[#3B4CCA] hover:bg-[#ECEEFB] disabled:opacity-50 disabled:cursor-default';

const RULE_ROW =
  'flex items-center justify-between gap-2.5 py-2 border-b border-[#EDEDE9] last:border-b-0';

const RULE_NAME =
  "text-[11.5px] text-[#4A4D54] font-medium flex items-center gap-[7px] [&>i]:text-[12.5px] [&>i]:text-[#A6A8AC]";

const RULE_PILL_BASE =
  "font-['Sora'] text-[9.5px] font-bold tracking-[0.04em] px-2 py-[3px] rounded-full border border-[#D3D3CC] text-[#797C82]";

const RULE_PILL_ON = `${RULE_PILL_BASE} bg-[#E7F4EC] border-[#BFE3CE] text-[#1E7B4D]`;

const RULE_PILL_OFF = `${RULE_PILL_BASE} bg-[#F4F4F1]`;

const DECIDE_BTN =
  "w-full flex items-center justify-center gap-2 px-3.5 py-3 rounded-[10px] shrink-0 text-[13px] font-bold font-['Sora'] border border-[#15171B] bg-[#15171B] text-white transition-opacity duration-150 hover:opacity-[0.88] active:scale-[0.98] disabled:opacity-50 disabled:cursor-default";

// SCENARIO MODAL
const MODAL_CLOSE_BTN =
  'w-9 h-9 rounded-full flex items-center justify-center text-[#797C82] hover:bg-[#F4F4F1] hover:text-[#15171B] transition-colors';

const MODAL_PILL =
  'px-4 py-2 rounded-full border text-sm font-semibold whitespace-nowrap';

const MODAL_USE_BTN =
  "px-6 py-3 rounded-[10px] text-[13px] font-bold font-['Sora'] border border-[#15171B] bg-[#15171B] text-white hover:opacity-[0.88] active:scale-[0.98] transition-all";

function readinessPillCls(readiness) {
  if (readiness === 'READY') {
    return `${MODAL_PILL} bg-[#E7F4EC] text-[#1E7B4D] border-[#BFE3CE]`;
  }

  if (readiness === 'REVIEW' || readiness === 'CONDITIONAL') {
    return `${MODAL_PILL} bg-[#FBF1DD] text-[#B4790A] border-[#F0D6A0]`;
  }

  return `${MODAL_PILL} bg-[#FBEAE9] text-[#B3261E] border-[#F0C4C1]`;
}

export default function ControlPanel() {
  const {
    activeUI,
    activeInputs,
    activeScenarios,
    evaluateActive,
    replaceInputs,
    patchUI,
    runDecision,
    governanceEnabled,
  } = useVynqe();

  const busy = !!activeUI.processing;

  const result = evaluateActive(activeInputs);
  const dims = result.dimensions;

  const [scenarioModal, setScenarioModal] = useState(null);

  useEffect(() => {
    if (!scenarioModal) return undefined;

    const onKey = (e) => {
      if (e.key === 'Escape') {
        setScenarioModal(null);
      }
    };

    window.addEventListener('keydown', onKey);

    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [scenarioModal]);

  const toggleManual = () => {
    patchUI({
      manualMode: !activeUI.manualMode,
      currentManualStep: 1,
    });
  };

  const handleScenario = (sc) => {
    replaceInputs(sc.state);
    patchUI({ result: null });
    setScenarioModal(sc);
  };

  const handleDecide = () => {
    runDecision();
  };

  const modalResult = scenarioModal
    ? evaluateActive(scenarioModal.state)
    : null;

  const modalWhy =
    modalResult &&
    (modalResult.readiness === 'READY'
      ? 'Every condition in this scenario is satisfied, so it proceeds normally.'
      : modalResult.failedRules[0] ||
        modalResult.warnings[0] ||
        'Something in this scenario needs a closer look.');

  return (
    <>
      {/* CONTROL PANEL */}
      <aside
        className={`${PANEL} p-5 flex flex-col gap-4 h-full min-h-0 overflow-hidden`}
        id="control-panel"
        style={{
          backgroundImage: `url(${bgImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          
        }}
      >
        <div>
          <h2 className="font-['Sora'] text-[14px] font-semibold text-[#15171B]">
            Controls
          </h2>

          <p className="text-[11px] text-[#797C82] mt-1">
            Set conditions, then decide.
          </p>
        </div>

        <button
          type="button"
          id="btn-manual"
          className={
            activeUI.manualMode ? MANUAL_BTN_ON : MANUAL_BTN_OFF
          }
          disabled={busy}
          onClick={toggleManual}
        >
          <i className="fi fi-rr-settings-sliders"></i>

          <span>
            {activeUI.manualMode ? 'Exit manual' : 'Manual'}
          </span>
        </button>

        <div className="min-h-0 flex-1 overflow-y-auto pr-[2px]">
          {/* SCENARIOS */}
          <div>
            <div className={SECTION_TITLE}>Scenarios</div>

            <div
              className="flex flex-wrap gap-1.5"
              id="scenario-buttons"
            >
              {activeScenarios.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  className={SCENARIO_BTN}
                  disabled={busy}
                  onClick={() => handleScenario(sc)}
                >
                  {sc.label}
                </button>
              ))}
            </div>
          </div>

          {/* DIMENSIONS */}
          
        </div>

        {/* GET DECISION */}
        <button
          type="button"
          id="btn-get-decision"
          className={DECIDE_BTN}
          disabled={busy}
          onClick={handleDecide}
        >
          <i className="fi fi-rr-bolt"></i>

          <span>
            {busy ? 'Deciding…' : 'Get decision'}
          </span>
        </button>
      </aside>

      {/* SCENARIO MODAL */}
      {scenarioModal && modalResult && (
        <div
          className="fixed inset-0 z-50 flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label="Scenario details"
          style={{
            backgroundImage: `url(${bgImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        >
          {/* MODAL HEADER */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#E4E4DF] shrink-0">
            <span className="text-[11px] font-mono uppercase tracking-[0.1em] text-[#A6A8AC]">
              Scenario
            </span>

            <button
              type="button"
              className={MODAL_CLOSE_BTN}
              aria-label="Close scenario"
              onClick={() => setScenarioModal(null)}
            >
              <i className="fi fi-rr-cross text-[14px]"></i>
            </button>
          </div>

          {/* MODAL CONTENT */}
          <div className="flex-1 min-h-0 overflow-y-auto px-6 py-10 flex flex-col items-center gap-8 max-w-[720px] mx-auto w-full text-center">
            <h2 className="font-['Sora'] text-3xl font-bold text-[#15171B]">
              {scenarioModal.label}
            </h2>

            <p className="text-base text-[#4A4D54] leading-relaxed">
              {scenarioModal.description}
            </p>

            {/* FLOW */}
            <div className="flex items-center gap-2.5 flex-wrap justify-center">
              <span
                className={`${MODAL_PILL} bg-[#ECEEFB] text-[#3B4CCA] border-[#C9CEF5]`}
              >
                Actor
              </span>

              <i className="fi fi-rr-arrow-small-right text-[#A6A8AC]"></i>

              <span
                className={`${MODAL_PILL} bg-[#F4F4F1] text-[#4A4D54] border-[#D3D3CC]`}
              >
                Decision
              </span>

              <i className="fi fi-rr-arrow-small-right text-[#A6A8AC]"></i>

              <span
                className={`${MODAL_PILL} ${
                  governanceEnabled
                    ? 'bg-[#ECEEFB] text-[#3B4CCA] border-[#C9CEF5]'
                    : 'bg-[#FBEAE9] text-[#B3261E] border-[#F0C4C1]'
                }`}
              >
                Vynqe {governanceEnabled ? 'On' : 'Off'}
              </span>

              <i className="fi fi-rr-arrow-small-right text-[#A6A8AC]"></i>

              <span
                className={readinessPillCls(
                  modalResult.readiness
                )}
              >
                {modalResult.readiness}
              </span>
            </div>

            {/* WHY */}
            <div className="w-full">
              <div className="text-[10px] font-mono uppercase tracking-[0.1em] text-[#A6A8AC] mb-2">
                Why
              </div>

              <p className="text-[15px] text-[#15171B] leading-relaxed">
                {modalWhy}
              </p>
            </div>

            {/* RESULT */}
            <div className="px-6 py-3 rounded-[10px] border border-[#D3D3CC] bg-[#F4F4F1]">
              <div className="text-[10px] font-mono uppercase tracking-[0.1em] text-[#A6A8AC] mb-1">
                Result
              </div>

              <div className="font-['Sora'] text-xl font-bold text-[#15171B]">
                {modalResult.actionLabel}
              </div>
            </div>

            {/* USE SCENARIO */}
            <button
              type="button"
              className={MODAL_USE_BTN}
              onClick={() => setScenarioModal(null)}
            >
              Use this scenario
            </button>
          </div>
        </div>
      )}
    </>
  );
}
