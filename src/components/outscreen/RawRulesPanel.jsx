import { useState } from 'react';

const PANEL = 'bg-white border border-[#E4E4DF] rounded-[14px] shadow-[0_1px_2px_rgba(20,20,15,0.04)]';

const ACCORDION_HEADER_BTN =
  "w-full flex items-center justify-between gap-2 px-2 py-2 text-left";
const ACCORDION_HEADER_TEXT =
  "text-[9.5px] font-['Sora'] uppercase tracking-[0.08em] text-[#A6A8AC] truncate";

const ROW_CLASS =
  'min-w-0 grid grid-cols-[15px_30px_minmax(0,1fr)_66px] items-center gap-1.5 h-[30px] px-2';

const CATEGORY_TAG_BASE =
  "font-['Sora'] text-[8px] font-bold tracking-[0.02em] w-[30px] text-center py-[1.5px] rounded-[5px] border justify-self-start";
const CATEGORY_TAG = {
  decision_point: `${CATEGORY_TAG_BASE} bg-[#ECEEFB] border-[#C9CEF5] text-[#3B4CCA]`,
  internal_checkpoint: `${CATEGORY_TAG_BASE} bg-[#F4F4F1] border-[#D3D3CC] text-[#4A4D54]`,
  validation_rule: `${CATEGORY_TAG_BASE} bg-[#FBEAE9] border-[#F0C4C1] text-[#B3261E]`,
  mandatory_field: `${CATEGORY_TAG_BASE} bg-[#FBF1DD] border-[#F0D6A0] text-[#B4790A]`,
};
const CATEGORY_ABBR = {
  decision_point: 'DP',
  internal_checkpoint: 'IC',
  validation_rule: 'VR',
  mandatory_field: 'MF',
};
const CATEGORY_TITLE = {
  decision_point: 'Decision Point',
  internal_checkpoint: 'Internal Checkpoint',
  validation_rule: 'Validation Rule (hard-stop)',
  mandatory_field: 'Mandatory Field',
};

const NAME_TEXT = 'text-[12px] font-medium text-[#15171B] overflow-hidden text-ellipsis whitespace-nowrap';

const NUM_BASE =
  "w-[15px] h-[15px] rounded-full flex items-center justify-center font-['Sora'] text-[8px] font-bold border shrink-0";
export const RAW_NUM_CLASS = {
  waiting: `${NUM_BASE} bg-[#F4F4F1] text-[#797C82] border-[#E4E4DF]`,
  checking: `${NUM_BASE} bg-[#F4F4F1] text-[#3B4CCA] border-[#C9CEF5] animate-spin`,
  pass: `${NUM_BASE} bg-[#E7F4EC] text-[#1E7B4D] border-[#BFE3CE]`,
  fail: `${NUM_BASE} bg-[#FBEAE9] text-[#B3261E] border-[#F0C4C1]`,
  unverified: `${NUM_BASE} bg-[#F4F4F1] text-[#9C7A2E] border-[#E0C888]`,
};

const STATUS_BASE =
  "justify-self-end font-['Sora'] text-[8px] font-bold tracking-[0.03em] uppercase px-[7px] py-[2px] rounded-full whitespace-nowrap border";
export const RAW_STATUS_CLASS = {
  waiting: `${STATUS_BASE} text-[#A6A8AC] bg-[#F4F4F1] border-dashed border-[#E4E4DF]`,
  checking: `${STATUS_BASE} text-[#3B4CCA] bg-[#ECEEFB] border-[#C9CEF5]`,
  pass: `${STATUS_BASE} text-[#1E7B4D] bg-[#E7F4EC] border-[#BFE3CE]`,
  fail: `${STATUS_BASE} text-[#B3261E] bg-[#FBEAE9] border-[#F0C4C1]`,
  unverified: `${STATUS_BASE} text-[#9C7A2E] bg-[#FBF4E2] border-dashed border-[#E0C888]`,
};
const STATUS_LABEL = {
  waiting: 'WAIT',
  checking: 'CHECK',
  pass: 'PASS',
  fail: 'FAIL',
  unverified: 'N/A',
};

const STAT_PILL_BASE = "font-['Sora'] text-[9px] font-bold px-[7px] py-[2.5px] rounded-full border tabular-nums whitespace-nowrap";

const APPLIED_LABEL = "text-[9.5px] font-['Sora'] uppercase tracking-[0.09em] text-[#A6A8AC] mb-[7px]";

function groupByLayer(rules) {
  const groups = [];
  const byLayer = new Map();
  for (const r of rules) {
    if (!byLayer.has(r.layer)) {
      const g = { layer: r.layer, layerNumber: r.layerNumber, rules: [] };
      byLayer.set(r.layer, g);
      groups.push(g);
    }
    byLayer.get(r.layer).rules.push(r);
  }
  groups.sort((a, b) => a.layerNumber - b.layerNumber);
  return groups;
}

/**
 * RAW RULES PANEL — "Rules & Regulations" (Vynqe off).
 *
 * Task 4: rendered as an accordion, one entry per layer, CLOSED by
 * default — a layer's rules only mount once its header is clicked.
 * Row DOM ids (raw-row-*, raw-num-*, raw-status-*) are still stable when
 * a layer is open, so Outscreen's imperative reveal animation keeps
 * working; when a layer is collapsed those nodes simply don't exist and
 * the animation's querySelector calls no-op safely.
 *
 * Task 5: `manualChecklist` (from engine/manualRulebook.js, same object
 * Outscreen already computes) drives a "RULES APPLIED" list below the
 * accordion — only rows that actually resolved against a live signal
 * (PASS or FAIL), never UNVERIFIED ones.
 */
