// Values for Check-in, Cycle, Diary and Health data.
import * as s from "./state.js";
import * as c from "./common.js";
import { addToDiary } from "./food.js";

// --- Check-in ----------------------------------------------------------------------------
// Ava's questions and icons. The number after each answer is the 0-5 score the model reads.
const QUESTIONS = [
  ["fatigue", "Energy", "How's your energy?", "Go with your first feeling.", "energy",
    [["Running on empty", 5], ["Low", 3], ["Okay", 2], ["Good", 1], ["Full of energy", 0]]],
  ["cramps", "Cramps", "Any cramps?", "Right now, roughly.", "energy",
    [["Very strong", 5], ["Strong", 4], ["Moderate", 3], ["Mild", 1], ["None", 0]]],
  ["bloating", "Digestion", "How's your stomach?", "Skip if you like.", "belly", [["Calm", 0], ["A little", 2], ["Bloated", 4]]],
  ["cravings", "Cravings", "Craving anything?", "Cravings are normal.", "hunger",
    [["Not really", 0], ["A little", 2], ["Quite a bit", 3], ["A lot", 5]]],
];
let check = {};
/** The answer closest to a 0-5 score, e.g. one from the simulated diary. */
const closest = (options, score) => options.reduce((a, b) => (Math.abs(b[1] - score) < Math.abs(a[1] - score) ? b : a));
const word = (key, score) => {
  const [, label, , , , options] = QUESTIONS.find(([k]) => k === key);
  return `${label} ${closest(options, score)[0].toLowerCase()}`;
};

export function CheckIn() {
  if (!check.answers) check = { step: 0, answers: { ...s.view.scores }, before: s.view.triggers.map((t) => t.target) };
  const last = check.step === QUESTIONS.length - 1, [key, eyebrow, question, hint, icons, options] = QUESTIONS[check.step];
  const score = check.answers[key], now = score === null ? null : closest(options, score);
  const said = QUESTIONS.filter(([k]) => check.answers[k] !== null).map(([k]) => word(k, check.answers[k]).toLowerCase());
  const names = s.view.triggers.map((t) => t.label.toLowerCase()), added = s.view.triggers.filter((t) => !check.before.includes(t.target)).map((t) => t.label.toLowerCase());
  return {
    asking: !check.done, done: !!check.done, step: check.step, stepNum: check.step + 1, stepTxt: check.done ? "" : `${check.step + 1}/${QUESTIONS.length}`,
    bars: QUESTIONS.map((_, i) => ({ bg: check.done || i < check.step ? "#192B40" : i === check.step ? "#86BDF4" : "#C9DDEA" })),
    eyebrow, question, hint, isScale: true, isChips: false,
    opts: options.map((o, i) => { const on = o === now;
      return { short: o[0], icon: `images/${icons}-${i}.svg`, pressed: c.yes(on), bg: on ? "#FAFCFD" : "rgba(250,252,253,.45)", border: on ? "#86BDF4" : "transparent", dot: on ? "#192B40" : "#A9C3D6", dotFill: on ? "#86BDF4" : "transparent",
        pick: () => { check.answers[key] = on ? null : o[1]; } }; }),
    canBack: check.step > 0, back: () => { check.step -= 1; },
    nextLabel: last ? "Done" : now ? "Next" : "Skip", nextBg: now || last ? "#86BDF4" : "#FAFCFD",
    next: async () => { if (!last) { check.step += 1; return; } await s.checkIn(check.answers); check.done = true; },
    recapLine: said.length ? `Today: ${said.join(", ")}.` : "You skipped today, and that's fine.",
    effect: added.length ? `Tomorrow's meals can now respond to ${c.listed(added)}.` : names.length ? `Tomorrow's meals still look at ${c.listed(names)}.` : "Nothing stands out, so tomorrow stays a balanced day.",
  };
}

// --- Cycle -------------------------------------------------------------------------------
const STATUS = { logged: ["Logged", "#B9507A"], estimated: ["Estimated", "#3F5F7D"], predicted: ["Predicted", "#2F5A85"] };
const FLOW = ["Spotting", "Light", "Medium", "Heavy"];
let cycle = {};

