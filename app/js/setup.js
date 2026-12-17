// Values for the welcome slides, Preferences, Settings and How tide works.
import * as s from "./state.js";
import * as c from "./common.js";

// --- Welcome -----------------------------------------------------------------------------
const SLIDES = [
  ["rhythm", "Four moon phases over gentle waves with a bowl of oats", "Your rhythm, not a rulebook", "tide suggests meals for where you might be in your cycle. No calorie counting, no off-limits foods."],
  ["signals", "A ring, a watch and a glucose sensor flowing into a bowl of food", "Signals, if you want them", "Connect a watch or glucose sensor, or skip it and start from general guidance."],
  ["chili", "A bowl of sweet potato chili", "Every suggestion has a why", "Tap any meal to see what shaped it. Swap it, save it or skip it."],
];
let step = 0;
export function Onboarding() {
  return {
    isWelcome: step === 0, canBack: step > 0, noBack: step === 0, stepNum: step + 1, progressLabel: `Step ${step + 1} of 4`,
    slides: SLIDES.map(([img, alt, title, text], i) => ({ on: i + 1 === step, img: `images/${img}.png`, alt, title, text })),
    dots: [0, 1, 2, 3].map((i) => ({ w: i === step ? 28 : 8, bg: i <= step ? "#192B40" : "#B6D9F5" })),
    notLast: step < 3, isLast: step === 3, cta: step ? "Next" : "Get started",
    next: () => { step = Math.min(3, step + 1); }, back: () => { step = Math.max(0, step - 1); },
  };
}

// --- Preferences -------------------------------------------------------------------------
const DIET = [["omnivore", "I eat everything", "Meat, fish, dairy and plants"], ["vegetarian", "Vegetarian", "No meat or fish"], ["vegan", "Vegan", "Fully plant-based"]];
const TIME = [[10, "10 minutes or less", "Assemble, no real cooking"], [15, "About 15 minutes", "Something simple"], [20, "About 20 minutes", "Quick weeknight meals"],
  [30, "Around 30 minutes", "A little prep is fine"], [null, "I enjoy longer recipes", "Weekends, batch cooking"]];
const GOAL = [["maintain", "Keep it steady"], ["lose", "Lose a little"], ["gain", "Gain a little"]];
const BODY = [["height_cm", "Height", "cm", 120, 220], ["weight_kg", "Weight", "kg", 30, 250], ["age", "Age", "", 18, 55]];
const STEPS = [
  { eyebrow: "Your food", title: "How do you like to eat?", text: "We only suggest meals that fit. You can change this anytime.", isRows: true },
  { eyebrow: "Your food", title: "Anything you can't eat?", text: "Allergies and intolerances. We never show recipes that include these.", isChips: true },
  { eyebrow: "Your kitchen", title: "How much time do you usually have?", text: "On most days. Weekends can be different.", isRows: true },
  { eyebrow: "Your portions", title: "A little about you", text: "Used only to size your portions.", isBody: true },
  { eyebrow: "All set", title: "Here's your starting point", text: "Tide will adjust as you swap meals and check in.", isSummary: true },
];
const LAST = STEPS.length - 1;
const label = (list, value) => list.find(([v]) => v === value)?.[1] ?? `${value} minutes`;
const allergies = (p) => (p.allergies.length ? c.cap(c.listed(p.allergies.map(c.plain))) : "None");
let pref = null;

