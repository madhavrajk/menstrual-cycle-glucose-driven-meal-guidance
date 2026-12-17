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

  constructor(props) { super(props); this.state = { range: '3', metric: 'energy', sel: null }; }
  screenVals() {
    var self = this, S = this.state;
    function series(f) { var out = []; for (var d = 1; d <= 28; d++) out.push(f(d)); return out; }
    var M = {
      energy: { label: 'Energy', title: 'Energy across your cycle', src: 'daily check-ins', unit: '', lo: 1, hi: 5, topL: 'High', botL: 'Low', legend: 'Average energy',
        f: function (d) { return d <= 3 ? 2.6 + d * 0.15 : d <= 13 ? 3.1 + (d - 4) * 0.09 : d <= 16 ? 4.0 : d <= 22 ? 3.9 - (d - 17) * 0.12 : 3.15 - (d - 23) * 0.15; },
        fmt: function (v) { return v >= 3.7 ? 'higher than usual' : v >= 3.1 ? 'about usual' : 'a bit lower than usual'; },
        meaning: 'Your energy tends to be highest around ovulation and lowest in the days just before and at the start of your period.',
        general: 'Many people notice energy shifting across the cycle, often lower in the late luteal phase. Plenty of people don\'t notice much at all. Both are normal.' },
      sleep: { label: 'Sleep', title: 'Sleep across your cycle', src: 'Oura Ring', lo: 6, hi: 8, topL: '8h', botL: '6h', legend: 'Average sleep',
        f: function (d) { return d <= 5 ? 6.9 : d <= 16 ? 7.3 - Math.abs(d - 11) * 0.02 : 7.1 - (d - 17) * 0.05; },
        fmt: function (v) { var h = Math.floor(v), m = Math.round((v - h) * 60); return 'about ' + h + 'h ' + (m < 10 ? '0' : '') + m + 'm'; },
        meaning: 'You tend to sleep about 30 minutes less in the week before your period, compared with your follicular phase.',
        general: 'Sleep can feel lighter for some people in the days before a period, possibly linked to temperature changes. It varies a lot from person to person.' },
      hr: { label: 'Resting heart rate', title: 'Resting heart rate', src: 'Oura Ring', lo: 55, hi: 66, topL: '66', botL: '55', legend: 'Average resting HR, bpm',
        f: function (d) { return d <= 5 ? 59.5 - d * 0.2 : d <= 13 ? 58.5 : d <= 16 ? 59.5 + (d - 14) * 0.6 : 61 + Math.min(2, (d - 17) * 0.3) - (d > 26 ? (d - 26) * 0.5 : 0); },
        fmt: function (v) { return 'around ' + Math.round(v) + ' bpm'; },
        meaning: 'Your resting heart rate rises a few beats after ovulation and eases off once your period starts. Tide uses this rise to help estimate your phase.',
        general: 'A small rise in resting heart rate after ovulation is common and generally expected. It is not a sign that anything is wrong.' },
      glucose: { label: 'Glucose', title: 'How much glucose moved around', src: 'Dexcom Stelo, simulated', lo: 12, hi: 24, topL: 'More', botL: 'Less', legend: 'Daily variation',
        f: function (d) { return d <= 5 ? 17.5 : d <= 13 ? 16.2 : d <= 16 ? 16.8 : 17.5 + (d - 17) * 0.25; },
        fmt: function (v) { return v >= 19 ? 'a little more movement than usual' : 'about your usual'; },
        meaning: 'Your glucose moved around a little more in the late luteal phase. That\'s common, and normal ups and downs after meals aren\'t a problem in themselves.',
        general: 'Some research suggests insulin sensitivity can be slightly lower in the luteal phase. Pairing carbs with protein or fiber is a gentle, general way to keep meals feeling steady.' },
      sym: { label: 'Symptoms', title: 'When symptoms tend to show up', src: 'daily check-ins', sym: true,
        meaning: 'Bloating and cravings tend to cluster in your last week before your period. Cramps show up mostly on days 1 and 2.',
        general: 'Symptoms like bloating, cravings and mood changes are common before a period and vary a lot between people and between cycles.' }
    };
    var m = M[S.metric], enough = S.range !== '6';
    var X0 = 40, W = 266, Y0 = 10, H = 160;
    function x(d) { return X0 + (d - 1) / 27 * W; }
    var vals = m.sym ? [] : series(m.f);
    if (S.range === '1' && !m.sym) vals = vals.map(function (v, i) { return i < 22 ? v + Math.sin(i * 1.7) * (m.hi - m.lo) * 0.04 : null; });
    function y(v) { return Y0 + (1 - (v - m.lo) / (m.hi - m.lo)) * H; }
    var line = '', avg = 0, cnt = 0;
    vals.forEach(function (v, i) { if (v === null) return; avg += v; cnt++; line += (line ? ' L' : 'M') + x(i + 1).toFixed(1) + ' ' + y(v).toFixed(1); });
    avg = cnt ? avg / cnt : 0;
    var hits = [], selD = null;
    if (!m.sym) for (var k = 0; k < 14; k++) { (function (kk) { var d = kk * 2 + 1, v = vals[d - 1]; hits.push({ label: 'Days ' + d + ' and ' + (d + 1) + (v === null ? ', no data yet' : ', ' + m.fmt(v)), pick: function () { self.setState({ sel: kk }); } }); })(k); }
    if (S.sel !== null && !m.sym) selD = S.sel * 2 + 1;
    var selV = selD ? vals[selD - 1] : null;
    var phaseOf = function (d) { return d <= 5 ? 'menstrual' : d <= 13 ? 'follicular' : d <= 16 ? 'ovulatory' : 'luteal'; };
    var readout = selD ? (selV === null ? 'Days ' + selD + ' to ' + (selD + 1) + ' haven\'t happened yet this cycle.' : 'Days ' + selD + ' to ' + (selD + 1) + ' (' + phaseOf(selD) + '): ' + m.fmt(selV) + '.') : 'Tap the chart to see any part of your cycle.';
    var SYM = [['Bloating', 22, 28, 3, 'Often days 23 to 28 · 3 of 3 cycles'], ['Cravings', 20, 27, 2, 'Often days 20 to 27 · 2 of 3 cycles'], ['Cramps', 1, 2, 3, 'Days 1 and 2 · 3 of 3 cycles'], ['Low mood', 25, 28, 1, 'Days 25 to 28 · 1 of 3 cycles']];
    var syms = SYM.map(function (s) { var cells = []; for (var d = 1; d <= 28; d++) { var on = d >= s[1] && d <= s[2], edge = d === s[1] - 1 || d === s[2] + 1; cells.push(on ? (s[3] >= 3 ? '#4D5FB0' : s[3] === 2 ? '#6E95D6' : '#9FC6EE') : edge ? '#D3E6F6' : '#EAF2F6'); }
      return { name: s[0], when: s[4], cells: cells, aria: s[0] + ': ' + s[4] }; });
    var R = [['1', 'This cycle'], ['3', 'Last 3 cycles'], ['6', '6 months']];
    var MK = [['energy', 'Energy'], ['sleep', 'Sleep'], ['hr', 'Resting HR'], ['glucose', 'Glucose'], ['sym', 'Symptoms']];
    return {
      ranges: R.map(function (r) { var on = S.range === r[0]; return { label: r[1], sel: on ? 'true' : 'false', bg: on ? '#192B40' : 'transparent', fg: on ? '#FAFCFD' : '#192B40', pick: function () { self.setState({ range: r[0], sel: null }); } }; }),
      metrics: MK.map(function (r) { var on = S.metric === r[0]; return { label: r[1], sel: on ? 'true' : 'false', bg: on ? '#192B40' : '#FAFCFD', fg: on ? '#FAFCFD' : '#192B40', pick: function () { self.setState({ metric: r[0], sel: null }); } }; }),
      enough: enough, notEnough: !enough, backTo3: function () { self.setState({ range: '3' }); },
      isLine: !m.sym, isSym: !!m.sym, syms: syms, source: m.src + (S.range === '1' ? ', this cycle' : ', average of 3 cycles'), chartTitle: m.title,
      b1: (x(6) - x(1)).toFixed(1), x2: x(6).toFixed(1), b2: (x(14) - x(6)).toFixed(1), x3: x(14).toFixed(1), b3: (x(17) - x(14)).toFixed(1), x4: x(17).toFixed(1), b4: (x(28) - x(17) + 2).toFixed(1),
      line: line || 'M0 0', avgY: y(avg || m.lo || 0).toFixed(1), topLabel: m.topL || '', botLabel: m.botL || '', topLabelY: 22,
      todayX: x(22).toFixed(1), todayOp: S.range === '1' ? 1 : 0, showToday: S.range === '1', lineLegend: m.legend || '',
      selOp: selD && selV !== null ? 1 : 0, selX: selD ? x(selD + 0.5).toFixed(1) : 0, selY: selV !== null && selD ? y(selV).toFixed(1) : 0,
      hits: hits, readout: readout, chartAria: m.title + '. ' + m.meaning, meaning: m.meaning, general: m.general
    };
  }
}
