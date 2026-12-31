// Calculations without a page. Expected values are worked out by hand. Usage: npm run test:core
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { core, fill, set } from './storage.mjs';

fill({
  hist: [{ id: 'w1', d: '2026-05-01', dur: 50, items: [
    { e: 'bank', sets: [set(80, 8, { rir: 2 }), set(80, 8, { rir: 2 }), set(80, 8, { rir: 1 })] },
    { e: 'klimm', sets: [set(0, 8)] },
  ] }],
  bw: [{ d: '2026-04-01', kg: 80 }], own: [], w: null, set: {},
});
const { exercise } = await core('exercises'), store = await core('store'), { state, save, onSave } = store;
const { oneRepMax, volumeOfSet, records } = await core('stats'), workout = await core('workout');
const { platesFor, nextPlateLoad } = await core('equipment'), { planImport } = await core('strong-import');
const { planRestore, backupReminder } = await core('backup'), { matchExercise } = await core('search'), { effort } = await core('muscle-load');
const { recommend, suggestExercises, exerciseSize, similarity, tiredMuscles, freshness } = await core('week'), { allExercises } = await core('exercises');
const { settings } = await core('settings'), { daysAgo } = await core('format');
const bench = exercise('bank'), pullUp = exercise('klimm');
const near = (a, b) => assert.ok(Math.abs(a - b) < 0.01, `${a} instead of ${b}`);