export function Preferences(go) {
  pref ??= { p: structuredClone(s.store.profile), step: s.store.onboarded ? LAST : 0 };
  const { p, step: at } = pref, editing = s.store.onboarded;
  const row = (key) => ([value, name, note]) => { const on = p[key] === value;
    return { label: name, note, on, pressed: c.yes(on), bg: on ? "#B6D9F5" : "#FAFCFD", border: on ? "#192B40" : "transparent", ring: on ? "#192B40" : "#A9C3D6", dot: on ? "#192B40" : "#FAFCFD", pick: () => { p[key] = value; } }; };
  const pick = (key) => ([value, name]) => c.chip(name, p[key] === value, () => { p[key] = value; });
  const turn = async (to) => { pref.step = pref.ret ? LAST : to; pref.ret = false; if (pref.step === LAST) pref.count = await s.countRecipes(p); };
  const done = async () => { s.save({ profile: p, onboarded: true }); await s.refresh(); pref = null; go(editing ? "Settings" : "Today"); };
  const none = { isRows: false, isChips: false, isBody: false, isSummary: false, hasInput: false, opts: [] };
  const opts = [DIET.map(row("diet")),
    [c.chip("None", !p.allergies.length, () => { p.allergies = []; }), ...s.info.allergens.map((a) => c.chip(c.cap(c.plain(a)), p.allergies.includes(a), () => { p.allergies = p.allergies.includes(a) ? p.allergies.filter((x) => x !== a) : [...p.allergies, a]; }))],
    TIME.map(row("max_active_min"))];
  const move = (key, by, low, high) => () => { p[key] = Math.min(high, Math.max(low, p[key] + by)); };
  return {
    stepNum: at + 1, progressLabel: `Step ${at + 1} of ${STEPS.length}`, bars: STEPS.map((_, i) => ({ bg: i <= at ? "#192B40" : "#C9DDEA" })),
    steps: STEPS.map((x, i) => ({ ...none, ...x, on: i === at, opts: opts[i] ?? [],
      fields: BODY.map(([key, name, unit, low, high]) => ({ label: name, value: `${p[key]} ${unit}`, less: move(key, -1, low, high), more: move(key, 1, low, high) })),
      groups: [{ label: "A usual week", opts: s.info.activity.map((a) => [a, c.cap(c.plain(a))]).map(pick("activity")) }, { label: "Weight goal", opts: GOAL.map(pick("goal")) }] })),
    canSkip: at > 0 && at < LAST, noSkip: !(at > 0 && at < LAST), notSummary: at < LAST, onbSummary: at === LAST && !editing, manageSummary: at === LAST && editing,
    blocked: false, ctaOp: 1, cta: at === LAST - 1 ? "See my starting point" : "Continue", next: () => turn(at + 1), skip: () => turn(at + 1), done,
    back: () => { if (pref.ret) return turn(LAST); if (at === 0 || (editing && at === LAST)) { pref = null; return history.back(); } pref.step -= 1; return null; },
    count: pref.count ?? "", draft: "", setDraft: () => {}, addDislike: () => {},
    summary: [["Diet", label(DIET, p.diet)], ["Leave out", allergies(p)], ["Cooking time", label(TIME, p.max_active_min)], ["Portions", `${p.height_cm} cm, ${p.weight_kg} kg, ${label(GOAL, p.goal).toLowerCase()}`]]
      .map(([name, val], i) => ({ label: name, val, edit: () => { pref.step = i; pref.ret = true; } })),
  };
}
export async function arriveAtPreferences() {
  if (!s.store.onboarded) return;
  pref = { p: structuredClone(s.store.profile), step: LAST, count: await s.countRecipes(s.store.profile) };
}

// --- Settings ----------------------------------------------------------------------------
const NOTES = [["checkin", "Daily check-in", "Weekdays at 9:00 am"], ["plan", "Meal ideas for the week", "Sundays at 6:00 pm"], ["period", "Period on the way", "A day or two before your predicted date"],
  ["weekly", "Weekly rhythm report", "Mondays at 8:00 am"], ["meals", "Mealtime nudges", "Off. Some people find these too much."]];
const PERMS = [["cycle", "Cycle data", "Periods you log and phase estimates"], ["sleep", "Sleep", "From your watch"], ["hr", "Heart rate and HRV", "Resting values"],
  ["temp", "Skin temperature", "From your watch"], ["glucose", "Glucose", "Shown only from a connected sensor"]];
let set = {};

