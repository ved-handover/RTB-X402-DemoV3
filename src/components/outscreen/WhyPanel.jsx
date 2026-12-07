/* =========================================================================
   WHY PANEL — signal matrix (weighted dimension breakdown) + rule-by-rule
   trace list. Extracted verbatim from Outscreen.jsx so it can be reused
   without duplicating markup. The element ids here (signal-bar-N,
   detail-row-N, etc.) are still queried imperatively by Outscreen's
   animation sequence via rootRef.current.querySelector — that still works
   from here since ids are just DOM ids, not scoped to this component.
========================================================================= */

const PANEL = 'bg-white border border-[#E4E4DF] rounded-[14px] shadow-[0_1px_2px_rgba(20,20,15,0.04)]';

const BAR_CLASS = {
  base: 'absolute left-0 top-0 bottom-0 rounded-[4px] transition-[width] duration-500 ease-in-out bg-[#A6A8AC]',
};

const ROW_CLASS = 'min-w-0 grid grid-cols-[22px_minmax(0,1fr)_84px] items-center gap-2.5 h-[30px] px-2';

const ROW_NUM_BASE = "w-5 h-5 rounded-full flex items-center justify-center font-['Sora'] text-[9.5px] font-bold border";
const ROW_NUM_CLASS = {
  waiting: `${ROW_NUM_BASE} bg-[#F4F4F1] text-[#797C82] border-[#E4E4DF]`,
};

const ROW_STATUS_BASE = "justify-self-end font-['Sora'] text-[9.5px] font-bold tracking-[0.04em] uppercase px-[9px] py-[3px] rounded-full whitespace-nowrap border";
const ROW_STATUS_CLASS = {
  waiting: `${ROW_STATUS_BASE} text-[#797C82] bg-[#F4F4F1] border-[#E4E4DF]`,
};

export default function WhyPanel({ dims, trace }) {
  return (
    <div className={`${PANEL} h-full min-h-0 flex flex-col overflow-hidden`}>
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-[#E4E4DF] bg-[#F4F4F1] shrink-0 rounded-t-[14px]">
        <div className="flex items-center gap-2">
          <i className="fi fi-rr-list-check text-[12px] text-[#797C82]"></i>
          <span className="text-[10px] font-mono uppercase tracking-[0.1em] text-[#A6A8AC]">Why</span>
        </div>
        <span className="text-[10px] font-mono text-[#A6A8AC]" id="reasoning-count">
          {trace.length} rules
        </span>
      </div>

      {/* SIGNAL MATRIX — weighted dimension breakdown */}
      <div className="flex flex-col gap-1.5 px-4 pt-3 pb-1 shrink-0 border-b border-[#EDEDE9]" id="signal-matrix">
        {dims.map((d, i) => (
          <div className="grid grid-cols-[112px_minmax(0,1fr)_34px_28px] items-center gap-2" id={`signal-row-${i}`} key={d.key}>
            <span className="text-[10.5px] font-semibold text-[#797C82] overflow-hidden text-ellipsis whitespace-nowrap">{d.label}</span>
            <span className="relative h-1.5 rounded-[4px] bg-[#F4F4F1] border border-[#EDEDE9] overflow-hidden">
              <span className={BAR_CLASS.base} id={`signal-bar-${i}`} style={{ width: '0%' }}></span>
            </span>
            <span className="font-['Sora'] text-[9.5px] font-semibold text-[#A6A8AC] text-right tabular-nums">×{d.weight.toFixed(2)}</span>
            <span className="font-['Sora'] text-[11px] font-bold text-[#4A4D54] text-right tabular-nums" id={`signal-score-${i}`}>—</span>
          </div>
        ))}
      </div>

      {/* DETAIL RULES */}
      <div
        className="flex-1 min-h-0 overflow-y-auto px-2 pt-0.5 pb-1 grid grid-cols-1 auto-rows-[minmax(30px,auto)] content-start"
        id="reasoning-detail-list"
      >
        {trace.map((t, i) => (
          <div className={ROW_CLASS} id={`detail-row-${i}`} key={t.ruleId || i}>
            <span className={ROW_NUM_CLASS.waiting} id={`detail-num-${i}`}>{i + 1}</span>
            <span className="min-w-0 flex items-baseline gap-2 overflow-hidden">
              <span className="text-[11.5px] font-medium text-[#15171B] overflow-hidden text-ellipsis whitespace-nowrap">{t.description}</span>
            </span>
            <span className={ROW_STATUS_CLASS.waiting} id={`detail-status-${i}`}>WAITING</span>
          </div>
        ))}
      </div>
    </div>
  );
}