import { DCLogic } from "../js/designs.js";

export default class extends DCLogic {
  lib() {
    if (this._lib) return this._lib;
    var R = {"oats": {"name": "Overnight oats with chia and berries", "short": "Overnight oats", "slot": "Breakfast", "mins": 5, "tags": ["Vegetarian", "Make ahead"], "focus": "fiber", "why": "Oats and chia bring slow-release fiber, so energy stays steadier through the morning.", "ing": [["Rolled oats", 1, "cup", "Grains"], ["Chia seeds", 2, "tbsp", "Pantry"], ["Milk or oat milk", 1.5, "cup", "Dairy and eggs"], ["Blueberries", 1, "cup", "Produce"], ["Raspberries", 0.5, "cup", "Produce"], ["Maple syrup", 1, "tsp", "Pantry"]], "steps": ["Stir the oats, chia and milk together in two jars.", "Top with berries and a little maple syrup.", "Chill overnight, or at least 4 hours."], "img": "images/oats.png"}, "quinoa": {"name": "Chickpea quinoa bowl", "short": "Quinoa bowl", "slot": "Lunch", "mins": 20, "tags": ["Vegan", "High fiber"], "focus": "pair", "why": "Quinoa and chickpeas pair carbs with protein and fiber, a combination that tends to keep you full through the afternoon.", "ing": [["Quinoa", 0.75, "cup", "Grains"], ["Chickpeas", 1, "can", "Proteins"], ["Cucumber", 1, "", "Produce"], ["Cherry tomatoes", 1, "cup", "Produce"], ["Spinach", 2, "cup", "Produce"], ["Lemon", 1, "", "Produce"], ["Olive oil", 2, "tbsp", "Pantry"]], "steps": ["Simmer the quinoa in 1.5 cups water for 15 minutes.", "Rinse the chickpeas and chop the cucumber and tomatoes.", "Toss everything with spinach, lemon and olive oil."], "img": "images/quinoa.png"}, "apple": {"name": "Apple with almond butter", "short": "Apple and almond butter", "slot": "Snack", "mins": 2, "tags": ["Vegan", "No cooking"], "focus": "pair", "why": "A carb with a little fat and protein is a simple snack for the mid-afternoon slump you have noticed lately.", "ing": [["Apples", 2, "", "Produce"], ["Almond butter", 2, "tbsp", "Pantry"]], "steps": ["Slice the apples.", "Serve with almond butter for dipping."], "img": "images/apple.png"}, "chili": {"name": "Black bean and sweet potato chili", "short": "Sweet potato chili", "slot": "Dinner", "mins": 35, "tags": ["Vegetarian", "Freezes well"], "focus": "warm", "why": "A warm, fiber-rich dinner. Many people want heartier, comforting food in the days before their period.", "ing": [["Black beans", 1, "can", "Proteins"], ["Sweet potato", 1, "", "Produce"], ["Yellow onion", 0.5, "", "Produce"], ["Garlic", 2, "clove", "Produce"], ["Diced tomatoes", 0.5, "can", "Pantry"], ["Corn", 0.5, "cup", "Produce"], ["Chili powder", 1, "tsp", "Pantry"], ["Lime", 0.5, "", "Produce"], ["Greek yogurt", 2, "tbsp", "Dairy and eggs"], ["Cilantro", 0.25, "bunch", "Produce"]], "steps": ["Warm a little oil in a pot. Cook the onion and garlic for 4 minutes.", "Add the sweet potato and chili powder and stir for a minute.", "Add the tomatoes, beans, corn and a cup of water.", "Simmer with the lid on for 20 minutes, until the sweet potato is soft.", "Top with yogurt, cilantro and a squeeze of lime."], "img": "images/chili.png"}, "parfait": {"name": "Greek yogurt parfait with walnuts", "short": "Yogurt parfait", "slot": "Breakfast", "mins": 5, "tags": ["Vegetarian", "High protein"], "focus": "protein", "why": "Protein at breakfast can help you feel full longer.", "ing": [["Greek yogurt", 1.5, "cup", "Dairy and eggs"], ["Walnuts", 0.25, "cup", "Pantry"], ["Blueberries", 0.5, "cup", "Produce"], ["Honey", 1, "tbsp", "Pantry"]], "steps": ["Layer yogurt and blueberries in two glasses.", "Top with walnuts and honey."], "img": "images/parfait.png"}, "lentil": {"name": "Lemony red lentil soup", "short": "Lentil soup", "slot": "Lunch", "mins": 30, "tags": ["Vegan", "Iron-rich"], "focus": "iron", "why": "Lentils are a good plant source of iron, and lemon adds vitamin C, which helps your body absorb it. Useful as your period approaches.", "ing": [["Red lentils", 0.75, "cup", "Proteins"], ["Carrot", 1, "", "Produce"], ["Yellow onion", 0.5, "", "Produce"], ["Garlic", 2, "clove", "Produce"], ["Lemon", 0.5, "", "Produce"], ["Spinach", 1, "cup", "Produce"], ["Vegetable broth", 3, "cup", "Pantry"]], "steps": ["Soften the onion, carrot and garlic.", "Add lentils and broth and simmer 20 minutes.", "Stir in spinach and lemon."], "img": "images/lentil.png"}, "seeds": {"name": "Pumpkin seeds and dark chocolate", "short": "Seeds and chocolate", "slot": "Snack", "mins": 1, "tags": ["Vegan", "No cooking"], "focus": "magnesium", "why": "Pumpkin seeds and dark chocolate both contain magnesium. Some people find it helps with cramps, though the evidence is still limited.", "ing": [["Pumpkin seeds", 0.25, "cup", "Pantry"], ["Dark chocolate", 1, "oz", "Pantry"]], "steps": ["Portion into two small bowls."], "img": "images/seeds.png"}, "salmon": {"name": "Salmon, brown rice and broccoli", "short": "Salmon and rice", "slot": "Dinner", "mins": 25, "tags": ["Pescatarian", "High protein"], "focus": "protein", "why": "A balanced plate with protein, whole grains and greens.", "ing": [["Salmon fillets", 2, "", "Proteins"], ["Brown rice", 0.75, "cup", "Grains"], ["Broccoli", 1, "head", "Produce"], ["Lemon", 0.5, "", "Produce"], ["Olive oil", 1, "tbsp", "Pantry"]], "steps": ["Cook the rice.", "Roast salmon and broccoli at 425°F for 12 minutes.", "Finish with lemon."], "img": "images/salmon.png"}, "tacos": {"name": "Spinach and egg breakfast tacos", "short": "Breakfast tacos", "slot": "Breakfast", "mins": 15, "tags": ["Vegetarian"], "focus": "iron", "why": "Eggs and spinach give you protein and some iron to start the day.", "ing": [["Eggs", 4, "", "Dairy and eggs"], ["Corn tortillas", 4, "", "Grains"], ["Spinach", 1, "cup", "Produce"], ["Salsa", 0.25, "cup", "Pantry"]], "steps": ["Scramble the eggs with spinach.", "Warm the tortillas.", "Fill and top with salsa."], "img": "images/tacos.png"}, "wrap": {"name": "Turkey avocado whole grain wrap", "short": "Turkey wrap", "slot": "Lunch", "mins": 10, "tags": ["High protein"], "focus": "protein", "why": "Quick, filling and easy to pack.", "ing": [["Whole grain wraps", 2, "", "Grains"], ["Sliced turkey", 6, "oz", "Proteins"], ["Avocado", 1, "", "Produce"], ["Spinach", 1, "cup", "Produce"]], "steps": ["Layer turkey, avocado and spinach.", "Roll tightly and slice."], "img": "images/wrap.png"}, "orange": {"name": "Orange slices and pistachios", "short": "Orange and pistachios", "slot": "Snack", "mins": 2, "tags": ["Vegan", "No cooking"], "focus": "iron", "why": "Vitamin C from the orange pairs well with iron-rich meals.", "ing": [["Oranges", 2, "", "Produce"], ["Pistachios", 0.25, "cup", "Pantry"]], "steps": ["Slice the oranges and serve with pistachios."], "img": "images/orange.png"}, "stirfry": {"name": "Beef and bok choy stir fry", "short": "Bok choy stir fry", "slot": "Dinner", "mins": 20, "tags": ["High protein", "Iron-rich"], "focus": "iron", "why": "Beef is one of the easiest sources of iron to absorb.", "ing": [["Flank steak", 8, "oz", "Proteins"], ["Bok choy", 2, "head", "Produce"], ["Garlic", 2, "clove", "Produce"], ["Brown rice", 0.75, "cup", "Grains"], ["Soy sauce", 2, "tbsp", "Pantry"], ["Sesame seeds", 1, "tsp", "Pantry"]], "steps": ["Cook the rice.", "Sear thin strips of beef, then add bok choy and garlic.", "Toss with soy sauce and sesame."], "img": "images/stirfry.png"}}, PH = {"menstrual": {"name": "Menstrual", "fill": "#F1C5D3", "mark": "#B9507A", "days": "Days 1 to 5", "img": "images/ph_menstrual.png"}, "follicular": {"name": "Follicular", "fill": "#B6D9F5", "mark": "#4F93DA", "days": "Days 6 to 13", "img": "images/ph_follicular.png"}, "ovulatory": {"name": "Ovulatory", "fill": "#A0EBD9", "mark": "#2A9A6A", "days": "Days 14 to 16", "img": "images/ph_ovulatory.png"}, "luteal": {"name": "Luteal", "fill": "#86BDF4", "mark": "#4D5FB0", "days": "Days 17 to 28", "img": "images/ph_luteal.png"}}, PLAN = {"16": ["oats", "quinoa", "apple", "chili"], "17": ["parfait", "lentil", "seeds", "salmon"], "18": ["tacos", "wrap", "orange", "stirfry"], "19": ["oats", "lentil", "orange", "salmon"], "20": ["parfait", "quinoa", "seeds", "chili"]};
    function phaseOf(n) { return n <= 5 ? 'menstrual' : n <= 13 ? 'follicular' : n <= 16 ? 'ovulatory' : 'luteal'; }
    function cycleDayDec(d) { var n = ((d + 6 - 1) % 28) + 1; return n; }
    var WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    function wdDec(d) { return WD[(d + 1) % 7]; }
    function frac(x) { var q = Math.round(x * 4) / 4, w = Math.floor(q), r = q - w; var f = r === 0.25 ? '¼' : r === 0.5 ? '½' : r === 0.75 ? '¾' : ''; if (w === 0 && !f) return '¼'; return (w > 0 ? String(w) : '') + f; }
    function wheel(day, size) {
      var a = ((day - 0.5) / 28 * 360 - 90) * Math.PI / 180, r = size / 2 - size * 0.075, m = size * 0.1;
      return { x: (size / 2 + r * Math.cos(a) - m / 2).toFixed(1), y: (size / 2 + r * Math.sin(a) - m / 2).toFixed(1), m: m.toFixed(0),
        bg: 'conic-gradient(' + PH.menstrual.fill + ' 1deg 63.3deg, #FAFCFD 63.3deg 65.3deg, ' + PH.follicular.fill + ' 65.3deg 166.1deg, #FAFCFD 166.1deg 168.1deg, ' + PH.ovulatory.fill + ' 168.1deg 204.7deg, #FAFCFD 204.7deg 206.7deg, ' + PH.luteal.fill + ' 206.7deg 359deg, #FAFCFD 359deg 360deg)' };
    }
    this._lib = { R: R, PH: PH, PLAN: PLAN, phaseOf: phaseOf, cycleDayDec: cycleDayDec, wdDec: wdDec, frac: frac, wheel: wheel, TODAY: 16, NAME: 'Maya' };
    return this._lib;
  }
  app() {
    var p = this.props, self = this;
    if (p && typeof p.go === 'function') return { on: true, st: p.store, act: p.act, go: p.go, back: p.back };
    var st = (this.state && this.state.$st) || {"onboarded": true, "prefs": {"diet": "all", "allergy": {"peanuts": true}, "dislike": {"Cilantro": true}, "extra": [], "time": "35", "goals": ["energy", "periods"], "skill": "ok"}, "devices": {"oura": "on", "stelo": "on"}, "plan": {}, "recipe": "chili", "ctx": {"d": 16, "s": 3}, "saved": {"chili": true, "quinoa": true, "lentil": true}, "grocery": {"checked": {"Lemon": true, "Olive oil": true}, "removed": {}, "extra": [], "recipes": {}}, "diary": {"extra": {}, "removed": {}, "feel": {}}, "checkin": {"a": {}, "multi": {"cravings": {}, "mood": {}}, "done": false}, "period": null, "settings": {"note": {"checkin": true, "plan": true, "period": true, "weekly": true, "meals": false}, "perm": {"cycle": true, "sleep": true, "hr": true, "temp": true, "glucose": true}}, "demo": {"cycle": "regular", "glucoseGap": false}, "weeklyAdded": false};
    return { on: false, st: st, act: function (patch) { self.setState({ $st: Object.assign({}, st, patch) }); }, go: function () {}, back: function () {} };
  }
  stop(e) { if (e && e.preventDefault) e.preventDefault(); }
  opener(screen, patch) {
    var A = this.app(), self = this;
    return function (e) { if (!A.on) return; self.stop(e); if (patch) A.act(typeof patch === 'function' ? patch() : patch); A.go(screen); };
  }
  links() {
    var A = this.app(), self = this, out = {};
    ["Onboarding", "Preferences", "Devices", "Today", "Meals", "Recipe", "Grocery", "Discover", "Diary", "CheckIn", "Cycle", "Phase", "Insights", "Weekly", "Health", "Settings"].forEach(function (n) {
      out[n] = { href: A.on ? '#' : n + 'T4.dc.html',
        go: function (e) { if (!A.on) return; self.stop(e); A.go(n); },
        back: function (e) { if (!A.on) return; self.stop(e); A.back(n); } };
    });
    return out;
  }
  allowed(st, k) {
    var r = this.lib().R[k], P = st.prefs || {}, al = P.allergy || {}, ing = r.ing.map(function (x) { return x[0].toLowerCase(); }).join(' | ');
    var meat = /steak|turkey|chicken|beef|pork/.test(ing), fish = /salmon|fish|tuna|shrimp/.test(ing);
    if (P.diet === 'veg' && (meat || fish)) return false;
    if (P.diet === 'pesc' && meat) return false;
    if (P.diet === 'vegan' && r.tags.indexOf('Vegan') < 0) return false;
    var AL = { peanuts: /peanut/, treenuts: /almond|walnut|pistachio|cashew|pecan/, dairy: /yogurt|cheese|butter milk|cream/, gluten: /wrap|tortilla|bread|pasta|soy sauce/, eggs: /eggs?/, soy: /soy|tofu|edamame/, shellfish: /shrimp|crab|prawn/, sesame: /sesame/ };
    for (var a in al) { if (al[a] && AL[a] && AL[a].test(ing)) return false; }
    return true;
  }
  planFor(st, d) {
    var L = this.lib(), self = this, base = L.PLAN[String(d)].slice(), o = (st.plan || {})[d] || {}, SL = ['Breakfast', 'Lunch', 'Snack', 'Dinner'];
    base = base.map(function (k, i) {
      if (self.allowed(st, k)) return k;
      var keys = Object.keys(L.R), same = keys.filter(function (x) { return L.R[x].slot === SL[i]; }), pool = same.concat(i === 3 ? ['lentil', 'quinoa'] : []);
      var pick = pool.filter(function (x) { return self.allowed(st, x) && base.indexOf(x) < 0; })[0] || pool.filter(function (x) { return self.allowed(st, x); })[0];
      return pick || k;
    });
    Object.keys(o).forEach(function (i) { base[+i] = o[i]; }); return base;
  }
  loggedKeys(st, d) {
    var out = d === 16 ? ['oats'] : [];
    (((st.diary || {}).extra || {})[d] || []).forEach(function (x) { if (x[1] === 'meal') out.push(x[2]); });
    return out;
  }
  groceryMap(st, days) {
    var L = this.lib(), self = this, map = {}, order = [], G = st.grocery || {};
    function add(k, use) { var r = L.R[k]; r.ing.forEach(function (x) {
      var id = x[0]; if (!map[id]) { map[id] = { name: x[0], cat: x[3], q: {}, uses: [] }; order.push(id); }
      var u = x[2] || 'whole'; map[id].q[u] = (map[id].q[u] || 0) + x[1];
      if (map[id].uses.indexOf(use) < 0) map[id].uses.push(use); }); }
    days.forEach(function (d) { self.planFor(st, d).forEach(function (k) { add(k, L.R[k].short + ' · ' + L.wdDec(d) + ' ' + d); }); });
    Object.keys(G.recipes || {}).forEach(function (k) { if (G.recipes[k]) add(k, L.R[k].short + ' · added from recipe'); });
    (G.extra || []).forEach(function (e) { if (!map[e]) { map[e] = { name: e, cat: 'Other', q: {}, uses: ['Added by you'] }; order.push(e); } });
    return { map: map, order: order.filter(function (id) { return !(G.removed || {})[id]; }) };
  }
  cycDay(d) {
    var L = this.lib(), per = (this.app().st || {}).period, t = 29 + d;
    if (per && typeof per.day === 'number' && t >= per.day) return ((t - per.day) % 28) + 1;
    return L.cycleDayDec(d);
  }
  nextPeriod() {
    var per = (this.app().st || {}).period, t = per && typeof per.day === 'number' ? per.day + 28 : 52;
    return t < 30 ? 'Nov ' + (t + 1) : t < 61 ? 'Dec ' + (t - 29) : 'Jan ' + (t - 60);
  }
  modes() {
    var st = this.app().st, dv = st.devices || {}, demo = st.demo || {};
    var wear = ['oura', 'fitbit', 'apple'].filter(function (k) { return dv[k]; }), live = wear.filter(function (k) { return dv[k] === 'on'; });
    var gl = ['stelo', 'libre'].filter(function (k) { return dv[k] === 'on'; });
    return { wearable: wear.length > 0, live: live.length > 0, paused: wear.length > 0 && !live.length, glucose: gl.length > 0 && !demo.glucoseGap,
      cycle: demo.cycle || 'regular' };
  }
  renderVals() {
    var v = this.screenVals();
    v.lk = this.links();
    return v;
  }

