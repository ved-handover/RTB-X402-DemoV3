import { buildNarrative, buildBypassNarrative } from '../../engine/reasoningNarrative.js';

const PANEL = 'bg-white border border-[#E4E4DF] rounded-[14px] shadow-[0_1px_2px_rgba(20,20,15,0.04)]';

const READINESS_TONE = {
  READY: 'text-[#1E7B4D]',
  CONDITIONAL: 'text-[#B4790A]',
  REVIEW: 'text-[#B4790A]',
  NOT_READY: 'text-[#B3261E]',
  BLOCKED: 'text-[#B3261E]',
};

/**
 * REASONING PANEL — governed mode reads buildNarrative(result). Passing
 * `manualChecklist` instead switches this into the Task 2 "Vynqe off"
 * mode: same panel chrome, but the steps come from buildBypassNarrative()
 * so it never contradicts RawRulesPanel's "Rules Applied" list.
 */
export default function ReasoningPanel({ result, page, manualChecklist }) {
  const bypassed = !!manualChecklist;
  const steps = bypassed ? buildBypassNarrative(manualChecklist, page) : buildNarrative(result, page);
  const tone = bypassed ? 'text-[#9C7A2E]' : READINESS_TONE[result?.readiness] || 'text-[#797C82]';
  const badge = bypassed ? 'UNVERIFIED' : result?.readiness || '—';

  return (
    <div className={`${PANEL} h-full min-h-0 flex flex-col overflow-hidden`}>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#E4E4DF] bg-[#F4F4F1] shrink-0 rounded-t-[14px]">
        <div className="flex items-center gap-2">
          <i className="fi fi-rr-comment-alt text-[12px] text-[#797C82]"></i>
          <span className="text-[10px] font-mono uppercase tracking-[0.1em] text-[#A6A8AC]">Reasoning</span>
        </div>
        <span className={`text-[10px] font-mono uppercase tracking-[0.05em] ${tone}`}>{badge}</span>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3">
        {steps.length === 0 ? (
          <div className="text-[11.5px] text-[#A6A8AC] italic">Run a decision check to see the reasoning trail.</div>
        ) : (
          <ol className="flex flex-col gap-2.5">
            {steps.map((s, i) => (
              <li key={i} className="flex gap-2.5 items-start">
                <span className="font-['Sora'] text-[10.5px] font-bold text-[#3B4CCA] shrink-0 w-4 pt-px">{i + 1}.</span>
                <span className="text-[12px] leading-[1.55] text-[#15171B]">{s}</span>
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="px-4 py-2 border-t border-[#EDEDE9] shrink-0">
        <span className="text-[9.5px] font-mono text-[#A6A8AC]">
          {bypassed
            ? 'Generated from the manual rulebook sweep — not enforced by Vynqe.'
            : 'Generated from deterministic rule results — not a hidden model rationale.'}
        </span>
      </div>
    </div>
  );
}