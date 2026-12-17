// Values for Today, Meals, Recipe and Grocery list.
import * as s from "./state.js";
import * as c from "./common.js";

const ALSO = ["breakfast", "lunch", "snack"];

// --- Today -------------------------------------------------------------------------------
let today = {};
// Ava's four energy buttons, and the fatigue score (0-5) each one logs for the model
const ENERGY = [["Low", 3], ["Okay", 2], ["Good", 1], ["Great", 0]];

export function Today(go) {
  const { cycle, scores, signals, triggers } = s.view, known = c.known(), vary = c.unclear(), a = c.angle();
  const meals = s.meals("tomorrow"), dinner = meals.find((m) => m.slot === "dinner") ?? meals[0];
  const pickEnergy = ([label, score], i) => {
    const on = scores.fatigue === score || (i === 0 && scores.fatigue > 3);
    return { label, isLow: i === 0, isOkay: i === 1, isGood: i === 2, isGreat: i === 3, pressed: c.yes(on),
      bg: on ? "#86BDF4" : "transparent", border: on ? "#192B40" : "transparent",
      pick: () => s.checkIn({ fatigue: on ? null : score }) };
  };
  const hour = new Date().getHours(), reading = (label) => signals.find((x) => x.label === label)?.value;
  const said = ["Sleep", "Resting heart rate"].map(reading);
  return {
    greeting: `Good ${hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"}, ${s.me().name}`,
    today: c.date(new Date(), { weekday: "long", month: "long", day: "numeric" }),
    wheel: { bg: c.ring(true), m: 32, x: (143 + 128 * Math.cos(a) - 16).toFixed(1), y: (143 + 128 * Math.sin(a) - 16).toFixed(1) },
    wheelOp: known ? 1 : 0.45, hasMarker: known, dayNum: known || vary ? cycle.day : "?",
    dayOf: known ? `of about ${cycle.length}` : vary ? `of ${vary.lengths}` : "still learning", phaseLabel: known ? c.PH[cycle.phase].name : "",
    wheelLabel: known ? `Cycle day ${cycle.day} of about ${cycle.length}, ${c.PH[cycle.phase].name} phase` : "Cycle phase not known yet",
    phaseLine: vary ? `${vary.dates}.` : known ? `Next period likely around ${c.nextPeriod()}.` : cycle.length
      ? `This cycle is past your usual ${cycle.length} days.` : "We're still learning your rhythm.",
    phaseLink: "How tide estimates this", toPhase: () => { today.why = "phase"; },
    cook: () => dinner && go(`Recipe/tomorrow/${dinner.slot}`),
    dinnerKey: dinner?.recipe_id, dinnerName: dinner?.recipe.name ?? "No recipe fits yet",
    dinnerImg: dinner ? c.picture(dinner.recipe_id) : "images/quinoa.png",
    dinnerLine: dinner ? `${dinner.recipe.minutes} minutes hands-on.` : "Try a longer cooking time.",
    others: ALSO.map((slot) => meals.find((m) => m.slot === slot)).filter((m) => m && m !== dinner)
      .map((m) => ({ img: c.picture(m.recipe_id), label: `${c.cap(m.slot)}: ${m.recipe.name}`, op: 1, logged: false })),
    tip: s.plans.tomorrow.cards[0]?.says ?? "Nothing stands out today, so tomorrow is simply a balanced day.",
    openWhy: () => { today.why = "plan"; }, closeWhy: () => { today.why = null; }, whyOpen: !!today.why,
    whyTitle: today.why === "phase" ? "How tide estimates your phase" : "What shaped tomorrow's meals",
    whyItems: c.why(today.why === "phase" ? [
      ["data", "Your past period dates", cycle.day ? `Today is day ${cycle.day} since your last period started.` : "No period start has been logged yet."],
      c.phaseItem(),
      ["general", "A rough guide", "Only hormone tests can confirm ovulation, so phases here are always estimates."],
    ] : [c.outlookItem(), triggers.length === 0 && ["data", "Nothing stood out today", "So tomorrow is a balanced day."], ...c.planItems("tomorrow")]),
    energy: ENERGY.map(pickEnergy), checkLink: s.checkedIn() ? "Checked in today. Edit your check-in" : "Do the full check-in",
    hasDevice: s.store.watch, noDevice: !s.store.watch,
    healthLine: said.every((x) => x !== undefined) ? `Slept ${c.hm(said[0])}. Resting heart rate ${Math.round(said[1])}.` : "See your health data",
  };
}

