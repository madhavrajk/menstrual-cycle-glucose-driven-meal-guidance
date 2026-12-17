// Fills Ava's screen files (app/screens/ and app/designs/) with data and puts them on the page.
//
// Her files use {{ name }} for values, <sc-for list as> to repeat, and <sc-if value> to show or
// hide. render() builds a screen from a file and a set of values. patch() then updates the page
// in place, so typing, scrolling and animations aren't interrupted.
const screens = {};
const EVENTS = { onclick: "click", onchange: "input", onsubmit: "submit" };
const ONLY = /^\{\{\s*([\w.$]+)\s*\}\}$/;

export async function load(names, folder = "screens") {
  await Promise.all(names.map(async (name) => {
    const html = await (await fetch(`${folder}/${name}.html`)).text();
    screens[`${folder}/${name}`] = new DOMParser().parseFromString(html, "text/html").body.firstElementChild;
  }));
}

/** Send clicks, typing and submits inside `root` to whatever the screen file says they do. */
export function listen(root, handle) {
  for (const type of ["click", "submit", "input"]) {
    root.addEventListener(type, (event) => {
      let el = event.target;
      while (el && el !== root && typeof el.on?.[type] !== "function") el = el.parentNode;
      if (el && el !== root && root.contains(el) && !el.disabled) handle(el.on[type], event);
    });
  }
}

const find = (path, values) => path.split(".").reduce((v, key) => v?.[key], values);
const fill = (text, values) => text.replace(/\{\{\s*([\w.$]+)\s*\}\}/g, (_, path) => find(path, values) ?? "");

export const render = (name, values) => build(screens[name], values)[0];

function build(node, values) {
  if (node.nodeType === Node.TEXT_NODE) return [document.createTextNode(fill(node.data, values))];
  if (node.nodeType !== Node.ELEMENT_NODE) return [];
  const inside = (v) => [...node.childNodes].flatMap((child) => build(child, v));
  const given = (attr) => find(node.getAttribute(attr).match(ONLY)[1], values);
  if (node.localName === "sc-if") return given("value") ? inside(values) : [];
  if (node.localName === "sc-for") {
    return given("list").flatMap((item) => inside({ ...values, [node.getAttribute("as")]: item }));
  }
  const el = document.createElementNS(node.namespaceURI, node.localName);
  el.on = {};
  for (const { name, value } of node.attributes) {
    const only = value.match(ONLY);
    const v = only ? find(only[1], values) : fill(value, values);
    if (name in EVENTS) el.on[EVENTS[name]] = v;
    else if (name === "key") el.key = String(v);
    else if (name === "disabled") { if (v) el.setAttribute(name, ""); }
    else if (name.includes(":")) el.setAttributeNS("http://www.w3.org/1999/xlink", name, v);
    else el.setAttribute(name, v ?? "");
  }
  el.append(...inside(values));
  return [el];
}

/** Make `live` match `next`, changing as little as possible. Returns the node now on the page. */
export function patch(live, next) {
  if (live.nodeType !== next.nodeType || live.nodeName !== next.nodeName || live.key !== next.key) {
    live.replaceWith(next);
    return next;
  }
  if (live.nodeType === Node.TEXT_NODE) {
    if (live.data !== next.data) live.data = next.data;
    return live;
  }
  live.on = next.on;
  for (const { name } of [...live.attributes]) if (!next.hasAttribute(name)) live.removeAttribute(name);
  for (const { name, value } of next.attributes) {
    if (live.getAttribute(name) !== value) live.setAttribute(name, value);
  }
  if (live.localName === "input" && live.value !== next.getAttribute("value")) live.value = next.getAttribute("value");
  const now = [...live.childNodes], then = [...next.childNodes];
  then.forEach((child, i) => { if (now[i]) patch(now[i], child); else live.append(child); });
  now.slice(then.length).forEach((child) => child.remove());
  return live;
}
