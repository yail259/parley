// The functions the UI calls. Each one is a thin wrapper over the reducer in
// engine/reducer.js, which also returns the ordered events of every step.

import * as engine from './engine/reducer.js';
import { allCounterpartLines as enumerateLines } from './engine/lines.js';
import { scenarios } from './scenarios/index.js';

const act = (scenario, run, action) => engine.reduce(scenario, run, action).run;

const createRun = (scenario, style = 'collaborative', variant = 0) => engine.createRun(scenario, { style, variant });
const choicesFor = engine.choicesFor;
const reviewReply = engine.reviewReply;
const reduce = engine.reduce;

const applyChoice = (scenario, run, id) => act(scenario, run, { type:'choose', id });
const replayNegotiation = (scenario, run) => act(scenario, run, { type:'replay' });
const startPractice = (scenario, run) => act(scenario, run, { type:'startPractice' });
const leavePractice = run => act(null, run, { type:'leavePractice' });
const reviewPractice = (scenario, run, draft) => act(scenario, run, { type:'answerPractice', text:draft });

/** Every counterpart paragraph in every scenario, for the audio pipeline. */
const allCounterpartLines = (list = scenarios) => enumerateLines(list);

export {
  allCounterpartLines, applyChoice, choicesFor, createRun, leavePractice, reduce,
  replayNegotiation, reviewPractice, reviewReply, startPractice
};
