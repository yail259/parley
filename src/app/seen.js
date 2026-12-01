// What the home screen last showed, kept in memory only. When you come back to home after a lesson, the rings that
// moved fill from where they were. After a reload there is nothing to compare with, so nothing animates.
let last = null;
export const lastSeen = () => last;
export const setSeen = (x) => { last = x; };
