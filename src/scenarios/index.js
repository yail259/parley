import { reviewCase } from './review.js';
import { windowCase } from './window.js';
import { orangeCase } from './orange.js';
import { claimCase } from './claim.js';
import { supplierCase } from './supplier.js';

/** Every scenario, in the order the picker shows them. */
const scenarios = [reviewCase, windowCase, orangeCase, claimCase, supplierCase];

export { scenarios };
