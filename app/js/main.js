// Moves between screens and sends clicks to them. Addresses look like #Today or #Recipe/tomorrow/dinner.
import * as body from "./body.js";
import { startWalkthrough } from "./designs.js";
import * as food from "./food.js";
import * as setup from "./setup.js";
import * as s from "./state.js";
import { listen, load, patch, render } from "./template.js";

const SCREENS = { ...pick(food, ["Today", "Meals", "Recipe", "Grocery"]), ...pick(body, ["CheckIn", "Cycle", "Diary", "Health"]),
  ...pick(setup, ["Onboarding", "Preferences", "Settings", "How"]) };
const phone = document.getElementById("phone");
let shown = null, timer = null, busy = false;

function pick(from, names) { return Object.fromEntries(names.map((n) => [n, from[n]])); }
function route() {
  const [name, ...rest] = location.hash.slice(1).split("/");
  if (!s.store.onboarded && name !== "Preferences") return ["Onboarding"];
  return name in SCREENS ? [name, ...rest] : ["Today"];
}
function go(to) { if (location.hash === `#${to}`) arrive(); else location.hash = to; }
/** Run something in three seconds, such as hiding a message. */
function later(then) { clearTimeout(timer); timer = setTimeout(() => { then(); draw(); }, 3200); }

const links = Object.fromEntries([...Object.keys(SCREENS), "Devices"].map((n) => [n, { href: `#${n}`, go: () => go(n === "Devices" ? "Settings" : n), back: () => history.back() }]));

function draw(arrived = false) {
  const [name, ...rest] = route(), values = SCREENS[name](go, later, ...rest);
  if (!values) return;
  const next = render(`screens/${name}`, { ...values, lk: links, me: s.me() }), had = phone.querySelector("[role=dialog]");
  if (arrived || !shown) { phone.replaceChildren(next); shown = next; } else shown = patch(shown, next);
  const dialog = phone.querySelector("[role=dialog]");
  if (dialog && dialog !== had) { opener = document.activeElement; dialog.querySelector(".t3-sheet button, .t3-sheet input")?.focus({ preventScroll: true }); }
  if (had && !dialog) opener?.focus?.({ preventScroll: true });
  if (arrived) { const h1 = phone.querySelector("h1"); h1?.setAttribute("tabindex", "-1"); h1?.focus({ preventScroll: true }); }
}
let opener = null;

async function arrive() {
  const [name] = route();
  if (name === "Onboarding") history.replaceState(null, "", "#Onboarding");
  clearTimeout(timer);
  for (const part of [food, body, setup]) part.reset(name);
  if (name === "Preferences") await setup.arriveAtPreferences();
  draw(true);
}

listen(phone, async (run, event) => {
  if (event.type !== "input") event.preventDefault();
  if (busy) return;
  busy = true;
  const here = location.hash;
  try {
    await run(event.type === "click" ? draw : event);
    if (location.hash === here) draw();
  } catch (error) { failed(error); } finally { busy = false; }
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") phone.querySelector("[role=dialog] > button")?.click(); });
window.addEventListener("hashchange", () => arrive().catch(failed));

function failed(error) {
  console.error(error);
  phone.textContent = "tide can't reach its models. Check that the terminal running “make app” is still open, then reload.";
  phone.style.padding = "300px 40px";
}

/** From the walkthrough: show one of the app's screens. */
function open(name) {
  s.save({ onboarded: !["Onboarding", "Preferences"].includes(name) }); // so step 1 always shows the survey
  const meals = s.meals("tomorrow"), meal = meals.find((m) => m.slot === "dinner") ?? meals[0]; // strict answers can leave no dinner
  go(name === "Recipe" && meal ? `Recipe/tomorrow/${meal.slot}` : name);
}

history.replaceState(null, "", "#Onboarding"); // every visit starts at the first page
Promise.all([s.start(), load(Object.keys(SCREENS))]).then(arrive).then(() => {
  startWalkthrough(Object.keys(SCREENS), open).catch(console.error); // the app works without it
}).catch(failed);
