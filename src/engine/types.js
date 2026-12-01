// Types for the one scenario format the engine understands. This file holds JSDoc
// only. Nothing in the engine may branch on a scenario id: everything a case needs
// is declared on the scenario object.

/**
 * @typedef {'strong'|'defensible'|'mistake'|'breach'} Verdict
 *
 * @typedef {Record<string, any>} State
 *   Scenario-owned state. Plain JSON data only, so it can be saved and compared.
 *
 * @typedef {Record<string, any>} Setup
 *   Starting configuration of a run, for example { style, variant } in the salary case.
 *
 * @typedef {[strength:string, weakness:string]} Tradeoff
 */

/**
 * @typedef {Object} Ending
 * @property {string} kind      'Agreement', 'Fallback used', 'Weak agreement', ...
 * @property {string} title
 * @property {string} text
 * @property {string} tryNext   Suggestion shown under the result.
 */

/**
 * @typedef {Object} Utterance
 * @property {string} [speaker]        Name of the speaker when it is not the main counterpart.
 * @property {string|string[]} body    One paragraph, or a list of paragraphs.
 */

/**
 * An option in one of the two preparation steps with the coach.
 * @typedef {Object} PrepMove
 * @property {string} id               Stable id, unique within the scenario.
 * @property {string} say              What the player says.
 * @property {string} reply            The coach's answer. Also the reason shown in the review.
 * @property {boolean} advances        True for the option that moves preparation forward.
 * @property {Verdict} verdict
 * @property {string} [title]          Feedback heading. Absent on the advancing option.
 * @property {Tradeoff} tradeoff
 */

/**
 * The parts of a move that may differ between outcomes.
 * @typedef {Object} MoveFields
 * @property {Verdict} [verdict]
 * @property {string} [title]          Principle or lesson heading.
 * @property {string|((state:State)=>string)} [reason]   Why the move earned its verdict.
 * @property {string} [repair]         What to try instead. Leave out on strong moves.
 * @property {Tradeoff} [tradeoff]
 * @property {State|((state:State)=>State)} [effect]     Patch merged into the state.
 * @property {string|string[]|Utterance[]|((state:State, next:State)=>string|string[]|Utterance[])} [reply]
 *   What the other side says. `state` is the state before the move, `next` the state after it.
 *   The coach verdict is attached to the last utterance.
 * @property {string} [speaker]        Speaker name for the reply when it is not the main counterpart.
 * @property {Ending|((next:State, state:State)=>Ending)} [ending]   Present when the move ends the run.
 */

/**
 * @typedef {Object} MoveOutcome
 * @property {(state:State)=>boolean} [when]   The first outcome whose rule passes is used. No rule always passes.
 */

/**
 * @typedef {Object} MoveBase
 * @property {string} id               Stable id, unique within the scenario. Never an array position.
 * @property {string|((state:State)=>string)} say        What the player says.
 * @property {string} [recipient]      Label shown when the line goes to someone else, or is an action.
 * @property {number} [round]          Offered only in this round (round-based cases).
 * @property {(state:State, round:number)=>boolean} [when]   Availability rule. No rule means always.
 * @property {boolean} [stay]          True when the move does not use up the round.
 * @property {(MoveFields & MoveOutcome)[]} [outcomes]   Conditional overrides of the move fields.
 *
 * @typedef {MoveBase & MoveFields} Move
 */

/**
 * @typedef {Object} Prep
 * @property {string} intro            Coach's opening question.
 * @property {PrepMove[]} plan         Step 1: find the fallback.
 * @property {string} check            Coach's second question.
 * @property {PrepMove[]} compare      Step 2: compare an offer with the fallback.
 * @property {string} baseline         "What a deal needs to beat", shown in the case notes.
 */

/**
 * @typedef {Object} Drill
 * @property {string} situation
 * @property {string} prompt
 * @property {string} development
 * @property {string} close
 * @property {string} pattern
 * @property {string} example
 * @property {string[]} checklist
 */

