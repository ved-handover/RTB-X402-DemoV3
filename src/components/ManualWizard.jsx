import { useVynqe } from '../state/VynqeContext.jsx';
import FieldGroup from './FieldGroup.jsx';

// was .panel
const PANEL = 'bg-white border border-[#E4E4DF] rounded-[14px] shadow-[0_1px_2px_rgba(20,20,15,0.04)]';

// was .cp-section-title (reused here for the review-body group titles)
const SECTION_TITLE = "text-[9.5px] font-['Sora'] uppercase tracking-[0.09em] text-[#A6A8AC] mt-[2px] mb-[7px]";

// was .step-node / .step-dot / .step-label + is-active/is-done variants
const STEP_DOT_BASE =
  "w-6 h-6 rounded-full flex items-center justify-center bg-white border-2 font-['Sora'] text-[10.5px] font-bold transition-all duration-200";
const STEP_DOT_STATE = {
  todo: `${STEP_DOT_BASE} border-[#D3D3CC] text-[#797C82]`,
  active: `${STEP_DOT_BASE} border-[#3B4CCA] bg-[#ECEEFB] text-[#3B4CCA]`,
  done: `${STEP_DOT_BASE} border-[#1E7B4D] bg-[#1E7B4D] text-white`,
};
const STEP_LABEL_STATE = {
  todo: 'text-[9.5px] text-[#797C82] font-semibold whitespace-nowrap',
  active: 'text-[9.5px] text-[#15171B] font-bold whitespace-nowrap',
  done: 'text-[9.5px] text-[#4A4D54] font-semibold whitespace-nowrap',
};

// was .wizard-nav-btn / .wizard-nav-btn.is-primary
const NAV_BTN_BASE =
  'px-4 py-2 rounded-[9px] text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors duration-150 disabled:opacity-40';
const NAV_BTN_DEFAULT = `${NAV_BTN_BASE} border-[#D3D3CC] bg-white text-[#4A4D54] hover:border-[#797C82]`;
const NAV_BTN_PRIMARY = `${NAV_BTN_BASE} border-[#15171B] bg-[#15171B] text-white`;

// was .review-row
const REVIEW_ROW = 'flex justify-between py-[7px] border-b border-[#EDEDE9] last:border-b-0 text-[11.5px]';

function stepCount(schema) {
  return schema.length + 1; // + review step
}

export default function ManualWizard({ leaving }) {
  const { activeSchema, activeUI, activeInputs, patchInputs, patchUI, runDecision } = useVynqe();

  const schema = activeSchema;
  const step = activeUI.currentManualStep;
  const isReview = step > schema.length;
  const total = stepCount(schema);
  const labels = schema.map((g) => g.short || g.title.split(' ')[0]).concat(['Review']);

  const goBack = () => patchUI({ currentManualStep: Math.max(1, step - 1) });
  const goNext = () => patchUI({ currentManualStep: Math.min(total, step + 1) });
  const decide = () => {
    patchUI({ manualMode: false });
    runDecision();
  };

  return (
    // was .wizard-wrap + .panel (+ .outscreen-leave when leaving)
    <div
      className={`h-full min-h-0 flex flex-col gap-3 animate-[fadeSlideIn_0.3s_ease-out] ${PANEL} p-5 ${
        leaving ? 'animate-[fadeSlideOut_0.2s_ease-in_forwards]' : ''
      }`}
      id="manual-wizard"
    >
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[10px] font-mono uppercase tracking-[0.1em] text-[#A6A8AC] mb-1">Set rules</div>
          <h2 className="font-['Sora'] text-lg font-semibold text-[#15171B]" id="wizard-heading">
            {isReview ? 'Review' : schema[step - 1].title}
          </h2>
        </div>
        <span className="text-[11px] font-mono text-[#797C82]" id="wizard-counter">
          {step} / {total}
        </span>
      </div>

      {/* was .step-track */}
      <div className="flex items-center shrink-0" id="wizard-track">
        {labels.map((label, i) => {
          const idx = i + 1;
          const state = idx === step ? 'active' : idx < step ? 'done' : 'todo';
          return (
            <div className="contents" key={label + idx}>
              {/* was .step-node (+ is-active / is-done) */}
              <div className="flex flex-col items-center gap-[5px] shrink-0">
                <div className={STEP_DOT_STATE[state]}>{idx < step ? <i className="fi fi-rr-check"></i> : idx}</div>
                <div className={STEP_LABEL_STATE[state]}>{label}</div>
              </div>
              {idx < labels.length && (
                // was .step-connector / .step-connector-fill
                <div className="flex-1 h-[2px] bg-[#D3D3CC] mx-[5px] mb-[18px] rounded-[2px] relative overflow-hidden">
                  <div
                    className="absolute left-0 top-0 h-full bg-[#1E7B4D] transition-[width] duration-300 ease-in-out"
                    style={{ width: idx < step ? '100%' : '0%' }}
                  ></div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* was .wizard-body-scroll */}
      <div id="wizard-body" className="flex-1 min-h-0 overflow-y-auto pr-[2px]">
        {!isReview ? (
          <StepBody group={schema[step - 1]} inputState={activeInputs} onPatch={patchInputs} />
        ) : (
          <ReviewBody schema={schema} inputState={activeInputs} />
        )}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-[#E4E4DF]">
        <button type="button" className={NAV_BTN_DEFAULT} id="wizard-back" disabled={step === 1} onClick={goBack}>
          <i className="fi fi-rr-arrow-small-left"></i>Back
        </button>
        {isReview ? (
          <button type="button" className={NAV_BTN_PRIMARY} id="wizard-next" onClick={decide}>
            <i className="fi fi-rr-bolt"></i>Decide
          </button>
        ) : (
          <button type="button" className={NAV_BTN_PRIMARY} id="wizard-next" onClick={goNext}>
            Next<i className="fi fi-rr-arrow-small-right"></i>
          </button>
        )}
      </div>
    </div>
  );
}

function StepBody({ group, inputState, onPatch }) {
  return (
    <>
      <p className="text-[12px] text-[#797C82] mb-3">Set these conditions, then continue.</p>
      <FieldGroup fields={group.fields} state={inputState} onPatch={onPatch} />
    </>
  );
}

function ReviewBody({ schema, inputState }) {
  return (
    <>
      <p className="text-[12px] text-[#797C82] mb-3">Check the values, then decide.</p>
      {schema.map((group) => (
        <div className="mb-3" key={group.title}>
          <div className={SECTION_TITLE}>{group.title}</div>
          <div>
            {group.fields.map((f) => {
              const v = inputState[f.key];
              const display =
                typeof v === 'number' ? (f.step && f.step < 1 ? v.toFixed(2) : v) : typeof v === 'boolean' ? (v ? 'Yes' : 'No') : v;
              return (
                <div className={REVIEW_ROW} key={f.key}>
                  <span className="text-[#797C82]">{f.label}</span>
                  <span className="text-[#15171B] font-['Sora'] font-semibold">{display}</span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </>
  );
}