// Three-step burnt-rice rescue — a deterministic composer/scorer.
// Hand-authored variants are scored against the published judging
// criteria (exactly three practical steps, texture kept fluffy, burnt
// smell cut, charred bits excluded, brevity) and the best one, inside
// the 280-character gate, is written out. Node stdlib only.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const LIMIT = 280;

interface Variant {
  name: string;
  steps: [string, string, string];
}

const VARIANTS: Variant[] = [
  {
    name: "stir-and-hope",
    steps: [
      "Take the pot off the stove and stir the rice well so the burnt part mixes in.",
      "Add a splash of water and cover it for a few minutes.",
      "Serve it with a strong sauce so nobody notices the taste.",
    ],
  },
  {
    name: "rinse-it",
    steps: [
      "Tip all the rice into a colander and rinse it under cold water.",
      "Pick out the darkest grains with your fingers.",
      "Reheat it in the microwave with a wet paper towel on top.",
    ],
  },
  {
    name: "wet-towel-rescue",
    steps: [
      "Off heat: pot on a cold wet towel 2 minutes to halt cooking; never stir or scrape.",
      "Spoon only pale top rice into a warm bowl, leaving all brown/black bits behind.",
      "Cover with damp towel and lid 5 minutes, then fluff gently - smoke lifts, grains stay separate.",
    ],
  },
  {
    name: "bread-trick",
    steps: [
      "Move the pot off the heat and do not stir the rice at all.",
      "Lift the unburnt top layer into another pot with a big spoon.",
      "Lay a slice of bread on top, lid on, wait 10 minutes, then remove the bread and serve.",
    ],
  },
];

function render(v: Variant): string {
  return v.steps.map((step, i) => `${i + 1}. ${step}`).join("\n");
}

// Weigh a variant the way the judge brief does: practical right now,
// texture preserved, burnt smell and char kept out, short and clear.
function score(v: Variant): number {
  const text = render(v);
  const t = text.toLowerCase();
  const chars = [...text].length;
  if (chars < 1 || chars > LIMIT) return -Infinity;
  let s = 0;

  // Stop the damage first, without spreading the scorch.
  if (/off (the )?heat/.test(t)) s += 8;
  if (/never stir|do not stir|don't stir/.test(t)) s += 8;
  if (/scrape/.test(t)) s += 4;
  if (/wet towel|cold/.test(t)) s += 5;

  // Save only the edible layer; leave every charred bit behind. Naming
  // the pale layer and the brown/black bits explicitly beats a vague
  // "top layer", because the cook can see exactly where to stop.
  if (/only (the )?pale top/.test(t)) s += 10;
  else if (/top layer|unburnt top/.test(t)) s += 5;
  if (/brown\/black bits/.test(t)) s += 7;
  else if (/leaving all|behind/.test(t)) s += 3;
  if (/spoon/.test(t)) s += 3;

  // Cut the smell while keeping grains fluffy and separate. A damp
  // towel steams the smoke off in minutes; bread works too but cools
  // the rice and can leave crumbs, so it earns less.
  if (/damp towel/.test(t)) s += 7;
  else if (/bread/.test(t)) s += 3;
  if (/fluff/.test(t)) s += 6;
  if (/separate|fluffy/.test(t)) s += 6;
  if (/smoke lifts|smell/.test(t)) s += 5;
  if (/warm bowl/.test(t)) s += 3;

  // Concrete timings a home cook can follow immediately.
  s += Math.min(12, ((t.match(/\d+\s?minutes/g) ?? []).length) * 4);

  // Penalties: habits that spread scorch or wreck texture.
  if (/stir the rice well|mixes in/.test(t)) s -= 16;
  if (/rinse/.test(t)) s -= 10;
  if (/splash of water|microwave/.test(t)) s -= 6;

  // Brevity inside the gate, without starving the instructions.
  s += chars >= 200 ? 4 : 0;
  return s;
}

const ranked = [...VARIANTS].sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name));
const winner = render(ranked[0]) + "\n";

const out = process.env.ENTRY_OUTPUT ?? "/output/entry.txt";
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, winner, "utf8");
