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

  constructor(props) {
    super(props);
    this.state = { day: 16, g: false, add: false, edit: null, draft: '', slot: 'Snack' };
  }
  screenVals() {
    var self = this, S0 = this.state, L = this.lib(), A = this.app(), G = A.st, D = G.diary || {}, S = Object.assign({}, S0, { extra: D.extra || {}, removed: D.removed || {}, feel: D.feel || {} });
    function setD(patch) { A.act({ diary: Object.assign({}, D, patch) }); }
    var BASE = {
      16: [['7:45', 'meal', 'oats', 'From your plan', { e: 'good', s: 'very' }, 'Rose gently and settled within about 2 hours.']],
      15: [['7:30', 'meal', 'parfait', 'From your plan', { e: 'good', h: 'low', s: 'very' }, 'Stayed fairly level.'], ['10:05', 'check', 'Energy okay · Hunger low · Mild bloating'],
           ['12:40', 'meal', 'lentil', 'From your plan', { e: 'okay', s: 'some' }, 'Rose gently, back to your usual within about 2 hours.'],
           ['3:20', 'other', 'Iced latte and banana bread', 'Added by you', { e: 'good', s: 'very' }, 'A bigger rise than your other meals today, which is normal after something sweet. Back to usual by 5 pm.'],
           ['7:10', 'meal', 'stirfry', 'From your plan', { h: 'low', s: 'very' }, 'Rose gently overnight-level by 9 pm.']],
      14: [['8:10', 'meal', 'tacos', 'From your plan', { e: 'good' }, 'Stayed fairly level.'], ['1:00', 'meal', 'wrap', 'From your plan', {}, 'Rose gently.'], ['8:00', 'meal', 'chili', 'From your plan', { s: 'very' }, 'Rose gently and settled.']],
      13: [['9:00', 'meal', 'oats', 'From your plan', {}, 'Rose gently.'], ['4:00', 'check', 'Energy low · Cravings sweet'], ['7:30', 'meal', 'salmon', 'From your plan', { s: 'very' }, 'Stayed fairly level.']],
      12: [], 11: [['8:00', 'meal', 'parfait', 'From your plan', {}, 'Stayed fairly level.'], ['12:30', 'meal', 'quinoa', 'From your plan', { e: 'good' }, 'Rose gently.']],
      10: [['8:20', 'meal', 'oats', 'From your plan', {}, 'Rose gently.'], ['6:50', 'meal', 'stirfry', 'From your plan', {}, 'Stayed fairly level.']]
    };
    var FE = { e: { good: 'energy good', okay: 'energy okay', low: 'energy low' }, h: { low: 'not hungry after', some: 'a little hungry after', very: 'still hungry after' }, s: { very: 'really satisfying', some: 'fairly satisfying' }, x: { heavy: 'a bit heavy' } };
    var list = (BASE[S.day] || []).concat(S.extra[S.day] || []);
    var entries = [];
    list.forEach(function (x, i) {
      var id = S.day + '-' + i; if (S.removed[id]) return;
      if (x[1] === 'check') { entries.push({ ord: x[0] === 'Now' ? 1.5 : 0.5 + i / 100, time: x[0], dot: '#4F93DA', isCheck: true, isMeal: false, isPlan: false, summary: x[2] }); return; }
      var r = x[1] === 'meal' ? L.R[x[2]] : null, f = Object.assign({}, x[4] || {}, S.feel[id] || {});
      var feel = Object.keys(f).map(function (k) { return FE[k] && FE[k][f[k]]; }).filter(Boolean);
      var SO = { Breakfast: 0, Lunch: 1, Snack: 2, Dinner: 3 }; entries.push({ ord: (SO[r ? r.slot : (x[6] || 'Snack')] || 0) + i / 100, time: x[0], dot: '#2F5A85', isMeal: true, isCheck: false, isPlan: false, img: r ? r.img : 'images/apple.png', name: r ? r.name : x[2], slot: r ? r.slot : (x[6] || 'Snack'), source: x[3],
        hasFeel: feel.length > 0, feel: feel.length ? feel.join(' · ').replace(/^./, function (c) { return c.toUpperCase(); }) : '', showG: S.g, g: x[5] || 'Waiting for readings. Usually ready about 2 hours after you eat.',
        edit: function () { self.setState({ edit: id }); } });
    });
    var loggedKeys = list.map(function (x) { return x[2]; });
    var planned = S.day === 16 ? this.planFor(G, 16).filter(function (k) { return loggedKeys.indexOf(k) < 0; }) : [];
    function logPlanned(k) { var x = Object.assign({}, S.extra); x[16] = (x[16] || []).concat([['Now', 'meal', k, 'From your plan', {}, null]]); setD({ extra: x }); self.setState({ add: false }); }
    var PO = { Breakfast: 0, Lunch: 1, Snack: 2, Dinner: 3 }; planned.forEach(function (k, i) { var r = L.R[k]; entries.push({ ord: (PO[r.slot] || 0) + 0.05, time: { Breakfast: '8:00', Lunch: '12:30', Snack: '3:00', Dinner: '7:00' }[r.slot] || '', dot: '#A9C3D6', isPlan: true, isMeal: false, isCheck: false, img: r.img, name: r.short, slot: r.slot.toLowerCase(), logIt: function () { logPlanned(k); } }); });
    entries.sort(function (a, b) { return a.ord - b.ord; });
    var days = [16, 15, 14, 13, 12, 11, 10].map(function (d) { var on = d === S.day; return { wd: d === 16 ? 'Today' : L.wdDec(d), num: d, sel: on ? 'true' : 'false', bg: on ? '#192B40' : '#FAFCFD', fg: on ? '#FAFCFD' : '#192B40',
      dot: L.PH[L.phaseOf(self.cycDay(d))].mark, pick: function () { self.setState({ day: d }); } }; });
    function opts(key, list, store) { return list.map(function (o) { var on = store ? ((S.feel[S.edit] || {})[key] === o[0]) : S[key] === o[0]; return { label: o[1], pressed: on ? 'true' : 'false', bg: on ? '#192B40' : '#EAF3F8', fg: on ? '#FAFCFD' : '#192B40',
      pick: function () { if (store) { var fe = Object.assign({}, S.feel), cur = Object.assign({}, fe[S.edit] || {}); cur[key] = on ? null : o[0]; fe[S.edit] = cur; setD({ feel: fe }); } else { var x = {}; x[key] = o[0]; self.setState(x); } } }; }); }
    var edE = null; if (S.edit) { var idx = +S.edit.split('-')[1], ex = list[idx]; if (ex) { var rr = ex[1] === 'meal' ? L.R[ex[2]] : null; edE = { name: rr ? rr.short : ex[2], img: rr ? rr.img : 'images/apple.png',
      energy: opts('e', [['low', 'Low'], ['okay', 'Okay'], ['good', 'Good']], true), hunger: opts('h', [['low', 'Not hungry'], ['some', 'A little'], ['very', 'Still hungry']], true), sat: opts('s', [['some', 'Fairly'], ['very', 'Really']], true) }; } }
    var cd = self.cycDay(S.day), ph = L.PH[L.phaseOf(cd)];
    var dv = (S.draft || '').trim();
    return {
      dayTitle: (S.day === 16 ? 'Today, Wed Dec 16' : L.wdDec(S.day) + ', Dec ' + S.day) + ' · ' + ph.name.toLowerCase() + ', day ' + cd,
      days: days, entries: entries, isEmpty: entries.length === 0,
      gOnA: S.g ? 'true' : 'false', gBg: S.g ? '#192B40' : '#FAFCFD', gFg: S.g ? '#FAFCFD' : '#192B40', toggleG: function () { self.setState({ g: !S.g }); },
      addOpen: S.add, openAdd: function () { self.setState({ add: true }); }, closeAdd: function () { self.setState({ add: false }); },
      draft: S.draft, setDraft: function (e) { self.setState({ draft: e.target.value }); }, addOp: dv ? 1 : 0.45,
      slotOpts: opts('slot', [['Breakfast', 'Breakfast'], ['Lunch', 'Lunch'], ['Snack', 'Snack'], ['Dinner', 'Dinner']]),
      addOther: function (e) { if (e && e.preventDefault) e.preventDefault(); if (!dv) return; var x = Object.assign({}, S.extra); x[S.day] = (x[S.day] || []).concat([['Now', 'other', dv, 'Added by you', {}, null, S.slot]]); setD({ extra: x }); self.setState({ add: false, draft: '' }); },
      hasPlanned: planned.length > 0, planned: planned.map(function (k) { return { img: L.R[k].img, name: L.R[k].short, logIt: function () { logPlanned(k); } }; }),
      editOpen: !!edE, ed: edE || { name: '', img: '', energy: [], hunger: [], sat: [] }, closeEdit: function () { self.setState({ edit: null }); },
      removeEntry: function () { var x = Object.assign({}, S.removed); x[S.edit] = true; setD({ removed: x }); self.setState({ edit: null }); }
    };
  }
}
