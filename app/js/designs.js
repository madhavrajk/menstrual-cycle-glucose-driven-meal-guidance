// The walkthrough around the phone: one path through all 17 of Ava's tide v4 screens, in the four
// steps of her canvas. Screens the app has are shown working. The other six come from designs/: her
// files, unchanged, on her own sample data.
import { listen, load, patch, render } from "./template.js";

const STEPS = [
  ["Getting started", [["Onboarding", "Onboarding"], ["Preferences", "Food preferences"], ["Devices", "Connect devices"]]],
  ["Plan, understand, swap, cook and log", [["Today", "Today"], ["Meals", "Meal plan"], ["Recipe", "Recipe"],
    ["Grocery", "Grocery list"], ["Discover", "Discover recipes"], ["Diary", "Food diary"]]],
  ["Patterns: check-ins, cycle and reports", [["CheckIn", "Daily check-in"], ["Cycle", "Cycle calendar"],
    ["Insights", "Cycle insights"], ["Weekly", "Weekly rhythm"], ["Phase", "Understanding your phase"]]],
  ["Health data, settings and missing-data states", [["Health", "Live health data"], ["Settings", "Settings"],
    ["States", "Missing data and uncertainty"]]],
];
const NAMES = STEPS.flatMap(([, screens]) => screens.map(([name]) => name));
const HEIGHT = 844, WIDE = { States: 1500 };

/** What Ava's screen scripts are built on: some state, and a redraw when it changes. */
export class DCLogic {
  constructor(props) { this.props = props ?? {}; this.state = {}; }
  setState(change) {
    this.state = { ...this.state, ...(typeof change === "function" ? change(this.state) : change) };
    this.redraw?.();
    this.componentDidUpdate?.();
  }
}

function element(tag, props = {}, ...children) {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...children);
  return el;
}

/** `inApp` lists the screens the working app has; `open` shows one of them in the phone. */
export async function startWalkthrough(inApp, open) {
  const logic = {}, designs = NAMES.filter((name) => !inApp.includes(name));
  await Promise.all([load(designs, "designs"),
    ...designs.map(async (name) => { logic[name] = (await import(`../designs/${name}.js`)).default; })]);

  const guide = document.getElementById("guide"), design = document.getElementById("design");
  const items = {}, steps = [];
  let current = null, running = null, last = null;

  for (const [i, [title, screens]] of STEPS.entries()) {
    const list = element("ul");
    for (const [name, label] of screens) {
      items[name] = element("button", { type: "button", onclick: () => visit(name) }, label);
      list.append(element("li", {}, items[name]));
    }
    const step = element("section", {}, element("button", { type: "button", className: "title", onclick: () => visit(screens[0][0]) },
      element("b", {}, `${i + 1}`), title), list);
    steps.push({ step, has: (name) => screens.some(([n]) => n === name) });
    guide.append(step);
  }
  guide.append(element("p", { id: "sample" }, "Design with sample data"));
  const turn = (by, id, sign, label) => element("button", { type: "button", id, ariaLabel: label, onclick: () => move(by) }, sign);
  document.getElementById("stage").append(turn(-1, "previous", "‹", "Previous screen"), turn(1, "next", "›", "Next screen"));

  function mark(name) {
    current = name;
    for (const { step, has } of steps) step.classList.toggle("now", has(name));
    for (const [n, item] of Object.entries(items)) {
      if (n === name) item.setAttribute("aria-current", "true"); else item.removeAttribute("aria-current");
    }
    document.getElementById("previous").disabled = name === NAMES[0];
    document.getElementById("next").disabled = name === NAMES.at(-1);
    fit();
  }
  function fit() { // shrink a screen to the window, never enlarge it
    const height = (window.innerHeight - 40) / HEIGHT, width = (window.innerWidth - 470) / ((running && WIDE[current]) || 1);
    document.documentElement.style.setProperty("--size", Math.min(1, height, width));
  }
  function showApp() {
    running?.componentWillUnmount?.();
    running = null;
    design.replaceChildren();
    document.body.classList.remove("on-design");
  }
  function showDesign(name) {
    showApp();
    const screen = running = new logic[name]({});
    design.style.width = `${WIDE[name] ?? 390}px`;
    let shown = null;
    screen.redraw = () => {
      const next = render(`designs/${name}`, screen.renderVals());
      if (shown) shown = patch(shown, next); else { design.append(next); shown = next; }
    };
    screen.redraw();
    screen.componentDidMount?.();
    document.body.classList.add("on-design");
    mark(name);
  }
  function visit(name) {
    if (!inApp.includes(name)) { showDesign(name); return; }
    showApp();
    open(name);
    mark(name);
  }
  function move(by) { const to = NAMES[NAMES.indexOf(current) + by]; if (to) visit(to); }

  listen(design, (run, event) => { event.preventDefault(); run(event); });
  design.addEventListener("click", (event) => { // her links between screens
    const to = event.target.closest?.("a[href*='T4.dc.html']")?.getAttribute("href").replace("T4.dc.html", "");
    if (to) { event.preventDefault(); if (to !== current) visit(to); }
  });
  document.getElementById("phone").addEventListener("click", (event) => { // "Connect" in Settings
    if (guide.offsetWidth > 0 && event.target.closest?.("a[href='#Devices']")) showDesign("Devices");
  });
  const here = () => window.location.hash.slice(1).split("/")[0];
  window.addEventListener("hashchange", () => { // moving around inside the app moves the outline too
    const from = last, to = last = here();
    if (running) return;
    const guided = guide.offsetWidth > 0; // a narrow window shows only the app
    if (guided && from === "Preferences" && to === "Today" && current === "Preferences") showDesign("Devices"); // Ava's order
    else if (to in items) mark(to);
  });
  document.addEventListener("keydown", (event) => {
    if (event.target.localName === "input" || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "ArrowRight") move(1);
    if (event.key === "ArrowLeft") move(-1);
  });
  window.addEventListener("resize", fit);
  last = here();
  mark(last in items ? last : NAMES[0]);
}