// --- Meals -------------------------------------------------------------------------------
const FRESH_MEALS = { when: "tomorrow", swap: null, why: null, f: {}, toast: "" };
let meals = { ...FRESH_MEALS };
const DAIRY = ["milk"];
const FILTERS = [
  ["Under 15 min", (r) => r.minutes <= 15], ["Plant-based", (r) => r.diets.includes("vegetarian")],
  ["No dairy", (r) => !r.allergens.some((a) => DAIRY.includes(a))],
  ["Beans or lentils", (r) => r.ingredients.some((i) => /bean|lentil|chickpea|edamame/i.test(i.name))],
  ["Fish", (r) => r.allergens.includes("fish")],
];
const DIETS = (r) => (r.diets.includes("vegan") ? "Vegan" : r.diets.includes("vegetarian") ? "Vegetarian" : "With meat or fish");

function alternatives(when, slot, done) {
  const now = s.meals(when).find((m) => m.slot === slot).recipe_id, plan = s.plans[when];
  return plan.swaps[slot].filter((o) => o.recipe_id !== now).map((o) => {
    const r = plan.recipes[o.recipe_id];
    return { r, img: c.picture(r.id), name: r.name, mins: r.minutes, tags: DIETS(r), why: o.why,
      pick: () => { s.store.swaps[`${when}-${slot}`] = r.id; s.save(); done(r); } };
  });
}
function whyMeal(m) {
  return c.why([c.phaseItem(), ["general", "General guidance", m.why],
    ["choice", "Your preferences", `${c.preferences()} This takes ${m.recipe.minutes} minutes and contains ${c.listed(m.recipe.allergens.map(c.plain)) || "none of the nine major allergens"}.`]]);
}
const heart = (id) => {
  const on = !!s.store.saved[id];
  return { savedP: c.yes(on), saveLabel: on ? "Remove from saved" : "Save recipe", saveFg: on ? "#B9507A" : "#192B40", heartFill: on ? "#F1C5D3" : "none",
    save: () => { s.store.saved[id] = !on; s.save(); } };
};

