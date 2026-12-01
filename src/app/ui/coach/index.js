// The coach mascot. 1 is Juno the fox, 2 is Tully the otter, 3 is Digby the wombat, 4 is Miso the cat.
// Change this one number to switch the character everywhere it appears (home, brief, the coach sheet, the debrief).
// The coach's name follows it: every screen reads the name through coachName().
export const COACH = 2;
export const COACH_NAMES = { 1: 'Juno', 2: 'Tully', 3: 'Digby', 4: 'Miso' };
// For checking the candidates without a rebuild: window.__coach = 2 before the app loads. Not a setting.
export const chosen = () => (typeof window !== 'undefined' && COACH_NAMES[window.__coach] ? window.__coach : COACH);
export const coachName = () => COACH_NAMES[chosen()];