test('estimated one-rep max: weight times 1 + reps / 30, only up to 10 reps', () => {
  near(oneRepMax(bench, set(100, 5)), 116.67);
  assert.equal(oneRepMax(bench, set(100, 11)), null);
});
test('volume: weight times reps, body weight counts by its share', () => {
  assert.equal(volumeOfSet(bench, set(80, 8), '2026-05-01'), 640);
  assert.equal(volumeOfSet(pullUp, set(10, 10), '2026-05-01'), 900);
  assert.equal(volumeOfSet(exercise('liege'), set(0, 10), '2026-05-01'), 512); // push-up: 64 % of 80 kg
});
test('records name the new and the old value', () => {
  const [oneRep, weight, ...more] = records([{ e: 'bank', sets: [set(85, 8)] }], state.hist, '2026-05-08');
  near(oneRep.v, 107.67); near(oneRep.old, 101.33);
  assert.deepEqual([weight.v, weight.old, more.length], [85, 80, 0]);
  assert.deepEqual(records([{ e: 'bank', sets: [set(80, 8)] }], state.hist, '2026-05-08'), []);
});
test('suggests more weight only after all sets at the top with reps in reserve', () => {
  assert.equal(workout.suggest(bench).kg, 82.5);
  assert.equal(workout.suggest(pullUp), undefined);
});
test('plates: fewest per side, otherwise the nearest possible weights', () => {
  const plates = [25, 20, 15, 10, 5, 2.5, 1.25];
  assert.deepEqual(platesFor(100, 20, plates), { L: [25, 15] });
  assert.deepEqual(platesFor(101, 20, plates), { unter: 100, ueber: 102.5 });
  const next = (v, st, P = plates) => nextPlateLoad(v, st, 20, P);
  assert.deepEqual([next(100, 2.5), next(100, -2.5), next(101, 2.5), next(101, -2.5)], [102.5, 97.5, 102.5, 100]);
  assert.deepEqual([next(100, 2.5, [20, 10, 5]), next(100, -2.5, [20, 10, 5])], [110, 90]);
  assert.deepEqual([next(21, -2.5), next(20, -2.5), next(15, 2.5), next(20, 2.5, [])], [20, null, 20, null]);
});
test('muscles: main 1 set, assisting and stabilizing apart', () => {
  const o = effort([{ e: 'bank', d: '2026-05-01', sets: [set(80, 8, { rir: 1 })] }]);
  assert.deepEqual([o.bm.p, o.ts.q, o.rota.t, o.lat], [1, 1, 1, undefined]);
});
test('rest: superset, drop and warm-up set', () => {
  state.w = { t: 0, act: 0, items: [
    { e: 'bank', g: 'g1', sets: [set(1, 1), { ...set(1, 1), k: 'd' }] },
    { e: 'klimm', g: 'g1', sets: [{ ...set(0, 1), k: 'w' }, set(0, 1)] },
    { e: 'curl', sets: [set(1, 1)] },
  ] };
  assert.deepEqual(workout.blocks(), [[0, 1], [2]]);
  assert.deepEqual(state.w.items.map(it => workout.restSeconds(it, 0)), [0, 60, 180]);
  state.w = null;
});
test('asks about a forgotten decimal separator', () => {
  assert.deepEqual(workout.looksTooHeavy({ e: 'bank', sets: [] }, set(825, 8, { done: true })), { v: 825, b: 80, n: 82.5 });
  assert.equal(workout.looksTooHeavy({ e: 'bank', sets: [] }, set(85, 8, { done: true })), null);
});
test('import from Strong: known names mapped, effort converted, unknown ones asked', () => {
  const p = planImport(`Date,Workout Duration (s),Exercise,Set,Weight (kg),Reps,RPE,Distance (m),Duration (s),Rest Timer (s)
2026-05-04 18:00:00,3720,Bench Press (Barbell),1,80,8,8,,,120
2026-05-04 18:00:00,3720,Made-up Exercise,1,20,12,,,,
`);
  assert.deepEqual([p.neu.length, p.neu[0].d, p.neu[0].dur, p.neu[0].items[0].sets[0].rir], [1, '2026-05-04', 62, 2]);
  assert.ok(p.N.some(x => x.n == 'Made-up Exercise'));
});
test('export: refuses other files, skips what is there, drops what is not a number', () => {
  assert.throws(() => planRestore('{}'));
  assert.throws(() => planRestore('no json'));
  const w = (id, d, kg) => ({ id, d, dur: 5, items: [{ e: 'bank', sets: [set(kg, 3)] }] });
  const p = planRestore(JSON.stringify({ hist: [w('w1', '2026-05-01', 1), w('w2', '2026-05-02', '<b>'), w('bad id!', '2026-05-03', 1)] }));
  assert.deepEqual([p.neu.map(h => h.id), p.neu[0].items[0].sets[0].kg, p.da, p.weg], [['w2'], 0, 1, 1]);
});
test('search forgives one or two typos', () => {
  const finds = q => !!matchExercise(bench, [q], 1);
  assert.deepEqual(['bankdr', 'bankdrukcen', 'xyz'].map(finds), [true, true, false]);
});
test('saving reports whether it worked and keeps everything', () => {
  let ok; onSave(x => { ok = x; }); save();
  assert.equal(ok, true);
  assert.equal(JSON.parse(localStorage.getItem('wt-proto-1')).hist.length, 1);
  const real = localStorage.setItem; localStorage.setItem = () => { throw new Error('full'); }; save(); localStorage.setItem = real;
  assert.equal(ok, false);
  store.setState({ ...state, hist: [] });
  assert.equal(store.state.hist.length, 0); // replacing everything reaches the other modules too
});
test('size of an exercise: many and large muscles count more', () => {
  const [squat, bench, pullUps, legExtension, curl] = ['knie', 'bank', 'klimm', 'strecker', 'curl'].map(id => exerciseSize(exercise(id)));
  assert.ok(squat > bench && bench > pullUps && bench > legExtension && legExtension > curl);
});
test('recommends large exercises at the start, small ones toward the end', () => {
  const size = L => L.reduce((a, x) => a + exerciseSize(x), 0) / L.length, item = (e, n) => ({ e, sets: Array(n).fill(set(80, 8)) });
  const start = recommend([], [], 4), end = recommend([], [item('bank', 8), item('rudern', 8)], 4);
  assert.deepEqual([start.length, end.length], [4, 4]);
  assert.ok(size(start) > 1.5 * size(end));
  assert.ok(!end.some(x => ['bank', 'rudern'].includes(x.id)));
});
test('recommends nothing for muscles that have not recovered', () => {
  const squat = exercise('knie'), sets = Array(5).fill(set(100, 8)), day = n => new Date(Date.now() - n * 864e5).toLocaleDateString('sv');
  const after = n => freshness(squat, tiredMuscles([{ e: 'knie', sets, d: day(n) }]));
  assert.ok(after(1) < after(2) && after(2) < after(3) && after(3) == 1);
  assert.ok(recommend([], []).some(x => x.id == 'knie' || similarity(x, squat) >= 0.8));
  assert.ok(!recommend([{ e: 'knie', sets, d: day(1) }], []).some(x => similarity(x, squat) >= 0.8));
});
test('alternates within the workout: no leg press right after squats', () => {
  const press = allExercises().find(e => e.n == 'Beinpresse'), I = L => L.map(e => ({ e, sets: Array(3).fill(set(100, 8)) }));
  const fresh = L => freshness(press, tiredMuscles([], I(L)));
  assert.ok(fresh(['knie']) < 0.1 && fresh(['knie', 'bank']) > fresh(['knie']) && fresh(['knie', 'bank', 'klimm']) > fresh(['knie', 'bank']));
  assert.ok(!recommend([], I(['knie'])).some(x => similarity(x, press) >= 0.8));
  assert.ok(!recommend([], I(['bank'])).some(x => similarity(x, exercise('bank')) >= 0.8));
});
test('recommends the usual exercise instead of a similar one', () => {
  const bench = id => similarity(exercise('bank'), exercise(id)), before = store.state.hist, d = new Date(Date.now() - 10 * 864e5).toISOString().slice(0, 10);
  assert.ok(bench('bank') > 0.999 && bench('curl') < 0.5);
  store.state.hist = [];
  const first = recommend([], [])[0], twin = allExercises().find(e => e.id != first.id && !e.weg && e.P?.length && ['wr', 'bw'].includes(e.t) && similarity(e, first) >= 0.8);
  store.state.hist = [1, 2, 3].map(id => ({ id, d, dur: 60, items: [{ e: twin.id, sets: [set(20, 8)] }] }));
  const ids = recommend([], []).map(x => x.id);
  assert.ok(ids.includes(twin.id) && !ids.includes(first.id));
  store.state.hist = before;
});
test('the day after three hard sets no exercise is fresh, small muscles recover faster', () => {
  const d = daysAgo(1), set3 = e => [1, 2, 3].map(() => (e.t == 'iso' ? { k: 'a', kg: 0, s: 40 } : set(20, 8)));
  const again = allExercises().filter(e => e.P?.length && ['wr', 'bw', 'iso'].includes(e.t) && e.g != 'Mobilität' && freshness(e, tiredMuscles([{ e: e.id, sets: set3(e), d }])) > 0.41);
  assert.deepEqual(again.map(e => e.n), []);
  const after = (id, n) => freshness(exercise(id), tiredMuscles([{ e: id, sets: set3(exercise(id)), d: daysAgo(n) }]));
  assert.ok(after('situp', 1) > after('bank', 1) && after('situp', 2) > after('bank', 2) && after('situp', 1) < 0.5);
});
test('an exercise from yesterday does not stand in for a similar one', () => {
  const before = store.state.hist, sets3 = [set(0, 15), set(0, 15), set(0, 15)], days = [1, 5, 9, 13, 17];
  store.state.hist = days.map(n => ({ id: 'h' + n, d: daysAgo(n), dur: 60, items: [{ e: 'situp', sets: sets3 }] }));
  assert.ok(!recommend([{ e: 'situp', sets: sets3, d: daysAgo(1) }], [], 5).some(e => e.id == 'situp'));
  store.state.hist = before;
});
test('recommends own exercises only if they are in use', () => {
  const { own, hist } = store.state, d = new Date(Date.now() - 10 * 864e5).toISOString().slice(0, 10), top = recommend([], [])[0];
  store.state.own = [{ ...top, id: 'o77', n: 'Mine' }];
  const has = () => [recommend([], []), suggestExercises({}, 8).map(x => x.e)].map(L => L.some(x => x.id == 'o77'));
  assert.deepEqual(has(), [false, false]);
  store.state.hist = [1, 2, 3].map(id => ({ id, d, dur: 60, items: [{ e: 'o77', sets: [set(20, 8)] }] }));
  assert.equal(has()[0], true);
  Object.assign(store.state, { own, hist });
});
test('data without a stored language stays German', () => assert.equal(settings.lang, 'de'));
test('reminds of the export after 5 workouts and 30 days', () => {
  const before = store.state.hist, days = L => { store.state.hist = L.map(n => ({ id: 'w' + n, d: daysAgo(n), dur: 1, items: [] })); };
  const n = () => backupReminder()?.n ?? null;
  days([30, 20, 15, 10]); assert.equal(n(), null); // too few
  days([29, 20, 15, 10, 5]); assert.equal(n(), null); // too recent
  days([30, 20, 15, 10, 5]); assert.equal(n(), 5);
  settings.export = daysAgo(0); assert.equal(n(), null); // just saved
  days([90, 40, 39, 38, 37, 36, 1]); settings.export = daysAgo(40); assert.equal(n(), 5); // only what came after the last export
  settings.export = daysAgo(29); assert.equal(n(), null);
  settings.export = daysAgo(40); settings.spaeter = daysAgo(-1); assert.equal(n(), null); // later
  settings.spaeter = daysAgo(0); assert.equal(n(), 5);
  settings.erinnern = false; assert.equal(n(), null);
  settings.erinnern = true; delete settings.export; delete settings.spaeter; store.state.hist = before;
});
test('band exercises: the band is the resistance, not the body weight', async () => {
  const { formatSet, fields } = await core('sets'), rotation = exercise('rotband');
  assert.equal(formatSet(rotation, set(0, 11)), 'Band × 11');
  assert.equal(formatSet(rotation, set(5, 11)), '5 kg × 11');
  assert.equal(fields(rotation)[0][1], 'kg');
  assert.equal(formatSet(pullUp, set(0, 8)), 'Körpergewicht × 8');
});
test('search finds the butterfly exercises by their old name', () => {
  assert.ok(matchExercise(exercise('kabelfly'), ['fliegende']));
});
test('an exercise is in one progression only, all push-ups refer to each other', async () => {
  const { PROGRESSIONS, VARIANTS } = await import('../../prototype/js/data/progressions.js'), seen = new Map();
  PROGRESSIONS.forEach((l, n) => l.forEach(i => { const id = i.split('_')[0]; assert.equal(seen.get(id) ?? n, n, id); seen.set(id, n); }));
  const pushUps = allExercises().filter(e => /push-up|liegestütz/i.test(e.n)).map(e => e.id);
  assert.equal(pushUps.length, 10);
  assert.ok(VARIANTS.some(v => pushUps.every(id => v.includes(id))));
});
test('goals: strength keeps to large exercises, a focus moves up, a split leaves only its part', async () => {
  const { bodyPart, todaysParts } = await core('goals'), before = store.state.hist, size = L => L.reduce((a, x) => a + exerciseSize(x), 0) / L.length;
  const I = L => L.map(e => ({ e, sets: Array(4).fill(set(80, 8)) })), late = I(['bank', 'rudern']);
  assert.deepEqual(['bank', 'klimm', 'knie', 'kreuz', 'crunch', 'seit', 'facepull'].filter(id => exercise(id)).map(id => bodyPart(exercise(id))).slice(0, 6), ['push', 'pull', 'legs', 'legs', '', 'push']);
  store.state.hist = [];
  const muscle = recommend([], late, 5);
  settings.ziel = 'kraft';
  assert.ok(size(recommend([], late, 5)) > 1.2 * size(muscle));
  settings.ziel = 'muskel';
  const arms = L => L.findIndex(x => ['curl', 'hammer', 'lhcurl', 'triz', 'trizseil', 'scott', 'skull'].includes(x.id) || x.g == 'Arme');
  const plain = arms(recommend([], late, 12)); settings.fokus = ['arme'];
  const focused = arms(recommend([], late, 12)); settings.fokus = [];
  assert.ok(focused >= 0 && (plain < 0 || focused <= plain));
  settings.split = 'unter';
  assert.ok(recommend([], []).every(x => ['legs', ''].includes(bodyPart(x))));
  settings.split = 'ppl';
  const day = n => new Date(Date.now() - n * 864e5).toLocaleDateString('sv');
  store.state.hist = [['klimm', 9], ['bank', 6], ['knie', 4]].map(([e, n]) => ({ id: e, d: day(n), dur: 1, items: I([e]) }));
  assert.deepEqual(todaysParts([]), ['pull']); // longest ago
  assert.deepEqual(todaysParts(I(['bank'])), ['push']); // the workout decides
  settings.split = 'ganz'; store.state.hist = before;
  assert.equal(todaysParts([]), null);
});
test('stretches: only the time, start with one set, no sets for the muscle', async () => {
  const { kindOf, isStretch } = await core('exercises'), { fields, formatSet } = await core('sets');
  const stretch = exercise('brustd'), hang = exercise('hang');
  assert.deepEqual([stretch, hang, exercise('jeff'), exercise('lauf'), bench].map(kindOf), ['dehn', 'kraft', 'dehn', 'cardio', 'kraft']);
  assert.deepEqual([isStretch(stretch), isStretch(hang), isStretch(exercise('jeff'))], [true, false, false]);
  assert.deepEqual(fields(stretch).map(f => f[0]), ['s', 'sR']);
  assert.deepEqual([workout.firstSets(stretch), workout.firstSets(bench), workout.restFor(stretch)], [1, 3, 0]);
  assert.deepEqual(effort([{ e: 'brustd', sets: [{ k: 'a', s: 30, sR: 30 }], d: '2026-05-01' }]), {});
  assert.equal(formatSet(stretch, { k: 'a', kg: 5, kgR: 5, s: 30, sR: 30 }), '30 s mit 5 kg je Seite'.replace('5 kg', '+5 kg')); // logged before with weight
});
test('cardio: speed as usual for the sport, difficulty only when entered', async () => {
  const { formatPace, formatSet, fields } = await core('sets'), run = { min: 30, km: 5 };
  assert.equal(formatPace(exercise('lauf'), run), '6:00 min/km');
  assert.equal(formatPace(exercise('rad'), { min: 30, km: 12 }), '24 km/h');
  assert.equal(formatPace(exercise('ruderg'), { min: 20, km: 5 }), '2:00 min/500 m');
  assert.equal(formatPace(exercise('schwimm'), { min: 20, km: 1 }), '2:00 min/100 m');
  assert.equal(formatPace(exercise('lauf'), { min: 30, km: 0 }), '');
  assert.equal(formatSet(exercise('lauf'), { ...run, lv: 2.5 }), '30 min, 5 km, 6:00 min/km, 2,5 % Steigung');
  assert.equal(formatSet(exercise('rad'), { min: 30, km: 0, lv: 8 }), '30 min, Stufe 8');
  assert.equal(formatSet(exercise('lauf'), { ...run, hm: 120 }), '30 min, 5 km, 6:00 min/km, 120 Höhenmeter');
  const names = id => fields(exercise(id)).map(f => f[0]);
  assert.deepEqual(['lauf', 'rad', 'ruderg', 'schwimm'].map(names), [['min', 'km', 'hm'], ['min', 'km', 'hm'], ['min', 'km', 'lv'], ['min', 'km']]);
  store.state.climb = { lauf: 'lv' };
  assert.deepEqual(names('lauf'), ['min', 'km', 'lv']);
  const { itemExercise } = await core('sets'), climbed = itemExercise({ e: 'lauf', sets: [{ k: 'a', ...run, hm: 120 }] });
  assert.deepEqual(fields(climbed).map(f => f[0]), ['min', 'km', 'hm']); // an entry keeps what it was logged with
  delete store.state.climb;
});
test('editing an old workout keeps the weight of a stretch and leaves untouched cardio as it was', () => {
  const old = { e: 'brustd', sets: [{ k: 'a', kg: 5, kgR: 5, s: 30, sR: 30 }] }, item = workout.editItem(old);
  item.sets[0].s = 40;
  assert.deepEqual(workout.editSets(item), [{ k: 'a', kg: 5, kgR: 5, s: 40, sR: 30 }]);
  const run = { e: 'lauf', sets: [{ k: 'a', min: 30, km: 5 }] };
  assert.deepEqual(workout.editSets(workout.editItem(run)), run.sets);
});
test('single sets: one entry per day, taking back removes it, no starting point for the next workout', async () => {
  const { addLoose, looseStart, looseText, looseToday, repeatLoose } = await core('loose'), { lastFor } = await core('stats');
  const before = store.state.hist, n = before.length, last = lastFor(pullUp);
  const first = addLoose('klimm', set(0, 8)), second = repeatLoose(0), press = addLoose('curl', { ...set(12, 10), kgR: 12, rR: 10 });
  addLoose('klimm', set(5, 5));
  assert.equal(store.state.hist.length, n + 1);
  assert.deepEqual(looseToday().items.map(looseText), [['8, 8 Wdh.', '+5 kg × 5'], ['12 kg × 10 je Seite']]);
  assert.deepEqual([looseStart(pullUp).kg, looseStart(pullUp).r], [5, 5]);
  assert.deepEqual(lastFor(pullUp), last);
  press.undo(); second.undo();
  assert.deepEqual(looseToday().items.map(i => i.sets.length), [2]);
  first.undo(); addLoose('klimm', set(0, 3)).undo();
  assert.deepEqual(looseToday().items[0].sets, [set(5, 5)]);
  store.state.hist = before;
});
test('single sets tire the muscles but are no workout, an export keeps them', async () => {
  const { addLoose, looseToday } = await core('loose'), { timeRange, weekWorkouts, realWorkouts, weekEffort } = await core('week');
  const before = store.state.hist, w = store.state.w;
  store.state.hist = []; store.state.w = null;
  for (let i = 0; i < 3; i++) addLoose('klimm', set(0, 8));
  assert.deepEqual([weekWorkouts().length, realWorkouts(weekWorkouts()).length, timeRange(1, 0).n], [1, 0, 0]);
  assert.ok(weekEffort().lat.p == 3 && freshness(pullUp, tiredMuscles([{ ...looseToday().items[0], d: daysAgo(0) }])) < 0.5);
  const file = JSON.stringify(store.state), entry = looseToday();
  store.state.hist = [];
  assert.deepEqual(planRestore(file).neu, [entry]);
  store.state.hist = before; store.state.w = w;
});
test('holds: one entry in the list, comes like last time, compared only with the same setting', async () => {
  const { visibleExercises } = await core('exercises'), { lastFor, records } = await core('stats'), { looseText, looseVariant, addLoose, looseToday } = await core('loose');
  const before = store.state.hist, day = (d, e, s) => ({ id: d, d, dur: 40, items: [{ e, sets: [s] }] });
  store.state.hist = [day('2026-05-01', 'liege', set(0, 20)), day('2026-05-03', 'liege~h', set(0, 8, { h: 3 }))];
  assert.equal(visibleExercises().filter(e => e.id.startsWith('liege~') || e.id == 'liege').length, 1);
  assert.equal(workout.likeLastTime('liege'), 'liege~h');
  assert.deepEqual([lastFor(exercise('liege')).sets[0].r, lastFor(exercise('liege~h')).sets[0].r], [20, 8]);
  assert.ok(records([{ e: 'liege~h', sets: [set(0, 9, { h: 3 })] }], store.state.hist, '2026-05-05').some(x => x.old == 8));
  store.state.hist.push(day('2026-05-05', 'liege', set(0, 21)));
  assert.equal(workout.likeLastTime('liege'), 'liege');
  addLoose('liege~h', set(0, 8, { h: 3 })); addLoose('liege~h', set(0, 7, { h: 3 }));
  assert.deepEqual([looseText(looseToday().items[0]), looseVariant('liege'), workout.likeLastTime('liege')], [['8, 7 Wdh.', '3 s halten'], 'liege~h', 'liege']);
  store.state.hist = before;
});
test('muscle groups in volume: share of the best week, untrained is 0', async () => {
  const { groupVolumes, timeRange } = await core('week'), { bestVolumes } = await core('muscle-load');
  const before = store.state.hist, w = store.state.w;
  const day = (n, kg) => ({ id: 'v' + n, d: daysAgo(n), dur: 30, items: [{ e: 'curl', sets: [{ ...set(kg, 10), kgR: kg, rR: 10 }] }] });
  store.state.w = null; store.state.hist = [day(20, 20), day(0, 10)];
  const R = bestVolumes('w'), arms = n => groupVolumes(timeRange(1, n).o, R).find(x => x.g == 'Arme').v;
  assert.ok(arms(2) > 0 && Math.abs(arms(0) / arms(2) - 0.5) < 0.01);
  assert.equal(groupVolumes(timeRange(1, 0).o, R).find(x => x.g == 'Beine').v, 0);
  store.state.hist = before; store.state.w = w;
});
