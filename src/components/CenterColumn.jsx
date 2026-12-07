import { useEffect, useState } from 'react';
import { useVynqe } from '../state/VynqeContext.jsx';
import Outscreen from './outscreen/Outscreen.jsx';
import ManualWizard from './ManualWizard.jsx';

/**
 * Swaps between the decision Outscreen and the manual-entry wizard. Ported
 * from the enterManualMode()/exitManualMode() choreography in the original
 * manual-flow.js: a 200ms "leave" animation plays before the DOM is torn
 * down and rebuilt, except when the switch is triggered by clicking
 * "Decide" (skipAnimation=true in the original), which snaps instantly.
 */
export default function CenterColumn() {
  const { activePage, activeInputs, activeUI, governanceEnabled } = useVynqe();

  const desired = activeUI.manualMode ? 'wizard' : 'outscreen';
  const [displayMode, setDisplayMode] = useState(desired);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (desired === displayMode) return undefined;

    // Decide button exits manual mode straight into a processing Outscreen —
    // that transition always skips the leave animation, same as the
    // original's exitManualMode(true) call.
    const skipAnimation = desired === 'outscreen' && activeUI.processing;

    if (skipAnimation) {
      setDisplayMode(desired);
      setLeaving(false);
      return undefined;
    }

    setLeaving(true);
    const t = setTimeout(() => {
      setDisplayMode(desired);
      setLeaving(false);
    }, 200);

    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [desired]);

  // governanceEnabled included defensively: runId already changes on every
  // toggle-triggered rerun (see toggleGovernance in VynqeContext), but
  // keying on mode too makes it impossible for a stale Outscreen instance
  // to ever show the wrong mode's animation/result shape.
  const outscreenKey = `${activePage}::${activeUI.runId}::${governanceEnabled}::${JSON.stringify(activeInputs)}`;

  // was #center-slot { height:100%; min-height:0; min-width:0; }
  return (
    <div id="center-slot" className="h-full min-h-0 min-w-0">
      {displayMode === 'wizard' ? (
        <ManualWizard leaving={leaving} />
      ) : (
        // was .outscreen-leave { animation: fadeSlideOut .2s ease-in forwards; }
        // h-full min-h-0 here is required: without it this wrapper sizes to
        // its content and Outscreen's own h-full has nothing real to fill,
        // so the top (Outcome/Why) row can't expand to take over the space
        // the Reasoning row would occupy once a decision exists.
        <div className={`h-full min-h-0 ${leaving ? 'animate-[fadeSlideOut_0.2s_ease-in_forwards]' : ''}`}>
          <Outscreen key={outscreenKey} />
        </div>
      )}
    </div>
  );
}