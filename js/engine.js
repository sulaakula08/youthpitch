// Собственная логика продукта. Чистые функции без DOM — покрыты тестами в tests/engine.test.mjs

import { TAGS } from './data.js';

// 1. Профиль интересов из ответов «это или то»
// answers: массив 'a' | 'b' длиной PAIRS.length
export function buildProfile(pairs, answers) {
  const v = Object.fromEntries(TAGS.map(t => [t, 0]));
  answers.forEach((ans, i) => {
    const opt = pairs[i] && pairs[i][ans];
    if (!opt) return;
    for (const [tag, w] of Object.entries(opt.t)) v[tag] += w;
  });
  return v;
}

function norm(v) {
  return Math.sqrt(Object.values(v).reduce((s, x) => s + x * x, 0)) || 1;
}

// Косинусная близость двух векторов тегов, 0..1
export function similarity(a, b) {
  let dot = 0;
  for (const t of TAGS) dot += (a[t] || 0) * (b[t] || 0);
  return dot / (norm(a) * norm(b));
}

// Два главных тега пользователя — для объяснения «почему подобрали»
export function topTags(profile, n = 2) {
  return Object.entries(profile).filter(([, w]) => w > 0)
    .sort((x, y) => y[1] - x[1]).slice(0, n).map(([t]) => t);
}

// 2. Ранжирование карьерных путей города
export function rankPaths(profile, paths) {
  return paths.map(p => ({ path: p, score: similarity(profile, p.tags) }))
    .sort((x, y) => y.score - x.score);
}

// 3. Подбор задач с фильтрами безопасности и объяснением
// user: { age: 14..17, hours: макс. часов, format: 'any'|'online'|'group' }
export function rankTasks(profile, user, tasks, paths) {
  const pathScore = Object.fromEntries(rankPaths(profile, paths).map(r => [r.path.id, r.score]));
  const out = [];
  for (const t of tasks) {
    const reasons = [];
    if (user.age < t.minAge) continue;                       // правовой фильтр: возраст
    if (t.hours > user.hours) continue;                       // фильтр времени
    if (user.format !== 'any' && user.format !== t.format) continue;
    const interest = similarity(profile, t.tags);
    const ps = pathScore[t.path] || 0;
    const score = 0.5 * interest + 0.35 * ps + 0.15 * t.reinvite;
    if (interest >= 0.5) reasons.push('interest');
    if (ps >= 0.5) reasons.push('path');
    if (t.reinvite >= 0.6) reasons.push('reinvite');
    if (t.hours <= 2) reasons.push('short');
    out.push({ task: t, score, reasons });
  }
  return out.sort((x, y) => y.score - x.score);
}

// 4. «Остаться или уехать» — в деньгах, без оценки «правильного» выбора
// withFamily: живёт ли с семьёй в родном городе (аренда = 0)
export function compareCities(path, home, other, withFamily, stepIdx = 1) {
  const base = path.steps[stepIdx].s;
  const calc = (c, isHome) => {
    const salary = Math.round(base * c.salaryK / 1000) * 1000;
    const rent = isHome && withFamily ? 0 : c.rent;
    const left = salary - rent - c.living;
    return { salary, rent, living: c.living, left, openings: Math.round(path.employers * c.openings) };
  };
  const h = calc(home, true), o = calc(other, false);
  return { home: h, other: o, diff: h.left - o.left };
}

// 5. Код подтверждения от работодателя без сервера
// Работодатель открывает ссылку, ставит оценку → получает 6-символьный код → пересылает школьнику.
// Код привязан к задаче и анонимному id сессии. Это защита от случайных опечаток и простого
// угадывания, а не криптография — честно указано в README.
const SALT = 'qadam-v1';
export function fnv1a(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}
const ALPH = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // без 0/O/1/I
function enc(n, len) {
  let s = '';
  for (let i = 0; i < len; i++) { s += ALPH[n % 32]; n = Math.floor(n / 32); }
  return s;
}
export function makeCode(taskId, sid, rating, reinvite) {
  const head = String(rating) + (reinvite ? '1' : '0');
  return head + enc(fnv1a(`${SALT}|${taskId}|${sid}|${head}`), 4);
}
export function checkCode(taskId, sid, raw) {
  const code = String(raw || '').toUpperCase().replace(/[^0-9A-Z]/g, '');
  if (code.length !== 6) return null;
  const rating = Number(code[0]), reinvite = code[1] === '1';
  if (!(rating >= 1 && rating <= 5) || !'01'.includes(code[1])) return null;
  return makeCode(taskId, sid, rating, reinvite) === code ? { rating, reinvite } : null;
}

// Анонимный id сессии: не имя, не телефон
export function newSid(rand = Math.random) {
  let s = '';
  for (let i = 0; i < 5; i++) s += ALPH[Math.floor(rand() * 32)];
  return s;
}

// Форматирование тенге: 350 000 ₸
export function tg(n) {
  const sign = n < 0 ? '−' : '';
  return sign + String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₸';
}