export function Cycle(go) {
  cycle.month ??= 0; cycle.sel ??= s.store.day; cycle.pick ??= 0;
  const { cycle: now, history } = s.view, known = c.known(), vary = c.unclear(), wa = c.angle(), today = s.store.day;
  const base = new Date(), first = new Date(base.getFullYear(), base.getMonth() + cycle.month, 1, 12);
  const size = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(), offset = Math.round((first - s.dateOf(today)) / 864e5);
  const cells = Array.from({ length: first.getDay() }, () => ({ blank: true, real: false }));
  for (let n = 1; n <= size; n++) {
    const day = today + offset + n - 1, d = c.phaseOn(day), p = c.PH[d.phase], sel = day === cycle.sel, predicted = d.status === "predicted";
    const fill = d.status === "logged" ? c.PH.Menstrual : p;
    cells.push({ blank: false, real: true, num: n, pressed: c.yes(sel), pick: () => { cycle.sel = day; }, weight: day === today ? 800 : 600,
      bg: !fill || predicted ? "transparent" : fill.fill, bstyle: predicted ? "dashed" : "solid",
      border: d.status === "logged" ? c.PH.Menstrual.mark : predicted && p ? (d.phase === "Menstrual" ? p.mark : p.fill) : "transparent",
      mark: "#192B40", dotOp: d.past && Object.values(d.past.scores).some((v) => v !== null) ? 1 : 0,
      ring: sel ? "0 0 0 2px #E1EFF5, 0 0 0 4px #192B40" : day === today ? "inset 0 0 0 2px #192B40" : "none",
      label: `${c.date(s.dateOf(day))}${p ? `, cycle day ${d.n}, ${p.name}, ${d.status}` : ""}${day === today ? ", today" : ""}` });
  }
  const d = c.phaseOn(cycle.sel), logged = d.status === "logged", p = logged ? c.PH.Menstrual : c.PH[d.phase], [status, statusColor] = (p && STATUS[d.status]) || ["", "#3F5F7D"];
  const felt = d.past ? s.info.symptoms.filter((k) => d.past.scores[k] >= s.info.logged_at).map((k) => s.info.labels[k].toLowerCase()) : [];
  const text = d.status === "predicted" ? (d.phase === "Menstrual" ? `Your period may start around here, based on a usual cycle of ${now.length} days.` : `Predicted ${p.name.toLowerCase()} phase. Predictions get sharper the more you log.`)
    : logged ? "You logged your period on this day." : p ? `${p.name} phase, estimated from your logged periods.` : "No phase estimate for this day.";
  const health = d.past ? [["Sleep", d.past.sleep_h && c.hm(d.past.sleep_h)], ["Resting heart rate", d.past.resting_hr && `${d.past.resting_hr} bpm`]].filter(([, v]) => v) : [];
  return {
    subtitle: vary ? vary.dates : known ? `Next period likely around ${c.nextPeriod()}` : now.length ? `Past your usual ${now.length} days` : "Log a period to start predictions",
    phaseName: known ? c.PH[now.phase].name : "Still learning", phaseTint: known ? c.PH[now.phase].fill : "#EAF3F8", dayText: now.day ? `day ${now.day}` : "day ?",
    dayOf: known ? `of about ${now.length}` : vary ? `of ${vary.lengths}` : "of your cycle", ringBg: c.ring(false), ringOp: known ? 1 : 0.45, ringMark: known ? 1 : 0,
    mx: (130 + 117 * Math.cos(wa) - 13).toFixed(1), my: (130 + 117 * Math.sin(wa) - 13).toFixed(1),
    wheelLabel: known ? `Cycle wheel, day ${now.day} of about ${now.length}, ${c.PH[now.phase].name} phase` : "Cycle phase not known yet",
    legend: Object.entries(c.PH).map(([k, v]) => ({ name: v.name, fill: v.fill, weight: known && k === now.phase ? 800 : 500, open: () => {} })),
    month: c.date(first, { month: "long", year: "numeric" }), cells,
    prev: () => { cycle.month -= 1; }, next: () => { cycle.month += 1; }, prevOff: cycle.month <= -1, nextOff: cycle.month >= 1, prevOp: cycle.month <= -1 ? 0.35 : 1, nextOp: cycle.month >= 1 ? 0.35 : 1,
    sel: cycle.sel, selTitle: `${c.date(s.dateOf(cycle.sel))}${cycle.sel === today ? ", today" : ""}`, selStatus: status, statusColor,
    selFill: (p ?? c.NO_PHASE).fill, selMark: (p ?? c.NO_PHASE).mark, selPhase: p ? `${p.name}${d.n ? `, day ${d.n}` : ""}` : "Phase not known",
    selText: felt.length ? `${text} You also logged ${c.listed(felt)}.` : text, hasMeals: false, selMeals: [],
    hasHealth: health.length > 0, selHealth: health.map(([label, val]) => ({ label, val })), hasDiary: cycle.sel <= today && cycle.sel > today - 7,
    certainty: s.store.period ? "Thanks. Predictions moved to match." : vary ? vary.why : now.length ? `Based on your completed cycles, about ${now.length} days.` : "We're still learning your rhythm.",
    logCta: s.store.period ? "Edit period log" : "Log period", logOpen: !!cycle.log, openLog: () => { cycle.log = true; }, closeLog: () => { cycle.log = false; },
    startOpts: [0, 1, 2].filter((n) => history.some((h) => h.day === today - n)).map((n) => c.sheetChip(["Today", "Yesterday"][n] ?? c.date(s.dateOf(today - n), { weekday: "short", month: "short", day: "numeric" }), cycle.pick === n, () => { cycle.pick = n; })),
    flowOpts: FLOW.map((l) => c.sheetChip(l, cycle.flow === l, () => { cycle.flow = cycle.flow === l ? null : l; })),
    saveLog: async () => { s.save({ period: today - cycle.pick }); await s.refresh(); cycle = { sel: today - cycle.pick }; },
  };
}

