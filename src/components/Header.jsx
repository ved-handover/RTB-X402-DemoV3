import { useRef } from 'react';
import { useVynqe } from '../state/VynqeContext.jsx';

const GOV_WRAP_BASE =
  "flex items-center gap-2.5 pl-3.5 pr-1.5 h-10 rounded-full font-['Sora'] text-[12px] font-bold border transition-all duration-200 active:scale-[0.98]";
const GOV_WRAP_ON = `${GOV_WRAP_BASE} border-[#C9CEF5] bg-[#ECEEFB] text-[#3B4CCA] hover:border-[#3B4CCA]`;
const GOV_WRAP_OFF = `${GOV_WRAP_BASE} border-[#F0C4C1] bg-[#FBEAE9] text-[#B3261E] hover:border-[#B3261E]`;

const SWITCH_TRACK_BASE = 'relative inline-flex items-center h-6 w-[42px] rounded-full border transition-colors duration-200 shrink-0';
const SWITCH_TRACK_ON = `${SWITCH_TRACK_BASE} bg-[#3B4CCA] border-[#3B4CCA]`;
const SWITCH_TRACK_OFF = `${SWITCH_TRACK_BASE} bg-[#B3261E] border-[#B3261E]`;

const SWITCH_THUMB_BASE =
  'inline-block h-[18px] w-[18px] rounded-full bg-white shadow-[0_1px_2px_rgba(20,20,15,0.3)] transition-transform duration-200 ease-in-out';

// NAV PILLS — was <Sidebar/>'s only real functionality (M2M/RTB switch).
// Sidebar.jsx has been removed from App.jsx entirely (see App.jsx); this
// replaces its nav in the header's left slot, same width (168px) so the
// centered logo doesn't shift.
const NAV_BASE =
  "flex items-center gap-1.5 px-3 h-9 rounded-full text-[11.5px] font-semibold cursor-pointer transition-colors duration-150 border select-none";
const NAV_M2M = {
  inactive: `${NAV_BASE} border-transparent text-[#797C82] hover:text-[#FF383C] hover:bg-[rgba(255,56,60,0.06)]`,
  active: `${NAV_BASE} bg-[rgba(255,56,60,0.09)] border-[rgba(255,56,60,0.25)] text-[#FF383C]`,
};
const NAV_RTB = {
  inactive: `${NAV_BASE} border-transparent text-[#797C82] hover:text-[#256C98] hover:bg-[rgba(105,198,190,0.08)]`,
  active: `${NAV_BASE} bg-[rgba(105,198,190,0.12)] border-[rgba(53,162,179,0.28)] text-[#256C98]`,
};

export default function Header() {
  const {
    resetActive,
    toggleAIPanel,
    toggleGovernance,
    governanceEnabled,
    activeUI,
    activePage,
    setActivePage,
  } = useVynqe();
  const resetBtnRef = useRef(null);
  const aiPanelOpen = !!activeUI.aiPanelOpen;
  const hasDecision = !!activeUI.result;
  const resultIsBypassed = !!(activeUI.result && activeUI.result.bypassed);
  const aiAvailable = hasDecision && !resultIsBypassed;

  const handleReset = () => {
    const btn = resetBtnRef.current;
    if (btn) {
      btn.classList.add('animate-spin');
      setTimeout(() => btn.classList.remove('animate-spin'), 700);
    }
    resetActive();
  };

  return (
    <header
      className="
        relative
        h-16
        border-b
        border-[#E4E4DF]
        px-5
        flex
        items-center
        justify-between
        sticky
        top-0
        z-30
        bg-[#FAFAF8]/90
        backdrop-blur
      "
    >
      {/* LEFT NAV — moved from the removed <Sidebar/> */}
      <div className="flex items-center gap-1.5 w-[168px]" id="header-page-nav">
        <div
          className={activePage === 'm2m' ? NAV_M2M.active : NAV_M2M.inactive}
          data-page="m2m"
          onClick={() => setActivePage('m2m')}
        >
          <i className="fi fi-rr-bolt text-[10px]"></i>
          M2M
        </div>
        <div
          className={activePage === 'rtb' ? NAV_RTB.active : NAV_RTB.inactive}
          data-page="rtb"
          onClick={() => setActivePage('rtb')}
        >
          <i className="fi fi-rr-gavel text-[10px]"></i>
          RTB
        </div>
      </div>

      {/* CENTER LOGO */}
      <div
        className="
          absolute
          left-1/2
          top-1/2
          -translate-x-1/2
          -translate-y-1/2
          flex
          items-center
          justify-center
        "
      >
        <img src="/vynqe.svg" alt="Vynqe Logo" className="w-20 h-20 object-contain" />
      </div>

      {/* RIGHT ACTIONS */}
      <div className="ml-auto flex items-center gap-2">
        <button
          id="btn-reset"
          ref={resetBtnRef}
          className="
            w-10
            h-10
            rounded-full
            border
            border-[#D3D3CC]
            bg-white
            text-[#4A4D54]
            flex
            items-center
            justify-center
            transition-all
            duration-200
            hover:scale-105
            hover:border-[#797C82]
            hover:text-[#15171B]
            active:scale-95
          "
          type="button"
          title="Reset all conditions to defaults"
          aria-label="Reset all conditions"
          onClick={handleReset}
        >
          <img src="/refresh.svg" alt="Reset" className="w-4 h-4 object-contain" />
        </button>

        <button
          id="btn-ai"
          className={`
            w-10
            h-10
            rounded-full
            border
            border-[#C9CEF5]
            bg-[#ECEEFB]
            text-[#3B4CCA]
            flex
            items-center
            justify-center
            transition-all
            duration-200
            hover:scale-105
            hover:border-[#3B4CCA]
            active:scale-95
            disabled:opacity-40
            disabled:hover:scale-100
            disabled:cursor-not-allowed
            ${aiPanelOpen ? 'ring-1 ring-[#C9CEF5]' : ''}
          `}
          type="button"
          title={
            !hasDecision
              ? 'Get a decision first to ask the AI Assistant'
              : resultIsBypassed
                ? 'AI Assistant needs a governed decision to reason about'
                : 'AI Assistant'
          }
          aria-label="Toggle AI Assistant panel"
          aria-pressed={aiPanelOpen}
          disabled={!aiAvailable}
          onClick={toggleAIPanel}
        >
          <img src="/robot.svg" alt="AI Assistant" className="w-4 h-4 object-contain" />
        </button>

        <button
          id="btn-governance"
          type="button"
          role="switch"
          className={governanceEnabled ? GOV_WRAP_ON : GOV_WRAP_OFF}
          title={
            governanceEnabled
              ? 'Vynqe is governing this decision — click to see it without governance'
              : 'Governance is off — this transaction is running unchecked'
          }
          aria-label="Toggle Vynqe governance"
          aria-checked={governanceEnabled}
          onClick={toggleGovernance}
        >
          <i className={`fi ${governanceEnabled ? 'fi-rr-shield-check' : 'fi-rr-shield-exclamation'} text-[13px]`}></i>
          <span>{governanceEnabled ? 'Vynqe: On' : 'Vynqe: Off'}</span>
          <span className={governanceEnabled ? SWITCH_TRACK_ON : SWITCH_TRACK_OFF}>
            <span
              className={SWITCH_THUMB_BASE}
              style={{ transform: governanceEnabled ? 'translateX(21px)' : 'translateX(3px)' }}
            />
          </span>
        </button>
      </div>
    </header>
  );
}