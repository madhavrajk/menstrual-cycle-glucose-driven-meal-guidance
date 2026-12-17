// Values the screens share. Colors and sizes are the ones in Ava's v4 files.
import * as s from "./state.js";

export const SLOTS = ["breakfast", "lunch", "snack", "dinner"];
export const PH = {
  Menstrual: { name: "Menstrual", fill: "#F1C5D3", mark: "#B9507A" },
  Follicular: { name: "Follicular", fill: "#B6D9F5", mark: "#4F93DA" },
  Fertility: { name: "Ovulatory", fill: "#A0EBD9", mark: "#2A9A6A" },
  Luteal: { name: "Luteal", fill: "#86BDF4", mark: "#4D5FB0" },
};
export const NO_PHASE = { name: "", fill: "#EAF3F8", mark: "#A9C3D6" };
const TYPICAL = [["Menstrual", 1, 5], ["Follicular", 6, 13], ["Fertility", 14, 16], ["Luteal", 17, 28]];
const CERTAINTY = { low: "Low certainty", very_low: "Very low certainty", unsupported: "No supporting trial" };

// Ava drew twelve dishes. Each recipe uses the one closest to it, and a vegan recipe never gets a
// picture with meat, fish or eggs.
const PICTURES = {
  apple: ["banana-peanut-butter-toast", "cinnamon-apple-almond-butter", "cinnamon-baked-pear"],
  chili: ["black-bean-stuffed-peppers", "black-bean-sweet-potato-tacos", "lentil-mushroom-bolognese",
    "moroccan-chickpea-stew", "sweet-potato-black-bean-hash", "turkey-bean-chili", "chicken-sweet-potato-tray-bake"],
  lentil: ["eggplant-chickpea-curry", "fennel-seed-tea", "ginger-lemon-tea", "ginger-mango-smoothie",
    "ginger-turmeric-golden-milk", "lemony-lentil-spinach-soup", "red-lentil-ginger-carrot-soup"],
  oats: ["cinnamon-quinoa-porridge", "ginger-cinnamon-overnight-oats", "raspberry-chia-pudding"],
  orange: ["fennel-orange-white-bean-salad"],
  parfait: ["cinnamon-pear-yogurt-walnuts", "greek-yogurt-berry-seed-bowl", "yogurt-kiwi-cup"],
  salmon: ["baked-trout-fennel-potatoes", "ginger-garlic-salmon", "mackerel-potato-salad", "salmon-cakes-salad",
    "salmon-egg-english-muffin", "salmon-quinoa-bowl", "sardine-white-bean-toast"],
  seeds: ["dark-chocolate-almonds"],
  stirfry: ["beef-bok-choy-stir-fry", "shrimp-vegetable-stir-fry"],
  tacos: ["kale-mushroom-omelette", "spinach-feta-scramble-toast"],
  wrap: ["chicken-brown-rice-bowl", "chicken-hummus-pita", "pork-apple-cinnamon"],
};
const PICTURE = Object.fromEntries(Object.entries(PICTURES).flatMap(([pic, ids]) => ids.map((id) => [id, pic])));
export const picture = (id) => `images/${PICTURE[id] ?? "quinoa"}.png`;

export const cap = (text) => text.charAt(0).toUpperCase() + text.slice(1);
export const plain = (name) => name.replace("_", " ");
export const listed = (items, word = "and") => items.length < 2 ? items.join("")
  : `${items.slice(0, -1).join(", ")} ${word} ${items.at(-1)}`;
export const grams = (g) => `${g < 10 ? Math.round(g * 10) / 10 : Math.round(g)} g`;
export const date = (d, o = { month: "short", day: "numeric" }) => d.toLocaleDateString("en-US", o);
export const hm = (h) => `${Math.floor(h)}h ${String(Math.round((h % 1) * 60)).padStart(2, "0")}m`;
export const yes = (on) => (on ? "true" : "false");

// Chip and tab colors
export const dark = (on, off = "#EAF3F8") => ({ bg: on ? "#192B40" : off, fg: on ? "#FAFCFD" : "#192B40" });
export const chip = (label, on, pick) => ({ label, on, pressed: yes(on), pick, ...dark(on, "#FAFCFD"), border: on ? "#192B40" : "transparent" });
export const sheetChip = (label, on, pick) => ({ label, pressed: yes(on), pick, ...dark(on) });
export const toggle = (on, label, flip) => ({ checked: yes(on), label, bg: on ? "#192B40" : "#A9C3D6", justify: on ? "flex-end" : "flex-start", toggle: flip });