// --- Diary -------------------------------------------------------------------------------
const TIMES = { breakfast: "8:00", lunch: "12:30", snack: "3:00", dinner: "7:00" };
const FELT = { e: { good: "energy good", okay: "energy okay", low: "energy low" }, h: { low: "not hungry after", some: "a little hungry after", very: "still hungry after" },
  s: { very: "really satisfying", some: "fairly satisfying" }, x: { heavy: "a bit heavy" } };
const AFTER = { energy: ["e", [["low", "Low"], ["okay", "Okay"], ["good", "Good"]]], hunger: ["h", [["low", "Not hungry"], ["some", "A little"], ["very", "Still hungry"]]], sat: ["s", [["some", "Fairly"], ["very", "Really"]]] };
let diary = {};

export function Diary(go) {
  const today = s.store.day, days = s.view.history.slice(-7).reverse();
  const h = days.find((d) => d.day === diary.day) ?? days[0], isToday = h.day === today, entries = [];
  const note = (ord, time, kind, summary, open) => entries.push({ ord, time, kind, summary, open, dot: "#4F93DA", isCheck: true });
  const phase = c.phaseOn(h.day), said = QUESTIONS.filter(([k]) => h.scores[k] !== null).map(([k]) => word(k, h.scores[k]));
  if (h.sleep_h !== null) note(0, "", "Sleep", c.hm(h.sleep_h), () => go("Health"));
  if (h.resting_hr !== null) note(0.1, "", "Resting heart rate", `${h.resting_hr} bpm`, () => go("Health"));
  if (diary.g && h.glucose !== null) note(0.2, "", "Glucose", `Median ${h.glucose} mg/dL`, () => go("Health"));
  if (said.length) note(5, isToday ? "Now" : "", "Check-in", said.join(" · "), () => (isToday ? go("CheckIn") : null));
  const logged = s.store.diary[h.day] ?? [];
  logged.forEach((e, i) => {
    const feel = Object.entries(e.feel).map(([k, v]) => FELT[k]?.[v]).filter(Boolean).join(" · ");
    entries.push({ ord: 1 + c.SLOTS.indexOf(e.slot) + i / 100, time: e.time, dot: "#2F5A85", isMeal: true, img: e.id ? c.picture(e.id) : "images/apple.png", name: e.name, slot: c.cap(e.slot), source: e.source,
      hasFeel: !!feel, feel: c.cap(feel), showG: !!diary.g && s.hasGlucose(), g: "Waiting for readings. Usually ready about 2 hours after you eat.", edit: () => { diary.edit = i; } });
  });
  const planned = isToday ? s.meals("today").filter((m) => !logged.some((e) => e.id === m.recipe_id)) : [];
  const logIt = (m) => () => { addToDiary({ id: m.recipe_id, name: m.recipe.name, slot: m.slot, time: "Now", source: "From your plan" }); diary.add = false; };
  planned.forEach((m) => entries.push({ ord: 1.5 + c.SLOTS.indexOf(m.slot), time: TIMES[m.slot], dot: "#A9C3D6", isPlan: true, img: c.picture(m.recipe_id), name: m.recipe.name, slot: m.slot, logIt: logIt(m) }));
  const ed = logged[diary.edit], draft = (diary.draft ?? "").trim();
  const opts = (name) => { const [k, list] = AFTER[name]; return list.map(([v, l]) => c.sheetChip(l, ed?.feel[k] === v, () => { ed.feel[k] = ed.feel[k] === v ? null : v; s.save(); })); };
  return {
    dayTitle: `${isToday ? "Today, " : ""}${c.date(s.dateOf(h.day), { weekday: "short", month: "short", day: "numeric" })}${phase.phase ? ` · ${c.PH[phase.phase].name.toLowerCase()}, day ${phase.n}` : ""}`,
    gOnA: c.yes(diary.g), gBg: diary.g ? "#192B40" : "#FAFCFD", gFg: diary.g ? "#FAFCFD" : "#192B40", toggleG: () => { diary.g = !diary.g; },
    days: days.map((d) => ({ wd: d.day === today ? "Today" : c.date(s.dateOf(d.day), { weekday: "short" }), num: s.dateOf(d.day).getDate(), sel: c.yes(d === h), ...c.dark(d === h, "#FAFCFD"),
      dot: (c.PH[c.phaseOn(d.day).phase] ?? c.NO_PHASE).mark, pick: () => { diary.day = d.day; } })),
    entries: entries.sort((a, b) => a.ord - b.ord), isEmpty: !entries.length,
    addOpen: !!diary.add, openAdd: () => { diary.day = today; diary.add = true; }, closeAdd: () => { diary.add = false; },
    draft: diary.draft ?? "", setDraft: (e) => { diary.draft = e.target.value; }, addOp: draft ? 1 : 0.45,
    slotOpts: c.SLOTS.map((l) => c.sheetChip(c.cap(l), (diary.slot ?? "snack") === l, () => { diary.slot = l; })),
    addOther: () => { if (!draft) return; addToDiary({ id: null, name: draft, slot: diary.slot ?? "snack", time: "Now", source: "Added by you" }); diary.add = false; diary.draft = ""; },
    hasPlanned: planned.length > 0, planned: planned.map((m) => ({ img: c.picture(m.recipe_id), name: m.recipe.name, logIt: logIt(m) })),
    editOpen: !!ed, ed: ed ? { name: ed.name, img: ed.id ? c.picture(ed.id) : "images/apple.png", energy: opts("energy"), hunger: opts("hunger"), sat: opts("sat") } : {},
    closeEdit: () => { diary.edit = null; }, removeEntry: () => { logged.splice(diary.edit, 1); diary.edit = null; s.save(); },
  };
}

