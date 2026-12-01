// The hook for a voice, later. Nothing listens yet and there is no button.
// One event for each counterpart line, at the moment it first appears through play. The line id is stable.
export function announceLine({ lineId, speaker, text, runId }) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('tnr:line', { detail: { lineId, speaker, text, runId } }));
}
