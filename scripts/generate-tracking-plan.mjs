// Usage: node scripts/generate-tracking-plan.mjs  (Node 18 or newer). Writes tracking-plan.csv
import { writeFileSync } from 'node:fs';
import { trackingPlanCsv } from '../js/tracking-plan.js';
const { EVENTS } = await import(new URL('../js/tracking.js', import.meta.url));
const csv = trackingPlanCsv(EVENTS);
writeFileSync(new URL('../tracking-plan.csv', import.meta.url), csv);
console.log(`tracking-plan.csv: ${csv.trim().split('\n').length - 1} events`);
