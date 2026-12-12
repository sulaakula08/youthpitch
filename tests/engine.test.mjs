// Запуск: node tests/engine.test.mjs
import assert from 'node:assert/strict';
import { PAIRS, PATHS, TASKS, COSTS } from '../js/data.js';
import { buildProfile, rankPaths, rankTasks, compareCities, makeCode, checkCode, newSid, tg } from '../js/engine.js';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('✓', name); };

const techFan = buildProfile(PAIRS, ['a', 'b', 'a', 'b', 'b', 'b']);
const carer = buildProfile(PAIRS, ['b', 'a', 'b', 'a', 'b', 'a']);

test('технарь получает веб-разработку первым путём', () => {
  assert.equal(rankPaths(techFan, PATHS)[0].path.id, 'it');
});
test('заботливый получает медицину или образование', () => {
  assert.ok(['med', 'edu'].includes(rankPaths(carer, PATHS)[0].path.id));
});
test('пропущенные ответы не ломают профиль', () => {
  const p = buildProfile(PAIRS, [null, null, null, null, null, null]);
  assert.equal(rankPaths(p, PATHS).length, PATHS.length);
});
test('14-летнему не показываются задачи 15+ и 16+', () => {
  const r = rankTasks(techFan, { age: 14, hours: 3, format: 'any' }, TASKS, PATHS);
  assert.ok(r.length > 0);
  assert.ok(r.every(x => x.task.minAge <= 14));
});
test('фильтр времени и формата', () => {
  const r = rankTasks(carer, { age: 17, hours: 2, format: 'online' }, TASKS, PATHS);
  assert.ok(r.every(x => x.task.hours <= 2 && x.task.format === 'online'));
});
test('у каждой подобранной задачи есть объяснение или она просто подходит', () => {
  const r = rankTasks(techFan, { age: 17, hours: 3, format: 'any' }, TASKS, PATHS);
  assert.ok(r[0].reasons.length > 0);
});
test('сравнение городов: жизнь с семьёй обнуляет аренду дома', () => {
  const c = compareCities(PATHS[0], COSTS.astana, COSTS.almaty, true, 1);
  assert.equal(c.home.rent, 0);
  assert.equal(c.home.left, c.home.salary - c.home.living);
  assert.equal(c.diff, c.home.left - c.other.left);
});
test('код подтверждения проходит проверку и возвращает оценку', () => {
  const code = makeCode('T03', 'AB2CD', 5, true);
  assert.equal(code.length, 6);
  assert.deepEqual(checkCode('T03', 'AB2CD', code), { rating: 5, reinvite: true });
  assert.deepEqual(checkCode('T03', 'AB2CD', code.toLowerCase().split('').join(' ')), { rating: 5, reinvite: true });
});
test('чужой код не подходит: другая задача, другой школьник, подделка оценки', () => {
  const code = makeCode('T03', 'AB2CD', 3, false);
  assert.equal(checkCode('T04', 'AB2CD', code), null);
  assert.equal(checkCode('T03', 'ZZZZZ', code), null);
  assert.equal(checkCode('T03', 'AB2CD', '51' + code.slice(2)), null);
  assert.equal(checkCode('T03', 'AB2CD', ''), null);
});
test('анонимный id: 5 символов без похожих букв', () => {
  for (let i = 0; i < 200; i++) assert.match(newSid(), /^[2-9A-HJ-NP-Z]{5}$/);
});
test('формат тенге', () => {
  assert.equal(tg(350000), '350 000 ₸');
  assert.equal(tg(-12000), '−12 000 ₸');
});
test('данные согласованы: у каждой задачи есть путь', () => {
  for (const t of TASKS) assert.ok(PATHS.find(p => p.id === t.path), t.id);
});
console.log(`\n${n} тестов пройдено`);