export function Meals(go, later) {
  if (!s.plans[meals.when]) meals.when = "tomorrow";
  const offset = meals.when === "tomorrow" ? 1 : 0, on = c.phaseOn(s.store.day + offset), phase = c.PH[on.phase] ?? c.NO_PHASE;
  const list = c.SLOTS.map((slot) => s.meals(meals.when).find((m) => m.slot === slot)).filter(Boolean);
  const current = list.find((m) => m.slot === meals.swap), whyFor = list.find((m) => m.slot === meals.why);
  const alts = current ? alternatives(meals.when, current.slot, (r) => {
    meals.swap = null; meals.toast = `Swapped in ${r.name.toLowerCase()}.`; later(() => { meals.toast = ""; });
  }).filter((a) => FILTERS.every(([name, fits]) => !meals.f[name] || fits(a.r))) : [];
  const days = [s.plans.today && ["today", "Today", 0], ["tomorrow", "Tomorrow", 1]].filter(Boolean);
  return {
    days: days.map(([when, wd, n]) => ({ wd: n ? c.date(s.dateOf(s.store.day + n), { weekday: "short" }) : wd, num: s.dateOf(s.store.day + n).getDate(),
      sel: c.yes(when === meals.when), ...c.dark(when === meals.when, "transparent"), dot: (c.PH[c.phaseOn(s.store.day + n).phase] ?? c.NO_PHASE).fill,
      pick: () => { meals.when = when; } })),
    dayTitle: `${offset ? "Tomorrow" : "Today"}${on.phase ? `, day ${on.n}, ${phase.name.toLowerCase()}` : ""}.${s.plans[meals.when].note ? ` ${s.plans[meals.when].note}` : ""}`,
    phaseFill: phase.fill, phaseMark: phase.mark, groceryCount: cart().length || "",
    meals: list.map((m, i) => ({
      dir: i % 2 ? "row-reverse" : "row", imgMargin: i % 2 ? "0 -34px 0 0" : "0 0 0 -30px", textPad: i % 2 ? "0 0 0 28px" : "0 20px 0 6px",
      imgOp: logged(m) ? 0.7 : 1, loggedTxt: logged(m) ? ", logged" : "", img: c.picture(m.recipe_id), name: m.recipe.name,
      slot: c.cap(m.slot), slotLow: m.slot, mins: m.recipe.minutes, ...heart(m.recipe_id),
      open: () => go(`Recipe/${meals.when}/${m.slot}`), swap: () => { meals.swap = m.slot; meals.f = {}; }, why: () => { meals.why = m.slot; },
    })),
    swapOpen: !!current, swapSlot: current?.slot, swapCurrent: current?.recipe.name.toLowerCase(), alts, noAlts: !alts.length,
    closeSwap: () => { meals.swap = null; }, clearFilters: () => { meals.f = {}; },
    filters: FILTERS.map(([label]) => { const f = !!meals.f[label]; return { label, pressed: c.yes(f), ...c.dark(f, "transparent"), border: f ? "#192B40" : "#A9C3D6", toggle: () => { meals.f[label] = !f; } }; }),
    hasToast: !!meals.toast, toast: meals.toast,
    whyOpen: !!whyFor, whyTitle: whyFor?.recipe.name, whyItems: whyFor ? whyMeal(whyFor) : [], closeWhy: () => { meals.why = null; },
  };
}

// --- Recipe ------------------------------------------------------------------------------
const WHEN = ["Just now", "At dinner, 7 pm", "Earlier today"], TIMES = ["Now", "7:00", "Earlier"];
const PORTION = ["Less than planned", "As planned", "More"], ATE = ["Ate less than planned", "From your plan", "Ate more than planned"];
const FEEL = [["Satisfied", { s: "very" }], ["Energized", { e: "good" }], ["Still hungry", { h: "very" }], ["A bit heavy", { x: "heavy" }]];
let recipe = {};

const diaryToday = () => s.store.diary[s.store.day] ?? [];
const logged = (m) => diaryToday().some((e) => e.id === m.recipe_id);
export function addToDiary(entry) {
  s.store.diary[s.store.day] = [...diaryToday(), { feel: {}, ...entry }];
  s.save();
}