// --- Health data -------------------------------------------------------------------------
const X0 = 36, W = 266, LO = 60, HI = 170;
const y = (v) => 22 + (1 - (v - LO) / (HI - LO)) * 138;
const clock = (h) => { const m = Math.round(h * 60) % 1440; return `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, "0")} ${m >= 720 ? "pm" : "am"}`; };
const spark = (values) => { const v = values.filter((x) => x !== null), lo = Math.min(...v), hi = Math.max(...v);
  return v.map((x, i) => `${i ? "L" : "M"}${i * 14} ${(30 - (x - lo) / ((hi - lo) || 1) * 26).toFixed(1)}`).join(" "); };
const SIGNALS = {
  Sleep: ["Sleep last night", "sleep_h", "Short sleep one night is common. tide compares each night with your own past four weeks."],
  "Resting heart rate": ["Resting heart rate", "resting_hr", "A few beats higher after ovulation is common and expected."],
  "Heart rate variability": ["Heart rate variability", "hrv", "HRV naturally moves around day to day. tide looks at your usual range rather than single nights."],
  "Skin temperature": ["Skin temperature", "skin_temp", "Small rises after ovulation are common. tide doesn't use this to confirm your phase."],
};
let health = {};

function glucose() {
  const { hour, mg_dl: mg } = s.view.glucose ?? { hour: [], mg_dl: [] };
  if (!hour.length) return { hasGlucose: false, line: "", hits: [], ranges: [] };
  const range = health.range ?? 3, end = hour.at(-1), start = end - Math.min(range, end - hour[0] || range), x = (h) => X0 + (h - start) / (end - start) * W;
  const pts = hour.map((h, i) => [h, mg[i]]).filter(([h]) => h >= start), [lastH, now] = pts.at(-1), before = pts.findLast(([h]) => h <= lastH - 0.25)?.[1] ?? now;
  const at = (k) => { const want = start + (k + 0.5) / 8 * (end - start); return pts.reduce((a, b) => (Math.abs(b[0] - want) < Math.abs(a[0] - want) ? b : a)); };
  const sel = health.sel === null || health.sel === undefined ? null : at(health.sel), change = now - before;
  return {
    hasGlucose: true, nowV: now, trend: change > 6 ? "Rising" : change < -6 ? "Falling" : "Steady",
    plain: now > 140 ? "Above 140 mg/dL right now, which is common after a meal. It usually settles within a couple of hours." : now < 70 ? "Below 70 mg/dL right now. Talk to a clinician if this happens often." : "Between 70 and 140 mg/dL. Small rises after meals are a normal part of digestion.",
    ranges: [3, 12, 24].map((r) => ({ label: `${r} hours`, sel: c.yes(r === range), ...c.dark(r === range, "transparent"), pick: () => { health.range = r; health.sel = null; } })),
    line: `M${pts.map(([h, v]) => `${x(h).toFixed(1)} ${y(v).toFixed(1)}`).join(" L")}`, lastX: x(lastH).toFixed(1), lastY: y(now).toFixed(1),
    bandTop: y(140).toFixed(1), bandH: (y(70) - y(140)).toFixed(1), t140: (y(140) + 5).toFixed(1), t70: (y(70) + 5).toFixed(1), mealLines: "M0 0", mealDots: "M0 0",
    selOp: sel ? 1 : 0, selX: sel ? x(sel[0]).toFixed(1) : 0, selY: sel ? y(sel[1]).toFixed(1) : 0, tStart: clock(start), tMid: clock((start + end) / 2),
    hits: Array.from({ length: 8 }, (_, k) => ({ label: `${clock(at(k)[0])}, ${at(k)[1]} mg/dL`, pick: () => { health.sel = health.sel === k ? null : k; } })),
    readout: sel ? `${clock(sel[0])}: ${sel[1]} mg/dL.` : "Tap the chart to see a reading.",
    chartAria: `Glucose over the last ${range} hours, now ${now} mg/dL`,
  };
}

