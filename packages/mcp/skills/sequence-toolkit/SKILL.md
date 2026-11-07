---
name: sequence-toolkit
description:
  Peptide sequence analysis: molecular weight, formula, residue composition,
  charge-related properties, sequence validation. Use when the user gives an
  amino acid sequence (letters like "YEQSKG", "GSHM", "H2N-...-COOH"), asks for
  MW/formula/composition of a peptide, wants sequences compared, or says
  "analyze this sequence", "peptide mass". Works with or without the MCP server.
---

# Sequence Toolkit

Conventions first: one-letter IUPAC codes, monoisotopic masses, neutral
(unterminated) chain unless stated. Non-standard letters (U = selenocysteine,
B = Asx, Z = Glx, O = pyrrolysine) — state the convention you applied.

## Fast path (MCP available)

Call `peptide_molecular_weight` with the raw sequence. It returns monoisotopic
MW (Da), Hill formula, residue composition, and flags invalid characters.
Present MW as an integer-rounded plus two-decimal value, e.g. "602.26 Da".

## Manual path (no tools)

Monoisotopic residue masses (Da), free amino acid minus H₂O for the chain:

A 71.03711 · C 103.00919 · D 115.02694 · E 129.04259 · F 147.06841
G 57.02146 · H 137.05891 · I 113.08406 · K 128.09496 · L 113.08406
M 131.04048 · N 114.04293 · P 97.05276 · Q 128.05858 · R 156.10111
S 87.03203 · T 101.04768 · V 99.06841 · W 186.07931 · Y 163.06333

MW = Σ(residue masses) + 18.01056 (H₂O for the termini).
Post-translational mods: add their mass deltas explicitly (e.g. disulfide
bridge −2.01565 Da, phosphorylation +79.96633 Da) and label them.

## Compare two sequences

1. Same length? Report per-position differences (mutations) first.
2. Then mass difference (ΔMW) with the residue(s) that explain it.
3. Note shared motifs only if asked.

## Output contract

- The sequence as received (echo it back to catch transcription errors).
- MW, formula, length, composition.
- Any assumptions (conventions, mods, unterminated chain).
- Research reference only.

## Hard rules

- If the input contains characters outside the code set, list them and ask
  rather than silently dropping them (the MCP tool reports them).
- Never guess a post-translational modification that was not stated.
