#!/usr/bin/env node
// Reconstitution math checker — used by the reconstitution-math skill.
// Usage: node check-reconstitution.mjs <vial-mg> <diluent-mL> <target-ug>
const [mg, mL, targetUg] = process.argv.slice(2).map(Number);
if (![mg, mL, targetUg].every((n) => Number.isFinite(n) && n > 0)) {
  console.error("usage: node check-reconstitution.mjs <vial-mg> <diluent-mL> <target-ug>");
  process.exit(1);
}
const concMgPerMl = mg / mL;
const drawMl = targetUg / 1000 / concMgPerMl;
const units = drawMl * 100; // U-100 insulin syringe
console.log(
  `vial ${mg} mg + ${mL} mL → ${concMgPerMl.toFixed(4)} mg/mL (${(concMgPerMl * 1000).toFixed(0)} µg/mL)`,
);
console.log(`target ${targetUg} µg → draw ${drawMl.toFixed(3)} mL = ${units.toFixed(1)} units (U-100)`);