export function Settings(go) {
  const { store, info } = s, p = store.profile, w = info.wearers.find((x) => x.id === store.person);
  const flip = (group, key) => async () => { store[group][key] = !store[group][key]; s.save(); if (key === "glucose") await s.refresh(); };
  const device = (key, name, tint, kind, on) => ({ ...c.toggle(store[key], `Sync ${name}`, async () => { s.save({ [key]: !store[key] }); await s.refresh(); }), name, tint, isRing: false, isWatch: kind === "watch", isSensor: kind === "sensor",
    connected: true, notConnected: false, status: store[key] ? on : "Paused · simulated", dot: store[key] ? "#4F93DA" : "#2A9A6A" });
  const radio = (name, on, pick) => ({ label: name, sel: c.yes(on), ...c.dark(on), pick });
  const day = (by) => () => s.look(store.person, store.day + by);
  return {
    prefs: [["Diet", label(DIET, p.diet)], ["Leave out", allergies(p)], ["Cooking time", label(TIME, p.max_active_min)], ["Weight goal", label(GOAL, p.goal)]].map(([name, val]) => ({ label: name, val })),
    devices: [device("watch", "Fitbit Sense", "#B6D9F5", "watch", "Synced this morning · simulated"), device("cgm", "Dexcom G6", "#A0EBD9", "sensor", "Live · simulated")],
    notes: NOTES.map(([key, name, when]) => ({ ...c.toggle(store.notes[key], name, flip("notes", key)), when })),
    perms: PERMS.map(([key, name, reason]) => ({ ...c.toggle(store.perms[key], name, flip("perms", key)), why: reason })),
    demoSw: [{ ...c.toggle(store.gap, "Glucose readings missing", async () => { s.save({ gap: !store.gap }); await s.refresh(); }), why: "Simulates a sensor gap. Health data shows what is missing." }],
    people: info.wearers.map((x) => radio(x.id, x.id === store.person, () => s.look(x.id, store.day))), peopleWhy: "Each has different simulated data. Some have no known phase yet.",
    dayValue: `${store.day} of ${w.last_day}`, dayLess: day(-1), dayMore: day(1),
    hasAI: info.llm_ready, planners: [["rule", "Rules"], ["grounded", "Local AI"]].map(([mode, name]) => radio(name, store.mode === mode, async () => { s.save({ mode }); await s.refresh(); })),
    resetDemo: async () => { await s.restart(); step = 0; pref = null; go("Onboarding"); },
    exportLabel: set.exported ? "Export ready" : "Export my data",
    exportData: () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(store, null, 2)], { type: "application/json" })); a.download = "tide-data.json"; a.click(); set.exported = true; },
    delOpen: !!set.del, askDelete: () => { set.del = true; }, closeDel: () => { set.del = false; },
    deleteAll: async () => { set = {}; await s.restart(); step = 0; pref = null; go("Onboarding"); },
  };
}

// --- How tide works ----------------------------------------------------------------------
export function How() {
  const { scores, broke_rules_alone: alone, broke_rules_checked: checked } = s.info.study;
  return { parts: [
    { title: "Phase", text: "Estimated from past period dates only." },
    { title: "Outlook", text: "A model reads your check-in and your watch, and estimates tomorrow. Glucose needs a connected sensor." },
    { title: "Meals", text: "Code picks recipes that fit you. Each reason comes from an evidence card that limits what tide may say." },
    { title: "How well it tracks day-to-day changes", text: "0.50 is a coin flip and 1.00 is perfect. Tested on 42 study participants, each scored by a model that never saw them.",
      hasRows: true, rows: scores.map((r) => ({ label: r.label, val: r.score.toFixed(2) })) },
    { title: "Why code checks every plan", text: "Plans that broke a diet, allergy or time limit, out of 100 tests each.", hasRows: true, rows: [{ label: "AI model alone", val: `${alone}%` }, { label: "With recipes filtered first", val: `${checked}%` }] },
    { title: "What we don't know", text: "The study followed healthy young adults, so it may not fit PCOS, diabetes or perimenopause. Nobody has tested whether these meals change symptoms or glucose." },
  ] };
}

export function reset(name) {
  if (name === "Onboarding") step = 0;
  if (name === "Preferences") pref = null;
  if (name === "Settings") set = {};
}
