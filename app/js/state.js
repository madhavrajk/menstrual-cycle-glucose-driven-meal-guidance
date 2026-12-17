// What the app remembers while the page is open. Opening or reloading the page starts over.
export let info = null;   // fixed facts from the server: people, labels, study results
export let view = null;   // today: cycle, risks, readings, history
export let plans = {};    // checked meals for "today" (planned last night) and "tomorrow"
export let store = null;

const find = (person) => info.wearers.find((w) => w.id === person);
/** The person on screen: Maya, Nina, Alex or Sophie, from personas.json. */
export const me = () => find(store.person);
const fresh = (w = find(info.default_person)) => ({
  onboarded: false, person: w.id, day: w.last_day, cgm: w.cgm, watch: w.watch,
  gap: false, period: null, mode: "rule", profile: { ...w.profile }, checkIns: {},
  swaps: {}, saved: {}, cart: { recipes: {}, checked: {}, removed: {}, extra: [] }, diary: {},
  notes: { checkin: true, plan: true, period: true, weekly: true, meals: false },
  perms: { cycle: true, sleep: true, hr: true, temp: true, glucose: true },
});

async function ask(path, body = {}) {
  const reply = await fetch(path, { method: "POST", body: JSON.stringify(body) });
  const data = await reply.json();
  if (!reply.ok) throw new Error(data.error || "Something went wrong");
  return data;
}

export async function start() {
  info = await ask("/api/options");
  store = fresh();
  await refresh();
}

export function save(change = {}) { Object.assign(store, change); }

export async function restart() {
  store = fresh();
  save();
  await refresh();
}

const dayKey = () => `${store.person}-${store.day}`;
export const checkedIn = () => dayKey() in store.checkIns;
export const hasGlucose = () => store.cgm && !store.gap && store.perms.glucose;

/** Ask the models again. Call after anything they depend on changes. */
export async function refresh() {
  const now = { person: store.person, day: store.day, cgm: hasGlucose(), watch: store.watch,
    period: store.period, scores: store.checkIns[dayKey()] ?? null };
  const planned = { profile: store.profile, mode: store.mode };
  const first = me().first_day;
  const [today, tomorrow, tonight] = await Promise.all([
    ask("/api/today", now), ask("/api/plan", { ...now, ...planned }),
    store.day > first ? ask("/api/plan", { ...now, ...planned, day: store.day - 1, scores: null, period: null }) : null,
  ]);
  view = today;
  plans = { tomorrow, today: tonight };
  save();
}

/** Show a different person, starting from their own devices and food preferences. */
export async function become(person) {
  if (person === store.person) return;
  save({ ...fresh(find(person)), onboarded: true, mode: store.mode, checkIns: store.checkIns });
  await refresh();
}

/** Show another day of this person's data. Meals aren't carried over. */
export async function look(day) {
  const w = me();
  save({ day: Math.min(w.last_day, Math.max(w.first_day, day)), swaps: {}, diary: {}, period: null });
  await refresh();
}

export async function checkIn(scores) {
  store.checkIns[dayKey()] = { ...view.scores, ...scores };
  await refresh();
}

export const countRecipes = (profile) => ask("/api/recipe-count", { profile }).then((r) => r.count);

/** A day's meals with any swaps applied. `when` is "today" or "tomorrow". */
export function meals(when) {
  const plan = plans[when];
  if (!plan) return [];
  return plan.meals.map((m) => {
    const swap = plan.swaps[m.slot]?.find((o) => o.recipe_id === store.swaps[`${when}-${m.slot}`]);
    const meal = swap ? { slot: m.slot, ...swap } : m;
    return { ...meal, when, recipe: plan.recipes[meal.recipe_id] };
  });
}

/** The calendar date of a study day: the simulated "today" is shown as the real today. */
export function dateOf(day) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + day - store.day);
  return d;
}