const KIND = {
  data: ["Your data", "#2F5A85", "#86BDF4", "solid", "#86BDF4"],
  general: ["General guidance", "#3F5F7D", "#FAFCFD", "solid", "#A9C3D6"],
  estimate: ["Estimate", "#3F5F7D", "#FAFCFD", "dashed", "#6089AD"],
  choice: ["Your choices", "#192B40", "#192B40", "solid", "#192B40"],
};
export const why = (list) => list.filter(Boolean).map(([kind, title, text]) => {
  const [name, kindColor, dot, dotStyle, dotBorder] = KIND[kind];
  return { kind: name, kindColor, dot, dotStyle, dotBorder, title, text };
});

export const known = () => s.view.cycle.segments.length > 0;
/** The colored ring. With no known phase it shows Ava's typical 28-day ring, faded, with no marker. */
export function ring(gap) {
  const { cycle } = s.view, segments = known() ? cycle.segments : TYPICAL, length = known() ? cycle.length : 28;
  return `conic-gradient(${segments.map(([p, from, to]) => {
    const a = 360 * (from - 1) / length, b = 360 * to / length;
    return gap ? `${PH[p].fill} ${a + 1}deg ${b - 1}deg, #FAFCFD ${b - 1}deg ${b + 1}deg` : `${PH[p].fill} ${a}deg ${b}deg`;
  }).join(", ")})`;
}
export const angle = () => (known() ? ((s.view.cycle.day - 0.5) / s.view.cycle.length * 360 - 90) * Math.PI / 180 : 0);
const ahead = (days) => date(s.dateOf(s.store.day + days));
/** For cycles that vary a lot: the days the next period may start, and how long past cycles ran. */
export function unclear() {
  const { window: w, day } = s.view.cycle;
  return w && { dates: `Next period likely between ${ahead(w[0])} and ${ahead(w[1])}`, lengths: `${w[0] + day - 1} to ${w[1] + day - 1}`,
    why: `Your last cycles ran ${w[0] + day - 1} to ${w[1] + day - 1} days, so tide shows a window, not one date.` };
}
export const nextPeriod = () => ahead(s.view.cycle.next_period_in);

/** The phase on any day: logged and estimated days from the data, later ones from the estimate. */
export function phaseOn(day) {
  const past = s.view.history.find((h) => h.day === day);
  if (past) return { past, phase: past.phase === "Unknown" ? null : past.phase, n: past.cycle_day, status: past.period ? "logged" : "estimated" };
  if (day <= s.store.day || !known()) return { phase: null, status: "" };
  const { cycle } = s.view, n = (cycle.day + day - s.store.day - 1) % cycle.length + 1;
  return { phase: cycle.segments.find(([, a, b]) => n >= a && n <= b)[0], n, status: "predicted" };
}

export const preferences = () => {
  const p = s.store.profile;
  return `${cap(p.diet)}, ${p.allergies.length ? `no ${listed(p.allergies.map(plain), "or")}` : "no allergies"}, ${p.max_active_min ? `up to ${p.max_active_min} minutes hands-on` : "any cooking time"}.`;
};
export const phaseItem = () => ["estimate", known() ? "Estimated phase" : "Phase not known yet", known()
  ? `Day ${s.view.cycle.day}, ${PH[s.view.cycle.phase].name.toLowerCase()}. From your past period dates.`
  : unclear() ? unclear().why : s.view.cycle.length ? `This cycle is past your usual ${s.view.cycle.length} days, so tide doesn't guess.`
    : "An estimate needs one complete cycle."];

/** Tomorrow's forecast in words, with the model's numbers. */
export function outlookItem() {
  const { risks } = s.view, pct = (r) => `${r.label.toLowerCase()} ${Math.round(r.risk * 100)}%`;
  const likely = risks.filter((r) => r.risk >= s.info.threshold).map((r) => r.label.toLowerCase());
  return ["estimate", likely.length ? `Likely tomorrow: ${listed(likely)}` : "Nothing likely tomorrow",
    `Our model's chances: ${risks.map(pct).join(", ")}. Guidance starts at ${s.info.threshold * 100}%.${s.hasGlucose() ? "" : " No glucose estimate without sensor readings."}`];
}
export function planItems(when) {
  const { reasons, cards } = s.plans[when], logged = reasons.filter((r) => r.reason === "logged").map((r) => r.label.toLowerCase());
  return [
    logged.length && ["data", "Your check-in", `You logged ${listed(logged)}${when === "today" ? " yesterday" : " today"}.`],
    ["choice", "Your preferences", preferences()],
    ...cards.map((c) => ["general", c.says, `${CERTAINTY[c.strength]}. ${c.studied} Source: ${c.source.replace(/\.$/, "")}.`]),
  ];
}
