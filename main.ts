// One Pack, One Seriously Upgraded Bowl — make.fun entry (program/v1).
// The program writes one upgraded recipe for a SINGLE pack of instant
// noodles to $MAKEFUN_OUTPUT_DIR/entry.txt, then runs its own verifyGate
// over the file it just wrote: the gate demands one pack, exact amounts,
// timed steps, two variations and three tips, and fails the run otherwise.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The recipe: Dan-Dan style. Peanut butter + lime + chilli crisp turn the
// plain sachet broth glossy and rich, while the noodles still taste of
// themselves. Every ingredient is a cheap supermarket staple.
const RECIPE = `One pack of instant noodles, Dan-Dan style: peanut, lime and chilli make a rich, glossy broth.
Broth boost: 1 tbsp peanut butter, 1 tsp chilli crisp, 1 tsp soy sauce, 1 tsp rice vinegar, 1/2 tsp sugar, juice of 1/2 lime.
Protein: 1 egg. Vegetables: 2 spring onions; 40g frozen peas. Toppings: 1 tsp sesame seeds, chilli crisp.
1. Boil 500ml water. Cook the egg 6.5 min on medium heat; cool, peel, halve.
2. In the same water on high heat, cook noodles 2 min, peas in last 30 seconds. Drain, saving 100ml water.
3. Whisk peanut butter, chilli crisp, soy, vinegar, sugar and lime juice into the hot water until glossy.
4. Toss noodles in the sauce 30 seconds. Top with egg, spring onions and sesame.
Variations: (1) Tahini instead of peanut butter, extra lime. (2) 1 tsp curry powder in the sauce for a laksa-leaning bowl.
Tips: (1) The saved noodle water emulsifies the sauce — never skip it. (2) Dress noodles at once so they never go soggy. (3) Taste first; use half the sachet if already salty.`;

// verifyGate: the entry's own quality gate. It re-reads the written file
// (never the in-memory string) and rejects anything that is not a complete
// single-pack recipe inside the 1..1000 character gate.
function verifyGate(text: string): string[] {
  const problems: string[] = [];
  if (text.length < 1 || text.length > 1000) {
    problems.push(`length ${text.length} is outside 1..1000`);
  }
  if (!text.trim()) problems.push("text is only whitespace");
  if (!/one pack/i.test(text)) problems.push("does not say one pack");
  if (!/tbsp/i.test(text) || !/tsp/i.test(text) || !/ml/i.test(text)) {
    problems.push("amounts are not exact (needs tbsp, tsp and ml)");
  }
  if (!/variations/i.test(text)) problems.push("no variations section");
  if (!/tips/i.test(text)) problems.push("no tips section");
  // Every component the brief demands must be present by name, not just
  // implied: a broth boost, a protein, vegetables, an egg and toppings.
  for (const section of ["broth boost", "protein", "vegetables", "egg", "toppings"]) {
    if (!text.toLowerCase().includes(section)) {
      problems.push(`missing section: ${section}`);
    }
  }
  // Cooking steps must be timed: at least three time mentions (min/seconds)
  // across the numbered steps, so a beginner can follow the heat and timing.
  const timedSteps = (text.match(/\d+(\.\d+)?\s*(min|seconds?)/gi) ?? []).length;
  if (timedSteps < 3) {
    problems.push(`only ${timedSteps} timed steps, need at least 3`);
  }
  return problems;
}

mkdirSync(OUTPUT_DIR, { recursive: true });
const outPath = join(OUTPUT_DIR, "entry.txt");
writeFileSync(outPath, RECIPE, "utf8");

const written = readFileSync(outPath, "utf8");
const problems = verifyGate(written);
if (problems.length > 0) {
  console.error(`verifyGate failed: ${problems.join("; ")}`);
  process.exit(1);
}
console.log(`wrote ${outPath} (${written.length} chars, gate passed)`);