/**
 * @typedef {Object} Scenario
 * @property {string} id
 * @property {string} title
 * @property {string} place
 * @property {string} person           Name of the main counterpart.
 * @property {string} role
 * @property {string} initials
 * @property {string} icon
 * @property {string} color
 * @property {string} source
 * @property {string} brief
 * @property {string} [evidence]
 * @property {string} fallback
 * @property {{label:string}[]} [turns]            Round labels of a round-based case. Display only.
 * @property {Prep} prep
 * @property {Drill} drill
 * @property {()=>Setup[]} [setups]                Every starting configuration. Default: one empty setup.
 * @property {(setup:Setup)=>State} initialState
 * @property {(state:State)=>Setup} [replaySetup]  Setup for "Replay negotiation". Default: empty setup.
 * @property {(state:State)=>string} opening       The counterpart's first line.
 * @property {(state:State)=>string} [lineStyle]   Delivery style of the main counterpart, used in line ids.
 * @property {boolean} [worldView]                 When true the run also exposes its state as `run.world`
 *                                                 (the UI reads the clock and style bar from it).
 * @property {Move[]} moves                        Every live move, in the order options are shown.
 */

/**
 * One counterpart paragraph. This is the unit the audio pipeline renders.
 * @typedef {Object} Line
 * @property {string} lineId           Hash of speaker + style + text.
 * @property {string} textId           Hash of speaker + text, the same across styles.
 * @property {string} speaker          Speaker name, for example 'Maya' or 'Outside employer'.
 * @property {string} style            Delivery style, or '' when the case has none.
 * @property {string} text
 */

/**
 * @typedef {Object} Message
 * @property {string} id               Unique within a run, in creation order. Never reused after a replay.
 * @property {'coach'|'player'|'partner'} speaker
 * @property {string|string[]} [body]
 * @property {string} [recipient]
 * @property {string} [name]           Speaker name override on counterpart messages.
 * @property {string} [speakerName]    Resolved speaker name on counterpart messages.
 * @property {Line[]} [lines]          One entry per paragraph on counterpart messages.
 * @property {{verdict:Verdict, title?:string, text?:string, repair?:string}} [feedback]
 * @property {boolean} [feedbackReviewed]
 * @property {Ending} [result]
 * @property {{mistakes:number, breaches:number}} [recap]
 * @property {Drill} [reflection]
 * @property {Object} [assessment]
 */

/**
 * @typedef {Object} Run
 * @property {'identify'|'compare'|'live'|'done'|'practice'} phase
 * @property {number} round
 * @property {State} state
 * @property {State|null} world        Same object as `state` when the scenario sets worldView, else null.
 * @property {string[]} tried          Ids of preparation options already tried in the current step.
 * @property {Ending|null} result
 * @property {boolean} practised
 * @property {Message[]} messages
 * @property {number} seq              Number of messages ever created in this run. Source of message ids.
 * @property {number} [practiceStep]
 * @property {number} [practiceStart]
 */

/**
 * @typedef {{type:'choose', id:string}
 *   | {type:'replay'}
 *   | {type:'startPractice'}
 *   | {type:'leavePractice'}
 *   | {type:'answerPractice', text:string}} Action
 */

/**
 * Events come out of the reducer in the order they happen.
 * @typedef {{type:'playerSpoke', messageId:string, text:string, recipient?:string, moveId?:string}
 *   | {type:'counterpartSpoke', messageId:string, paragraph:number, lineId:string, textId:string, speaker:string, style:string, text:string}
 *   | {type:'coachAssessed', messageId:string, moveId:string, verdict:Verdict, title?:string, reason:string, repair?:string, strength:string, weakness:string}
 *   | {type:'coachSpoke', messageId:string, paragraphs:string[]}
 *   | {type:'ended', messageId:string, result:Ending, recap:{mistakes:number, breaches:number}}} EngineEvent
 */

export {};