export default function RawRulesPanel({ rules, guideLabel, manualChecklist }) {
  const groups = groupByLayer(rules);
  const hardStopCount = rules.filter((r) => r.isHardStop).length;
  const total = rules.length;

  const [openLayers, setOpenLayers] = useState({});
  const toggleLayer = (layer) => setOpenLayers((prev) => ({ ...prev, [layer]: !prev[layer] }));

  const appliedRules = manualChecklist ? manualChecklist.trace.filter((t) => t.verdict !== 'UNVERIFIED') : [];

  return (
    <div className={`${PANEL} h-full min-h-0 flex flex-col overflow-hidden`}>
      {/* HEADER */}
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-[#E4E4DF] bg-[#F4F4F1] shrink-0 rounded-t-[14px] gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <i className="fi fi-rr-list-check text-[11px] text-[#9C7A2E] shrink-0"></i>
          <span className="text-[9.5px] font-mono uppercase tracking-[0.08em] text-[#A6A8AC] truncate">
            Rules & Regulations
          </span>
        </div>
        <span className="text-[9.5px] font-mono text-[#9C7A2E] tabular-nums shrink-0" id="raw-summary-checked">
          0/{total}
        </span>
      </div>

      {/* PROGRESS BAR */}
      <div className="h-[3px] bg-[#F4F4F1] shrink-0 relative overflow-hidden">
        <div
          id="raw-progress-bar"
          className="absolute left-0 top-0 bottom-0 bg-[#9C7A2E] transition-[width] duration-150 ease-linear"
          style={{ width: '0%' }}
        ></div>
      </div>

      {/* LIVE STAT STRIP */}
      <div className="flex items-center gap-1.5 px-3.5 py-2 border-b border-[#EDEDE9] shrink-0 flex-wrap">
        <span id="raw-summary-pass" className={`${STAT_PILL_BASE} text-[#1E7B4D] bg-[#E7F4EC] border-[#BFE3CE]`}>
          0 pass
        </span>
        <span id="raw-summary-fail" className={`${STAT_PILL_BASE} text-[#B3261E] bg-[#FBEAE9] border-[#F0C4C1]`}>
          0 fail
        </span>
        <span
          id="raw-summary-unverified"
          className={`${STAT_PILL_BASE} text-[#9C7A2E] bg-[#FBF4E2] border-dashed border-[#E0C888]`}
        >
          0 unverified
        </span>
        <span className="text-[9.5px] text-[#A6A8AC] ml-auto whitespace-nowrap">
          <span className="font-semibold text-[#B3261E]">{hardStopCount}</span> hard-stops in catalog
        </span>
      </div>

      {/* ACCORDION ROWS */}
      <div className="flex-1 min-h-0 overflow-y-auto px-1.5 pb-1.5" id="raw-rule-list">
        {groups.map((g) => {
          const isOpen = !!openLayers[g.layer];
          return (
            <div key={g.layer} className="border-b border-[#EDEDE9] last:border-b-0">
              <button type="button" className={ACCORDION_HEADER_BTN} onClick={() => toggleLayer(g.layer)}>
                <span className={ACCORDION_HEADER_TEXT} title={g.layer}>
                  L{g.layerNumber} · {g.layer} ({g.rules.length})
                </span>
                <i className={`fi fi-rr-angle-small-${isOpen ? 'down' : 'right'} text-[10px] text-[#A6A8AC] shrink-0`}></i>
              </button>

              {isOpen &&
                g.rules.map((r) => (
                  <div className={ROW_CLASS} id={`raw-row-${r.id}`} key={r.id}>
                    <span className={RAW_NUM_CLASS.waiting} id={`raw-num-${r.id}`}></span>
                    <span className={CATEGORY_TAG[r.category]} title={CATEGORY_TITLE[r.category]}>
                      {CATEGORY_ABBR[r.category]}
                    </span>
                    <span className={NAME_TEXT} title={r.description}>
                      {r.name}
                    </span>
                    <span className={RAW_STATUS_CLASS.waiting} id={`raw-status-${r.id}`}>
                      {STATUS_LABEL.waiting}
                    </span>
                  </div>
                ))}
            </div>
          );
        })}
      </div>

      {/* RULES APPLIED */}
      {manualChecklist && (
        <div className="border-t border-[#E4E4DF] px-3.5 py-2.5 shrink-0 max-h-[170px] overflow-y-auto" id="rules-applied">
          <div className={APPLIED_LABEL}>Rules Applied</div>
          {appliedRules.length === 0 ? (
            <div className="text-[11px] text-[#A6A8AC] italic">No rules resolved against a live signal for this run.</div>
          ) : (
            <ul className="flex flex-col gap-1">
              {appliedRules.map((r) => (
                <li key={r.id} className="flex items-start gap-1.5 text-[11.5px] leading-[1.4]">
                  <i
                    className={`fi ${r.verdict === 'PASS' ? 'fi-rr-check text-[#1E7B4D]' : 'fi-rr-cross text-[#B3261E]'} text-[10px] mt-[3px] shrink-0`}
                  ></i>
                  <span className="text-[#15171B]">{r.name}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}