  constructor(props) { super(props); var A0 = this.app(), k0 = A0.st.recipe || 'chili', sl0 = this.lib().R[k0].slot; this.state = { key: k0, servings: 2, have: {}, done: {}, log: false, when: sl0 === 'Dinner' ? 'dinner' : 'now', portion: 'planned', feel: {}, swap: false, why: false, toast: '' }; }
  componentWillUnmount() { clearTimeout(this.tt); }
  screenVals() {
    var self = this, S = this.state, L = this.lib(), r = L.R[S.key], A = this.app(), G = A.st, CTX = G.ctx || null, GR = G.grocery || {};
    var isSaved = !!(G.saved || {})[S.key], listAdded = !!(GR.recipes || {})[S.key], isLogged = this.loggedKeys(G, 16).indexOf(S.key) >= 0;
    
    var KIND = { data: ['Your data', '#2F5A85', '#86BDF4', 'solid', '#86BDF4'], general: ['General guidance', '#3F5F7D', '#FAFCFD', 'solid', '#A9C3D6'],
      estimate: ['Estimate', '#3F5F7D', '#FAFCFD', 'dashed', '#6089AD'], choice: ['Your choices', '#192B40', '#192B40', 'solid', '#192B40'] };
    function why(list) { return list.map(function (w) { var k = KIND[w[0]]; return { kind: k[0], kindColor: k[1], dot: k[2], dotStyle: k[3], dotBorder: k[4], title: w[1], text: w[2] }; }); }

    var cd = this.cycDay(16), ph = L.PH[L.phaseOf(cd)];
    var HERO = { Breakfast: '#A0EBD9', Lunch: '#B6D9F5', Snack: '#F1C5D3', Dinner: '#86BDF4' };
    var ing = r.ing.map(function (x, i) { var h = !!S.have[i], q = x[1] * S.servings / 2, unit = x[2], amt = L.frac(q) + (unit ? ' ' + (q > 1 && unit === 'clove' ? 'cloves' : unit) : '');
      return { name: x[0], amt: amt, checked: h ? 'true' : 'false', box: h ? '#192B40' : '#6089AD', fill: h ? '#192B40' : 'transparent', fg: h ? '#4A6886' : '#192B40', strike: h ? 'line-through' : 'none',
        toggle: function () { var o = Object.assign({}, S.have); o[i] = !h; self.setState({ have: o }); } }; });
    var need = r.ing.length - Object.keys(S.have).filter(function (k) { return S.have[k]; }).length;
    var done = 0;
    var steps = r.steps.map(function (t, i) { var on = !!S.done[i]; if (on) done++; return { n: i + 1, text: t, pressed: on ? 'true' : 'false', num: on ? '#A0EBD9' : '#6089AD', strike: on ? 'line-through' : 'none', fg: on ? '#4A6886' : '#192B40',
      toggle: function () { var o = Object.assign({}, S.done); o[i] = !on; self.setState({ done: o }); } }; });
    function opts(key, list) { return list.map(function (o) { var on = key === 'feel' ? !!S.feel[o[0]] : S[key] === o[0]; return { label: o[1], pressed: on ? 'true' : 'false', bg: on ? '#192B40' : '#EAF3F8', fg: on ? '#FAFCFD' : '#192B40',
      pick: function () { if (key === 'feel') { var f = Object.assign({}, S.feel); f[o[0]] = !on; self.setState({ feel: f }); } else { var x = {}; x[key] = o[0]; self.setState(x); } } }; }); }
    var altKeys = { chili: ['salmon', 'stirfry', 'lentil'], salmon: ['chili', 'stirfry', 'lentil'], stirfry: ['chili', 'salmon', 'lentil'], lentil: ['chili', 'salmon', 'stirfry'] }[S.key] || ['chili', 'salmon', 'stirfry'];
    var alts = altKeys.filter(function (k) { return self.allowed(G, k); }).map(function (k) { var a = L.R[k]; return { img: a.img, name: a.name, mins: a.mins, why: a.why,
      pick: function () { var patch = { recipe: k }; if (CTX) { var o = Object.assign({}, G.plan || {}), od = Object.assign({}, o[CTX.d] || {}); od[CTX.s] = k; o[CTX.d] = od; patch.plan = o; }
        A.act(patch); self.setState({ key: k, swap: false, have: {}, done: {}, toast: 'Swapped. Your plan now shows ' + a.short.toLowerCase() + '.' }); self.later(); } }; });
    var whyItems = why([
      ['estimate', 'Estimated phase', 'Day ' + cd + ', luteal phase, based on your logged periods and temperature.'],
      ['general', 'General guidance', r.why],
      ['data', 'Your recent check-ins', 'You mentioned wanting something warm and filling on two evenings this week.'],
      ['choice', 'Your preferences', 'Vegetarian friendly, no cilantro needed (it is an optional topping), ready in ' + r.mins + ' minutes.']
    ]);
    return {
      key: S.key, img: r.img, name: r.name, short: r.short.toLowerCase(), mins: r.mins, tagLine: r.tags.join(', ').toLowerCase(), why: r.why,
      slotLine: 'Tonight’s ' + r.slot.toLowerCase(), servings: S.servings, servingsLabel: S.servings + (S.servings === 1 ? ' serving' : ' servings'),
      less: function () { self.setState({ servings: Math.max(1, S.servings - 1) }); }, more: function () { self.setState({ servings: Math.min(8, S.servings + 1) }); },
      ing: ing, steps: steps, doneLabel: done === steps.length ? 'All done. Enjoy!' : done + ' of ' + steps.length + ' done',
      listAdded: listAdded, listLabel: listAdded ? 'On your grocery list' : 'Add ' + need + ' items to grocery list', listBg: listAdded ? '#A0EBD9' : 'transparent',
      addList: function () { var rc = Object.assign({}, GR.recipes || {}); rc[S.key] = !listAdded; var ch = Object.assign({}, GR.checked || {}); r.ing.forEach(function (x, i) { if (S.have[i]) ch[x[0]] = true; }); A.act({ grocery: Object.assign({}, GR, { recipes: rc, checked: ch }) }); if (!listAdded) { self.setState({ toast: 'Added to your grocery list.' }); self.later(); } },
      savedP: isSaved ? 'true' : 'false', saveLabel: isSaved ? 'Remove from saved' : 'Save recipe', saveFg: isSaved ? '#B9507A' : '#192B40', heartFill: isSaved ? '#F1C5D3' : 'none',
      toggleSave: function () { var x = Object.assign({}, G.saved || {}); x[S.key] = !isSaved; A.act({ saved: x }); },
      logLabel: isLogged ? 'Logged' : 'Log this meal', logBg: isLogged ? '#A0EBD9' : '#86BDF4',
      openLog: function () { if (!isLogged) self.setState({ log: true }); }, closeLog: function () { self.setState({ log: false }); }, logOpen: S.log,
      whenOpts: opts('when', [['now', 'Just now'], ['dinner', 'At dinner, 7 pm'], ['earlier', 'Earlier today']]),
      portionOpts: opts('portion', [['less', 'Less than planned'], ['planned', 'As planned'], ['more', 'More']]),
      feelOpts: opts('feel', [['satisfied', 'Satisfied'], ['energized', 'Energized'], ['still', 'Still hungry'], ['heavy', 'A bit heavy']]),
      saveLog: function () { var D = G.diary || {}, ex = Object.assign({}, D.extra || {}), T = { now: 'Now', dinner: '7:00', earlier: 'Earlier' }, F = { satisfied: ['s', 'very'], energized: ['e', 'good'], still: ['h', 'very'], heavy: ['x', 'heavy'] }, fe = {};
        Object.keys(S.feel).forEach(function (k) { if (S.feel[k] && F[k]) fe[F[k][0]] = F[k][1]; });
        ex[16] = (ex[16] || []).concat([[T[S.when] || 'Now', 'meal', S.key, S.portion === 'less' ? 'Ate less than planned' : S.portion === 'more' ? 'Ate more than planned' : 'From your plan', fe, null]]);
        A.act({ diary: Object.assign({}, D, { extra: ex }) }); self.setState({ log: false, toast: 'Logged to your diary.' }); self.later(); },
      swapOpen: S.swap, openSwap: function () { self.setState({ swap: true }); }, closeSwap: function () { self.setState({ swap: false }); }, alts: alts,
      whyOpen: S.why, whyTitle: r.name, whyItems: whyItems, openWhy: function () { self.setState({ why: true }); }, closeWhy: function () { self.setState({ why: false }); },
      hasToast: !!S.toast, toast: S.toast
    };
  }
  later() { var self = this; clearTimeout(this.tt); this.tt = setTimeout(function () { self.setState({ toast: '' }); }, 3200); }
}