export function Health() {
  const week = s.view.history.slice(-7), off = !s.store.watch, sensor = s.store.cgm && s.store.perms.glucose;
  const change = (x) => (x.change === null ? "No usual range yet" : Math.abs(x.change) < 0.05 ? "About your usual" : `${Math.abs(x.change).toFixed(1)} ${x.unit} ${x.change > 0 ? "above" : "below"} your usual`);
  return {
    syncLine: `${off ? "No wearable connected" : `Fitbit synced ${health.synced ?? "this morning"}`}${!sensor ? "" : s.store.gap ? " · Dexcom readings delayed" : " · Dexcom live"}`,
    syncing: !!health.syncing, spin: health.syncing ? "t3Spin .6s linear infinite" : "none", syncLabel: health.syncing ? "Syncing" : "Sync now",
    sync: async (redraw) => { health.syncing = true; redraw(); await Promise.all([s.refresh(), new Promise((r) => { setTimeout(r, 900); })]); health.syncing = false; health.synced = "just now"; },
    disconnected: off, discTitle: "No wearable connected", discText: "Your meal guidance still works from your logs and check-ins.",
    ...glucose(), noGlucose: !s.view.glucose, skel: [20, 34, 28, 40, 30, 46, 38, 52, 44, 36, 48, 30], glTitle: sensor ? "Not enough readings" : "No glucose sensor connected",
    glText: sensor ? "Today has too few readings to show a trace. Meal guidance doesn't depend on it." : "Glucose is optional. tide shows it only from a connected sensor and never guesses it from your watch.",
    signals: s.view.signals.map((x) => { const [label, key, more] = SIGNALS[x.label], on = health.open === key;
      return { label, val: key === "sleep_h" ? c.hm(x.value) : `${x.value.toFixed(x.decimals)} ${x.unit}`, note: change(x), spark: spark(week.map((d) => d[key])), more, isOpen: on, expanded: c.yes(on), op: 1, toggle: () => { health.open = on ? null : key; } }; }),
  };
}

export function reset(name) {
  if (name === "CheckIn") check = {};
  if (name === "Cycle") cycle = {};
  if (name === "Diary") diary = {};
  if (name === "Health") health = {};
}