export function Recipe(go, later, when, slot) {
  const m = s.meals(when).find((x) => x.slot === slot);
  if (!m) { go("Meals"); return null; }
  const r = m.recipe, n = r.nutrition, { cart: list } = s.store;
  if (recipe.id !== r.id) recipe = { id: r.id, servings: m.servings, have: {}, done: {}, when: 0, portion: 1, feel: {}, toast: recipe.toast };
  const say = (text) => { recipe.toast = text; later(() => { recipe.toast = ""; }); };
  const onList = !!list.recipes[r.id], need = r.ingredients.filter((_, i) => !recipe.have[i]).length;
  const steps = r.steps.map((text, i) => { const on = !!recipe.done[i];
    return { n: i + 1, text, pressed: c.yes(on), num: on ? "#A0EBD9" : "#6089AD", strike: on ? "line-through" : "none", fg: on ? "#4A6886" : "#192B40", toggle: () => { recipe.done[i] = !on; } }; });
  const done = steps.filter((x) => x.pressed === "true").length, saved = heart(r.id);
  return {
    key: r.id, img: c.picture(r.id), name: r.name, short: r.name.toLowerCase(), mins: r.minutes, tagLine: DIETS(r).toLowerCase(), why: m.why,
    slotLine: `${when === "today" ? "Today's" : "Tomorrow's"} ${slot}`, servings: recipe.servings, servingsLabel: `${recipe.servings} serving${recipe.servings === 1 ? "" : "s"}`,
    less: () => { recipe.servings = Math.max(0.5, recipe.servings - 0.5); }, more: () => { recipe.servings = Math.min(8, recipe.servings + 0.5); },
    ing: r.ingredients.map((x, i) => { const on = !!recipe.have[i];
      return { name: x.name, amt: c.grams(x.grams * recipe.servings / r.servings), checked: c.yes(on), box: on ? "#192B40" : "#6089AD", fill: on ? "#192B40" : "transparent", fg: on ? "#4A6886" : "#192B40", strike: on ? "line-through" : "none", toggle: () => { recipe.have[i] = !on; } }; }),
    steps, doneLabel: done === steps.length ? "All done. Enjoy!" : `${done} of ${steps.length} done`,
    nutrition: `Per serving: ${Math.round(n.energy_kcal)} kcal, ${Math.round(n.protein_g)} g protein, ${Math.round(n.fiber_g)} g fiber, ${Math.round(n.iron_mg)} mg iron.`,
    listAdded: onList, listLabel: onList ? "On your grocery list" : `Add ${need} items to grocery list`, listBg: onList ? "#A0EBD9" : "transparent",
    addList: () => {
      if (onList) delete list.recipes[r.id];
      else { list.recipes[r.id] = { name: r.name, items: r.ingredients.map((x) => [x.name, x.grams * recipe.servings / r.servings]) }; say("Added to your grocery list."); }
      r.ingredients.forEach((x, i) => { if (recipe.have[i]) list.checked[x.name] = true; delete list.removed[x.name]; });
      s.save();
    },
    ...saved, toggleSave: saved.save,
    logLabel: logged(m) ? "Logged" : "Log this meal", logBg: logged(m) ? "#A0EBD9" : "#86BDF4", logOpen: !!recipe.log,
    openLog: () => { recipe.log = !logged(m); }, closeLog: () => { recipe.log = false; },
    whenOpts: WHEN.map((l, i) => c.sheetChip(l, recipe.when === i, () => { recipe.when = i; })),
    portionOpts: PORTION.map((l, i) => c.sheetChip(l, recipe.portion === i, () => { recipe.portion = i; })),
    feelOpts: FEEL.map(([l]) => c.sheetChip(l, !!recipe.feel[l], () => { recipe.feel[l] = !recipe.feel[l]; })),
    saveLog: () => {
      addToDiary({ id: r.id, name: r.name, slot, time: TIMES[recipe.when], source: ATE[recipe.portion], feel: Object.assign({}, ...FEEL.filter(([l]) => recipe.feel[l]).map(([, f]) => f)) });
      recipe.log = false; say("Logged to your diary.");
    },
    swapOpen: !!recipe.swap, openSwap: () => { recipe.swap = true; }, closeSwap: () => { recipe.swap = false; },
    alts: recipe.swap ? alternatives(when, slot, (x) => { recipe.swap = false; say(`Swapped. Your plan now shows ${x.name.toLowerCase()}.`); }) : [],
    whyOpen: !!recipe.why, whyTitle: r.name, whyItems: whyMeal(m), openWhy: () => { recipe.why = true; }, closeWhy: () => { recipe.why = false; },
    hasToast: !!recipe.toast, toast: recipe.toast,
  };
}

