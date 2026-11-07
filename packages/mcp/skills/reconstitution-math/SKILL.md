---
name: reconstitution-math
description:
  Reconstitution and dilution math for lyophilized research peptides: concentration,
  syringe volumes, serial dilutions, splits. Use when the user mentions BAC water,
  bacteriostatic water, reconstitution, "how many units per", mg/kg solutions,
  vial math, or asks to check a reconstitution calculation. Self-contained — works
  without any MCP server. Research/lab context only; not medical advice.
---

# Reconstitution Math

Core relation, once, always in the same units:

```
concentration = mass / volume
  mass in mg (1 mg = 1000 µg)
  volume in mL (1 mL = 100 units on a U-100 insulin syringe)
```

## Standard workflow

1. **Read the vial**: peptide mass in mg (e.g. 5 mg) — use the label, not the order.
2. **Choose diluent volume** in mL (e.g. 2 mL BAC water).
3. **Concentration** = mg ÷ mL → mg/mL (then ×1000 for µg/mL).
4. **Draw volume** for a target amount: volume = target ÷ concentration.
5. **Syringe units** = draw volume in mL × 100 (U-100 syringe).

Worked example — 5 mg vial + 2 mL BAC:

- Concentration: 5 ÷ 2 = 2.5 mg/mL = 2500 µg/mL
- Target 250 µg: 250 ÷ 2500 = 0.1 mL = 10 units

## Verification script

Run `node check-reconstitution.mjs <mg> <mL> <target-µg>` from this folder to
verify any hand calculation:

```bash
node check-reconstitution.mjs 5 2 250
# → concentration 2.5 mg/mL · draw 0.10 mL · 10 units (U-100)
```

## Serial dilution

To reach a low concentration: dilute in steps, track the factor each step
(e.g. 1:10 twice = 100× total dilution). State the total factor in the answer.

## Hard rules

- Show the formula and the arithmetic, not just the number.
- Refuse to convert this into injection guidance for humans; the math is for
  laboratory preparation only. Research chemicals are not for human use.
- If inputs are ambiguous (two vial sizes, unknown concentration), ask instead
  of guessing.
