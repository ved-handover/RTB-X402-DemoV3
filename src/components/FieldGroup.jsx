import { useEffect, useRef, useState } from 'react';

// was .wizard-field label
const FIELD_LABEL = 'block text-[11px] text-[#797C82] font-medium mb-[5px]';

// was .toggle-opt / .toggle-opt.is-on
const TOGGLE_BASE =
  'flex-1 text-center px-2 py-[7px] text-[11px] font-semibold border rounded-lg transition-colors duration-150';
const TOGGLE_OFF = `${TOGGLE_BASE} border-[#D3D3CC] bg-white text-[#797C82]`;
const TOGGLE_ON = `${TOGGLE_BASE} border-[#15171B] bg-[#15171B] text-white`;

// was input[type="text"], input[type="number"]
const TEXT_INPUT =
  "bg-white border border-[#D3D3CC] rounded-lg text-[#15171B] text-xs px-[9px] py-[7px] w-full font-['Sora'] focus:border-[#3B4CCA] focus:outline-none transition-colors duration-150";

// was input[type="range"] + ::-webkit-slider-thumb
const RANGE_INPUT =
  'appearance-none w-full h-[3px] rounded-[2px] bg-[#D3D3CC] cursor-pointer ' +
  '[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5 ' +
  '[&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#3B4CCA] [&::-webkit-slider-thumb]:cursor-pointer ' +
  '[&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-[0_0_0_1px_#D3D3CC] ' +
  '[&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:rounded-full ' +
  '[&::-moz-range-thumb]:bg-[#3B4CCA] [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:shadow-[0_0_0_1px_#D3D3CC]';

// was .mono (font-family Sora + tabular-nums + letter-spacing) on the range value readout
const RANGE_VALUE = "font-['Sora'] tabular-nums tracking-[0.01em] text-[#4A4D54] font-semibold";

/**
 * Renders a schema group's `fields` array, reading/writing directly into
 * the active page's input state via `onPatch`. React port of fields.js —
 * each field type still behaves the same way (toggle pills, free-typing
 * text/number inputs, live range sliders), just as controlled components
 * instead of manual DOM mutation.
 */
export default function FieldGroup({ fields, state, onPatch }) {
  return (
    // was .wizard-field-grid
    <div className="grid grid-cols-2 max-[720px]:grid-cols-1 gap-x-[18px] gap-y-3">
      {fields.map((f) => (
        <Field key={f.key} field={f} value={state[f.key]} onPatch={onPatch} />
      ))}
    </div>
  );
}

function Field({ field: f, value, onPatch }) {
  if (f.type === 'toggle' || f.type === 'bool') {
    const options = f.type === 'bool' ? [{ v: true, l: 'Yes' }, { v: false, l: 'No' }] : f.options;
    const wrap = options.length > 2 ? 'flex flex-wrap gap-1.5' : 'flex gap-1.5';
    return (
      <div>
        <label className={FIELD_LABEL}>{f.label}</label>
        <div className={wrap}>
          {options.map((opt) => (
            <button
              key={String(opt.v)}
              type="button"
              className={value === opt.v ? TOGGLE_ON : TOGGLE_OFF}
              style={options.length > 2 ? { flex: '1 1 auto' } : undefined}
              onClick={() => onPatch({ [f.key]: opt.v })}
            >
              {opt.l}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (f.type === 'text') {
    return (
      <div>
        <label className={FIELD_LABEL}>{f.label}</label>
        <input
          type="text"
          autoComplete="off"
          spellCheck={false}
          className={TEXT_INPUT}
          value={value != null ? value : ''}
          onChange={(e) => onPatch({ [f.key]: e.target.value })}
        />
      </div>
    );
  }

  if (f.type === 'number') {
    return (
      <div>
        <label className={FIELD_LABEL}>{f.label}</label>
        <NumberField field={f} value={value} onPatch={onPatch} />
      </div>
    );
  }

  if (f.type === 'range') {
    return (
      <div>
        <label className={FIELD_LABEL}>
          {f.label} <span className={RANGE_VALUE}>{formatNum(value, f.step)}</span>
        </label>
        <input
          type="range"
          className={RANGE_INPUT}
          min={f.min}
          max={f.max}
          step={f.step}
          value={value}
          onChange={(e) => onPatch({ [f.key]: parseFloat(e.target.value) })}
        />
      </div>
    );
  }

  return null;
}

/**
 * Free-typing number input: lets the user clear/retype without the value
 * snapping back mid-keystroke. Only commits a parsed number into state on
 * every valid keystroke, and normalizes formatting on blur — same
 * contract as the original renderFieldGroup number handler.
 */
function NumberField({ field: f, value, onPatch }) {
  const [raw, setRaw] = useState(() => formatNum(value, f.step));
  // Tracks the last value *this input* committed via onPatch, so the sync
  // effect below can tell "value changed because I typed it" (leave the
  // user's in-progress text alone) apart from "value changed externally —
  // scenario load, reset, manual-wizard nav" (snap to the formatted value).
  const lastCommitted = useRef(value);

  useEffect(() => {
    if (value === lastCommitted.current) return;
    lastCommitted.current = value;
    setRaw(formatNum(value, f.step));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <input
      type="text"
      inputMode="decimal"
      autoComplete="off"
      spellCheck={false}
      className={TEXT_INPUT}
      value={raw}
      onChange={(e) => {
        const v = e.target.value;
        setRaw(v);
        if (v === '' || v === '-' || v === '.' || v === '-.') return; // still typing
        const parsed = parseFloat(v);
        if (!Number.isNaN(parsed)) {
          lastCommitted.current = parsed;
          onPatch({ [f.key]: parsed });
        }
      }}
      onBlur={() => {
        const parsed = parseFloat(raw);
        if (raw === '' || Number.isNaN(parsed)) {
          setRaw(formatNum(value, f.step));
        } else {
          lastCommitted.current = parsed;
          onPatch({ [f.key]: parsed });
          setRaw(formatNum(parsed, f.step));
        }
      }}
    />
  );
}

function formatNum(v, step) {
  if (typeof v !== 'number') return v ?? '';
  return step && step < 1 ? v.toFixed(2) : String(v);
}