// --- Grocery list ------------------------------------------------------------------------
const AISLES = [
  ["Dairy and eggs", /yogurt|cheese|mozzarella|feta|parmesan|^eggs|soy milk/i],
  ["Proteins", /salmon|trout|mackerel|sardine|shrimp|chicken|turkey|pork|sirloin|tofu|tempeh|beans, no|cannellini|chickpeas|lentils|edamame/i],
  ["Grains", /rice|quinoa|oats|bread|pita|muffin|pasta|noodles|tortilla/i],
  ["Pantry", /oil|vinegar|soy sauce|syrup|canned|ground|powder|paprika|oregano|seeds|butter|almonds|walnuts|chocolate|hummus/i],
  ["Produce", /./],
];
let grocery = {};
function cart(range = "Both days") {
  const items = new Map(), { cart: list } = s.store;
  const add = (name, g, use) => {
    if (name === "Water" || list.removed[name]) return;
    const i = items.get(name) ?? { name, g: 0, uses: [] };
    i.g += g; if (!i.uses.includes(use)) i.uses.push(use);
    items.set(name, i);
  };
  for (const when of ["today", "tomorrow"]) {
    if (range !== "Both days" && range.toLowerCase() !== when) continue;
    for (const m of s.meals(when)) if (!list.recipes[m.recipe_id]) for (const x of m.recipe.ingredients) add(x.name, x.grams * m.servings / m.recipe.servings, `${m.recipe.name} · ${when}`);
  }
  for (const r of Object.values(list.recipes)) for (const [name, g] of r.items) add(name, g, `${r.name} · added from recipe`);
  for (const name of list.extra) add(name, 0, "Added by you");
  return [...items.values()];
}

export function Grocery() {
  grocery.range ??= "Both days";
  const { cart: list } = s.store, all = cart(grocery.range), done = all.filter((i) => list.checked[i.name]).length;
  const aisle = (i) => (i.g ? AISLES.find(([, re]) => re.test(i.name))[0] : "Other");
  const groups = ["Produce", "Proteins", "Grains", "Dairy and eggs", "Pantry", "Other"].map((name) => {
    const items = all.filter((i) => aisle(i) === name && !(grocery.hide && list.checked[i.name])).map((i) => {
      const on = !!list.checked[i.name], open = grocery.open === i.name;
      return { name: i.name, qty: i.g ? c.grams(i.g) : "Added by you", forText: i.uses.length > 1 ? ` · for ${i.uses.length} recipes` : i.g ? ` · ${i.uses[0].split(" · ")[0].toLowerCase()}` : "", uses: i.uses,
        checked: c.yes(on), box: on ? "#4F93DA" : "#A9C3D6", fill: on ? "#4F93DA" : "#FAFCFD", strike: on ? "line-through" : "none", fg: on ? "#4A6886" : "#192B40",
        isOpen: open, expanded: c.yes(open), removeLabel: `Remove ${i.name}`, toggle: () => { list.checked[i.name] = !on; s.save(); },
        expand: () => { grocery.open = open ? null : i.name; }, remove: () => { list.removed[i.name] = true; s.save(); } };
    });
    return { name, items, count: `${items.length} item${items.length === 1 ? "" : "s"}` };
  }).filter((g) => g.items.length);
  return {
    subtitle: `From ${grocery.range === "Both days" ? "today's and tomorrow's" : `${grocery.range.toLowerCase()}'s`} meals. Duplicates are combined.`,
    ranges: ["Today", "Tomorrow", "Both days"].map((label) => ({ label, sel: c.yes(grocery.range === label), ...c.dark(grocery.range === label, "transparent"), pick: () => { grocery.range = label; } })),
    groups, doneText: `${done} of ${all.length} in your cart`, pct: all.length ? Math.round(done / all.length * 100) : 0, allDone: all.length > 0 && done === all.length,
    hideLabel: grocery.hide ? "Show checked" : "Hide checked", toggleHide: () => { grocery.hide = !grocery.hide; },
    draft: grocery.draft ?? "", setDraft: (e) => { grocery.draft = e.target.value; },
    add: () => { const v = (grocery.draft ?? "").trim(); if (!v) return; delete list.removed[v]; if (!list.extra.includes(v)) list.extra.push(v); grocery.draft = ""; s.save(); },
  };
}

/** Forget open sheets and filters when arriving at a screen. */
export function reset(name) {
  if (name === "Today") today = {};
  if (name === "Meals") meals = { ...FRESH_MEALS, when: meals.when };
  if (name === "Recipe") recipe = {};
  if (name === "Grocery") grocery = {};
}
