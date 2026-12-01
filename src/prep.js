// Preparation content by scenario id. The data lives on each scenario in src/scenarios.
import { scenarios } from './scenarios/index.js';

const prep = Object.fromEntries(scenarios.map(scenario => [scenario.id, scenario.prep]));

export { prep };
