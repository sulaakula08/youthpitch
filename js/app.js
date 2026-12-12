import { CITY, COSTS, PAIRS, PATHS, TASKS, EMPLOYERS } from './data.js';
import { STR } from './i18n.js';
import { mountIcons, ic } from './icons.js';
import { buildProfile, topTags, rankPaths, rankTasks, compareCities, makeCode, checkCode, newSid, tg } from './engine.js';

// ---------- Состояние (только localStorage, без сервера) ----------
const KEY = 'qadam';
const S = load();
function load() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  return Object.assign({ lang: 'kk', sid: newSid(), quiz: null, tasks: {}, ev: {}, fam: true }, s);
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function ev(name) { S.ev[name] = (S.ev[name] || 0) + 1; save(); }

// ---------- Утилиты ----------
const $ = sel => document.querySelector(sel);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function t(key, vars) {
  let s = (STR[S.lang] && STR[S.lang][key]) || STR.ru[key] || key;
  if (vars) for (const k in vars) s = s.split('{' + k + '}').join(vars[k]);
  return s;
}
const L = obj => (obj && (obj[S.lang] || obj.ru)) || '';
const pathById = id => PATHS.find(p => p.id === id);
const taskById = id => TASKS.find(x => x.id === id);
const baseUrl = () => location.href.split('#')[0];
const wa = (phone, text) => `https://wa.me/${phone || ''}?text=${encodeURIComponent(text)}`;
let toastTimer;
function toast(msg) {
  const el = $('#toast'); el.textContent = msg; el.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('on'), 2200);
}
async function copy(text) {
  try { await navigator.clipboard.writeText(text); }
  catch (e) { const a = document.createElement('textarea'); a.value = text; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); }
  toast(t('copied'));
}
function share(text) {
  if (navigator.share) navigator.share({ text }).catch(() => {});
  else window.open(wa('', text), '_blank');
}

// ---------- Общие куски разметки ----------
function chips(task) {
  return `<span class="chip">${ic('clock')} ${task.hours} ${t('hours')}</span>
    <span class="chip">${task.format === 'online' ? ic('home') + ' ' + t('online') : ic('users') + ' ' + t('group')}</span>
    <span class="chip">${task.minAge}${t('age')}</span>`;
}
function taskCard(r) {
  const x = r.task, p = pathById(x.path), st = S.tasks[x.id];
  return `<a class="card task" href="#/task/${x.id}">
    <div class="task-top">${tile(p)}
      <div><b>${esc(L(x.title))}</b><small>${esc(L(EMPLOYERS[x.emp]))}</small></div>
      ${st ? `<span class="badge st-${st.st}">${t('st_' + st.st)}</span>` : ''}</div>
    <div class="row">${chips(x)}</div>
    ${r.reasons && r.reasons.length ? `<div class="reasons">${r.reasons.map(k => `<span>✓ ${t('r_' + k)}</span>`).join('')}</div>` : ''}
  </a>`;
}
const tile = (p, cls = '') => `<span class="tile t-${p.id} ${cls}">${ic(p.id)}</span>`;
const testBadge = () => CITY.isTestData ? `<span class="test">${t('testData')}</span>` : '';

// ---------- Экраны ----------
const V = {};

V.home = () => `
  <div class="split home-split"><section class="hero">
    <div class="hero-mark"><svg class="mark"><use href="#qmark"/></svg><span>qadam</span><small>қадам · шаг</small></div>
    <div class="city">${ic('pin')} ${esc(L(CITY.name))} ${testBadge()}</div>
    <h1>${t('heroA')}<br><mark>${t('heroB')}</mark><br>${t('heroC')}</h1>
    <p class="lead">${t('heroSub')}</p>
    <ul class="feats"><li><i>${ic('unlock')}</i>${t('f1')}</li><li><i>${ic('signal')}</i>${t('f2')}</li><li><i>${ic('shield')}</i>${t('f3')}</li></ul>
    <a class="btn primary big" href="${S.quiz ? '#/paths' : '#/quiz'}">${t('start')} →</a>
    <a class="btn ghost" href="#/biz">${t('iAmEmployer')}</a>
  </section>
  <aside class="hero-side" aria-hidden="true">${demoPass()}</aside></div>
  <ol class="how">${[1, 2, 3].map(i => `<li><b>${i}</b><span>${t('how' + i)}</span></li>`).join('')}</ol>
  <div class="ornament" aria-hidden="true"></div>`;
function demoPass() {
  const demo = [['T01', 5, true], ['T04', 4, false], ['T07', 5, true]].filter(d => taskById(d[0]));
  return `<div class="passport demo">
    <div class="pass-head"><div><small>${t('yourId')}</small><b class="sid">Q-7KX2M</b></div><svg class="mark big"><use href="#qmark"/></svg></div>
    <svg class="watermark"><use href="#qring"/></svg>
    <h2 class="title">${t('passport')}</h2><p class="muted">${t('demoSub')}</p>
    <div class="stamps">${demo.map(([id, r, a]) => stamp(taskById(id), { st: 'done', rating: r, reinvite: a })).join('')}</div>
    <span class="demo-tag">${t('demo')}</span></div>`;
}

// Квиз: шаги 0 возраст, 1 время, 2 формат, 3.. пары
let Q = null;
V.quiz = () => {
  if (!Q) Q = { i: 0, age: null, hours: null, format: null, answers: [] };
  const total = 3 + PAIRS.length, pct = Math.round(Q.i / total * 100);
  let body;
  if (Q.i === 0) body = `<h2>${t('qAge')}</h2><p class="muted">${t('qAgeHint')}</p>
      <div class="grid4">${[14, 15, 16, 17].map(a => `<button class="opt big" data-act="age" data-v="${a}">${a}</button>`).join('')}</div>`;
  else if (Q.i === 1) body = `<h2>${t('qHours')}</h2><div class="stack">
      <button class="opt" data-act="hours" data-v="2">${ic('clock', 'lg')} ${t('h2')}</button>
      <button class="opt" data-act="hours" data-v="3">${ic('hourglass', 'lg')} ${t('h3')}</button></div>`;
  else if (Q.i === 2) body = `<h2>${t('qFormat')}</h2><div class="stack">
      <button class="opt" data-act="format" data-v="online">${ic('home', 'lg')} ${t('fmOnline')}</button>
      <button class="opt" data-act="format" data-v="group">${ic('users', 'lg')} ${t('fmGroup')}</button>
      <button class="opt" data-act="format" data-v="any">${ic('any', 'lg')} ${t('fmAny')}</button></div>`;
  else {
    const pr = PAIRS[Q.i - 3];
    body = `<h2>${t('qPair')}</h2><div class="pair">
      <button class="opt pick" data-act="pair" data-v="a"><span class="e">${ic(pr.a.i)}</span>${esc(L(pr.a))}</button>
      <span class="or">/</span>
      <button class="opt pick" data-act="pair" data-v="b"><span class="e">${ic(pr.b.i)}</span>${esc(L(pr.b))}</button></div>
      <button class="link" data-act="pair" data-v="">${t('skip')}</button>`;
  }
  return `<div class="quiz narrow">
    <div class="qhead">${Q.i > 0 ? `<button class="link" data-act="qback">← ${t('back')}</button>` : '<span></span>'}
      <span class="muted">${t('step')} ${Q.i + 1}/${total}</span></div>
    <div class="progress"><i style="width:${pct}%"></i></div>${body}</div>`;
};
function quizAnswer(act, v) {
  if (act === 'age') Q.age = +v;
  if (act === 'hours') Q.hours = +v;
  if (act === 'format') Q.format = v;
  if (act === 'pair') Q.answers[Q.i - 3] = v || null;
  Q.i++;
  if (Q.i >= 3 + PAIRS.length) {
    S.quiz = { age: Q.age, hours: Q.hours, format: Q.format, answers: Q.answers };
    Q = null; ev('quiz'); save(); go('#/paths');
  } else transition('fwd', render);
}

function profile() { return buildProfile(PAIRS, S.quiz.answers); }

V.paths = () => {
  if (!S.quiz) return V.quiz();
  const prof = profile(), ranked = rankPaths(prof, PATHS).slice(0, 3);
  const tasks = rankTasks(prof, S.quiz, TASKS, PATHS).slice(0, 5);
  const tags = topTags(prof).map(x => `<b>${t('tag_' + x)}</b>`).join(', ');
  return `<h2 class="h">${t('yourPaths')} <span class="muted">${esc(L(CITY.name))}</span></h2>
    ${tags ? `<p class="muted">${t('because')} ${tags}</p>` : ''}
    <div class="paths">${ranked.map((r, i) => {
      const p = r.path, pc = Math.round(r.score * 100);
      return `<a class="card path ${i === 0 ? 'first' : ''}" href="#/path/${p.id}">
        <div class="path-top">${tile(p, 'big')}<div><b>${esc(L(p.name))}</b>
          <small>${p.employers} ${t('orgs')}</small></div><span class="pct">${pc}%</span></div>
        <div class="money"><span>${t('from')}<b>${tg(p.steps[0].s)}</b></span><span class="arrow">→</span><span>${t('to')}<b>${tg(p.steps[2].s)}</b></span></div>
        <div class="meter"><i style="width:${pc}%"></i></div></a>`;
    }).join('')}</div>
    <h2 class="h">${t('tasksForYou')}</h2>
    <div class="tasks">${tasks.length ? tasks.map(taskCard).join('') : `<p class="card muted">${t('noTasks')}</p>`}</div>
    <button class="btn ghost" data-act="retake">${ic('refresh')} ${t('retake')}</button>
    ${testNote()}`;
};
const testNote = () => CITY.isTestData ? `<p class="note">${ic('warn')} ${t('cmpNote')}</p>` : '';

V.path = id => {
  const p = pathById(id); if (!p) return V.paths();
  const prof = S.quiz ? profile() : p.tags;
  const tasks = rankTasks(prof, S.quiz || { age: 17, hours: 9, format: 'any' }, TASKS.filter(x => x.path === id), PATHS);
  return `<a class="link" href="#/paths">← ${t('navPaths')}</a>
    <h1 class="title">${tile(p, 'big vt-hero')} ${esc(L(p.name))}</h1>
    <p class="muted">${p.employers} ${t('orgs')} · ${esc(L(CITY.name))} ${testBadge()}</p>
    <div class="split"><div>
    <h3>${t('ladder')}</h3>
    <ol class="ladder">${p.steps.slice().reverse().map((s, i) => `<li class="l${2 - i}">
      <span class="lvl">${t('lv' + (2 - i))}</span><b>${esc(L(s))}</b><span class="sal">${tg(s.s)}</span></li>`).join('')}</ol>
    <p class="muted small">${t('yearsToMid', { n: p.yearsToMid })}</p>
    <div class="card soft"><b>${ic('cap')} ${t('study')}</b><p>${esc(L(p.study))}</p></div>
    <a class="btn accent" href="#/compare/${p.id}">${ic('scale')} ${t('compareBtn')}</a>
    </div><div>
    <h3>${t('pathTasks')}</h3>
    ${tasks.length ? tasks.map(taskCard).join('') : `<p class="card muted">${t('noTasks')}</p>`}</div></div>`;
};

let LV = 1;
V.compare = id => {
  const p = pathById(id); if (!p) return V.paths();
  const home = COSTS[CITY.id], other = COSTS[CITY.compareWith];
  const c = compareCities(p, home, other, S.fam, LV);
  const max = Math.max(c.home.salary, c.other.salary);
  const col = (name, d) => `<div class="col">
    <h4>${esc(L(name))}</h4>
    <div class="bar"><i class="sal" style="height:${d.salary / max * 100}%"></i><i class="lft ${d.left < 0 ? 'neg' : ''}" style="height:${Math.max(0, d.left) / max * 100}%"></i></div>
    <dl><dt>${t('salary')}</dt><dd>${tg(d.salary)}</dd><dt>${t('rent')}</dt><dd>−${tg(d.rent)}</dd>
    <dt>${t('living')}</dt><dd>−${tg(d.living)}</dd><dt class="em">${t('left')}</dt><dd class="em">${tg(d.left)}</dd>
    <dt>${t('vacancies')}</dt><dd>${d.openings}</dd></dl></div>`;
  const verdict = Math.abs(c.diff) < 15000 ? t('cmpEqual')
    : t('cmpMore', { c: L(c.diff > 0 ? home.name : other.name), n: tg(Math.abs(c.diff)) });
  return `<div class="narrow"><a class="link" href="#/path/${p.id}">← ${esc(L(p.name))}</a>
    <h1 class="title">${ic('scale', 'xl')} ${t('cmpTitle')}</h1>
    <p class="muted">${t('cmpSub')}</p>
    <div class="seg">${[0, 1, 2].map(i => `<button class="${i === LV ? 'on' : ''}" data-act="lv" data-v="${i}">${t('lv' + i)}</button>`).join('')}</div>
    <label class="toggle"><input type="checkbox" data-act="fam" ${S.fam ? 'checked' : ''}><span></span>${t('withFamily')}</label>
    <div class="cmp">${col(home.name, c.home)}${col(other.name, c.other)}</div>
    <div class="verdict">${verdict}</div>
    ${testNote()}</div>`;
};

V.task = id => {
  const x = taskById(id); if (!x) return V.paths();
  const e = EMPLOYERS[x.emp], p = pathById(x.path), st = S.tasks[id];
  let action;
  if (!st) action = `<button class="btn primary big" data-act="take" data-v="${id}">${ic('plus')} ${t('take')}</button>`;
  else if (st.st === 'done') action = stamp(x, st, true);
  else action = `<div class="card soft"><b>${ic('check')} ${t('taken')}</b>
      <a class="btn wa big" data-act="send" data-v="${id}" href="${wa(e.phone, msgFor(x))}" target="_blank" rel="noopener">${ic('chat')} ${t('send')}</a>
      <p class="small muted">${t('sendHint')}</p>
      <button class="link" data-act="copymsg" data-v="${id}">${t('copyText')}</button></div>
      ${st.st === 'sent' ? `<div class="card code"><b>${t('enterCode')}</b><p class="small muted">${t('codeHint')}</p>
        <div class="row"><input id="code" maxlength="7" autocomplete="off" autocapitalize="characters" placeholder="5 1 _ _ _ _" inputmode="text">
        <button class="btn primary" data-act="code" data-v="${id}">${t('check')}</button></div></div>` : ''}`;
  return `<a class="link" href="javascript:history.back()">← ${t('back')}</a>
    <h1 class="title">${esc(L(x.title))}</h1>
    <p class="emp">${e.verified ? `<span class="ok">${ic('check')}</span>` : `<span class="warn">${ic('warn')}</span>`} ${esc(L(e))}</p>
    <div class="row">${chips(x)}</div>
    <div class="split"><div><dl class="spec">
      <dt>${t('whatDo')}</dt><dd>${esc(L(x.todo))}</dd>
      <dt>${t('whatSend')}</dt><dd>${esc(L(x.result))}</dd>
      <dt>${t('skill')}</dt><dd>${esc(L(x.skill))}</dd>
      <dt>${t('leadsTo')}</dt><dd><a href="#/path/${p.id}">${ic(p.id)} ${esc(L(p.name))}: ${tg(p.steps[0].s)} → ${tg(p.steps[2].s)}</a></dd>
    </dl></div><div class="side">
    <div class="card safety"><b>${ic('shield')} ${t('safety')}</b><ul>
      <li>${e.verified ? t('s1') : ic('warn') + ' ' + t('s1no')}</li><li>${t('s2')}</li>
      <li>${t('s3', { c: esc(L(e.contact)) })}</li><li>${t('s4')}</li></ul>
      <a class="link small" target="_blank" rel="noopener" href="${wa(CITY.moderatorPhone, 'Qadam ' + x.id + ' ' + S.sid + ': ')}">${t('report')}</a></div>
    ${action}
    <button class="btn ghost" data-act="parents" data-v="${id}">${ic('users')} ${t('askParents')}</button></div></div>`;
};
function msgFor(x) {
  const u = `${baseUrl()}#/confirm?t=${x.id}&s=${S.sid}`;
  return t('msgTask', { s: S.sid, t: L(x.title), id: x.id, u });
}
function stamp(x, st, big) {
  const e = EMPLOYERS[x.emp];
  return `<div class="stamp ${big ? 'big' : ''} st-${st.st}">
    <div class="ring">${ic(x.path)}</div>
    <div><b>${esc(L(x.title))}</b><small>${esc(L(e))}</small>
    <span class="badge st-${st.st}">${t('st_' + st.st)}${st.rating ? ' · ' + '★'.repeat(st.rating) : ''}</span>
    ${st.reinvite ? `<span class="badge again">↻ ${t('reinv')}</span>` : ''}</div></div>`;
}

V.pass = () => {
  const ids = Object.keys(S.tasks);
  const done = ids.filter(id => S.tasks[id].st === 'done').length;
  return `<div class="passport">
    <div class="pass-head"><div><small>${t('yourId')}</small><b class="sid">Q-${S.sid}</b></div><svg class="mark big"><use href="#qmark"/></svg></div>
    <svg class="watermark" aria-hidden="true"><use href="#qring"/></svg>
    <h1 class="title">${t('passport')}</h1>
    <p class="muted">${t('passStats', { a: ids.length, b: done })}</p>
    ${ids.length ? `<div class="stamps">${ids.map(id => `<a href="#/task/${id}">${stamp(taskById(id), S.tasks[id])}</a>`).join('')}</div>
      <button class="btn accent" data-act="sharepass">${ic('share')} ${t('sharePass')}</button>`
      : `<div class="card empty">${ic('passport', 'xl')}<p>${t('emptyPass')}</p><a class="btn primary" href="#/paths">${t('navPaths')} →</a></div>`}
  </div>`;
};

// Форма работодателя
const BZ = { org: '', contact: '', phone: '', path: 'it', title: '', todo: '', result: '', hours: 2, age: 14, format: 'online', c: [false, false, false, false] };
V.biz = () => {
  const f = (k, type = 'text') => `<label class="fld"><span>${t('b' + k[0].toUpperCase() + k.slice(1))}</span>
    ${type === 'area' ? `<textarea data-bz="${k}" rows="2">${esc(BZ[k])}</textarea>` : `<input data-bz="${k}" type="${type}" value="${esc(BZ[k])}">`}</label>`;
  return `<h1 class="title">${ic('shop', 'xl')} ${t('bizTitle')}</h1><p class="muted">${t('bizSub')}</p>
    <div class="split biz"><div class="form">${f('org')}${f('contact')}${f('phone', 'tel')}
      <label class="fld"><span>${t('bPath')}</span><select data-bz="path">${PATHS.map(p => `<option value="${p.id}" ${BZ.path === p.id ? 'selected' : ''}>${esc(L(p.name))}</option>`).join('')}</select></label>
      ${f('title')}${f('todo', 'area')}${f('result', 'area')}
      <div class="row3">
        <label class="fld"><span>${t('bHours')}</span><select data-bz="hours">${[1, 2, 3].map(h => `<option ${BZ.hours == h ? 'selected' : ''}>${h}</option>`).join('')}</select></label>
        <label class="fld"><span>${t('bAge')}</span><select data-bz="age">${[14, 15, 16].map(h => `<option ${BZ.age == h ? 'selected' : ''}>${h}</option>`).join('')}</select></label>
        <label class="fld"><span>${t('bFormat')}</span><select data-bz="format"><option value="online" ${BZ.format === 'online' ? 'selected' : ''}>${t('online')}</option><option value="group" ${BZ.format === 'group' ? 'selected' : ''}>${t('group')}</option></select></label>
      </div>
      <fieldset class="checks"><legend>${ic('shield')} ${t('bCheck')}</legend>
        ${[1, 2, 3, 4].map(i => `<label><input type="checkbox" data-bzc="${i - 1}" ${BZ.c[i - 1] ? 'checked' : ''}> ${t('c' + i)}</label>`).join('')}</fieldset>
    </div>
    <div id="bzout" class="side">${bizOut()}</div></div>`;
};
function bizValid() { return BZ.org && BZ.contact && BZ.phone.replace(/\D/g, '').length >= 10 && BZ.title && BZ.todo && BZ.result && BZ.c.every(Boolean); }
function bizOut() {
  const p = pathById(BZ.path);
  const preview = `<h3>${t('bPreview')}</h3><div class="card task"><div class="task-top">${tile(p)}
    <div><b>${esc(BZ.title || '…')}</b><small>${esc(BZ.org || '…')}</small></div></div>
    <div class="row">${chips({ hours: BZ.hours, format: BZ.format, minAge: BZ.age })}</div></div>`;
  if (!bizValid()) return preview + `<p class="note">${t('bNeed')}</p>`;
  const txt = `Qadam: новая задача\n${JSON.stringify({ org: BZ.org, contact: BZ.contact, phone: BZ.phone, path: BZ.path, title: BZ.title, todo: BZ.todo, result: BZ.result, hours: +BZ.hours, minAge: +BZ.age, format: BZ.format, safety: 'all4' })}`;
  return preview + `<a class="btn wa big" target="_blank" rel="noopener" href="${wa(CITY.moderatorPhone, txt)}">${ic('chat')} ${t('bSend')}</a>`;
}

// Экран подтверждения для работодателя
const CF = { r: 0, again: null, code: '' };
V.confirm = q => {
  const x = taskById(q.t), sid = (q.s || '').replace(/[^0-9A-Z]/g, '');
  if (!x || sid.length !== 5) return `<div class="card">${t('cfBad')}</div>`;
  if (CF.code) return `<h1 class="title">${ic('check', 'xl')} ${t('cfThanks')}</h1><p><b>${t('cfCode')}</b></p>
    <div class="bigcode" data-act="copycode">${CF.code}</div>
    <button class="btn primary big" data-act="copycode">${t('copyText')}</button>
    <p class="muted small">${t('cfWhy')}</p>
    <a class="btn ghost" href="#/biz">${ic('shop')} ${t('cfMore')}</a>`;
  return `<h1 class="title">${t('cfTitle')}</h1>
    <p class="muted">${t('cfSub', { s: 'Q-' + sid })}</p>
    <div class="card"><b>${esc(L(x.title))}</b><small class="block">${esc(L(x.result))}</small></div>
    <h3>${t('cfRate')}</h3>
    <div class="stars">${[1, 2, 3, 4, 5].map(i => `<button data-act="star" data-v="${i}" class="${i <= CF.r ? 'on' : ''}" aria-label="${i}"><svg viewBox="0 0 24 24" class="ic"><path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8Z" fill="currentColor" stroke="#1F1A14" stroke-width="1.6" stroke-linejoin="round"/></svg></button>`).join('')}</div>
    <h3>${t('cfAgain')}</h3>
    <div class="seg"><button class="${CF.again === true ? 'on' : ''}" data-act="again" data-v="1">${t('yes')}</button>
      <button class="${CF.again === false ? 'on' : ''}" data-act="again" data-v="0">${t('no')}</button></div>
    <button class="btn primary big" data-act="getcode" data-t="${x.id}" data-s="${sid}" ${CF.r && CF.again !== null ? '' : 'disabled'}>${t('cfGet')}</button>`;
};

V.stats = () => {
  const keys = ['quiz', 'view', 'take', 'send', 'done', 'again'];
  const max = Math.max(1, ...keys.map(k => S.ev[k] || 0));
  return `<h1 class="title">${ic('chart', 'xl')} ${t('statsTitle')}</h1>
    <div class="funnel">${keys.map(k => `<div><span>${t('ev_' + k)}</span><i style="width:${(S.ev[k] || 0) / max * 100}%"></i><b>${S.ev[k] || 0}</b></div>`).join('')}</div>
    <p class="muted small">sid Q-${S.sid} · ${esc(JSON.stringify(S.quiz))}</p>
    <button class="btn ghost" data-act="reset">${t('reset')}</button>`;
};

// ---------- Роутер ----------
function parse() {
  const h = location.hash.slice(1) || '/';
  const [path, qs] = h.split('?');
  const parts = path.split('/').filter(Boolean);
  const q = Object.fromEntries(new URLSearchParams(qs || ''));
  return { name: parts[0] || 'home', arg: parts[1], q };
}
function go(h) { if (location.hash === h) render(); else location.hash = h; }
function render() {
  const r = parse();
  const view = V[r.name] || V.home;
  $('#app').innerHTML = r.name === 'confirm' ? `<div class="narrow">${view(r.q)}</div>` : view(r.arg);
  document.body.dataset.view = r.name;
  document.documentElement.lang = S.lang === 'kk' ? 'kk' : 'ru';
  $('#lang').textContent = t('otherLang');
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('on', a.dataset.r === r.name || (a.dataset.r === 'paths' && ['path', 'compare', 'task', 'quiz'].includes(r.name))));
  document.querySelectorAll('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
  document.body.classList.toggle('home', r.name === 'home');
  document.body.classList.toggle('nonav', r.name === 'confirm' || r.name === 'quiz');
}
// ---------- Переходы между экранами ----------
// Глубина экрана задаёт направление: вглубь — слайд вправо, назад — влево, между вкладками — по их порядку.
const DEPTH = { home: 0, quiz: 1, paths: 1, pass: 1, biz: 1, stats: 1, confirm: 1, path: 2, compare: 3, task: 3 };
const TABS = ['paths', 'pass', 'biz'];
const tabOf = n => ['path', 'compare', 'task', 'quiz'].includes(n) ? 'paths' : n;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let prevRoute = null;
function direction(r) {
  if (!prevRoute) return 'none';
  const a = DEPTH[prevRoute] ?? 1, b = DEPTH[r] ?? 1;
  if (b !== a) return b > a ? 'fwd' : 'back';
  const i = TABS.indexOf(tabOf(prevRoute)), j = TABS.indexOf(tabOf(r));
  if (i >= 0 && j >= 0 && i !== j) return j > i ? 'fwd' : 'back';
  return 'fade';
}
function transition(dir, update) {
  if (dir === 'none' || calm()) return update();
  document.documentElement.dataset.dir = dir;
  if (document.startViewTransition) {
    const vt = document.startViewTransition(update); // при быстрых нажатиях браузер пропускает прошлый переход — это норма
    vt.ready.catch(() => {}); vt.finished.catch(() => {}); vt.updateCallbackDone.catch(() => {});
    return;
  }
  update(); // фолбэк для браузеров без View Transitions: CSS-анимация входа
  const app = $('#app'); app.classList.remove('enter'); void app.offsetWidth; app.classList.add('enter');
}
// Плитка направления «перелетает» из карточки в заголовок экрана профессии
document.addEventListener('click', e => {
  const tl = e.target.closest('a.card.path')?.querySelector('.tile');
  if (tl) tl.style.viewTransitionName = 'hero-tile';
}, true);

let lastView = '';
window.addEventListener('hashchange', () => {
  const r = parse();
  if (r.name === 'task' && lastView !== location.hash) ev('view');
  if (r.name !== 'confirm') { CF.r = 0; CF.again = null; CF.code = ''; }
  lastView = location.hash;
  const dir = direction(r.name); prevRoute = r.name;
  transition(dir, () => { render(); window.scrollTo(0, 0); });
});

// ---------- События (делегирование) ----------
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const act = el.dataset.act, v = el.dataset.v;
  if (['age', 'hours', 'format', 'pair'].includes(act)) return quizAnswer(act, v);
  switch (act) {
    case 'qback': Q.i = Math.max(0, Q.i - 1); transition('back', render); break;
    case 'retake': S.quiz = null; save(); go('#/quiz'); break;
    case 'lv': LV = +v; render(); break;
    case 'take': S.tasks[v] = { st: 'taken', ts: Date.now() }; ev('take'); render(); break;
    case 'send': // ссылка откроет WhatsApp; фиксируем действие
      if (S.tasks[v].st === 'taken') { S.tasks[v].st = 'sent'; ev('send'); }
      setTimeout(render, 300); break;
    case 'copymsg': copy(msgFor(taskById(v))); if (S.tasks[v].st === 'taken') { S.tasks[v].st = 'sent'; ev('send'); render(); } break;
    case 'code': {
      const res = checkCode(v, S.sid, $('#code').value);
      if (!res) { toast(t('badCode')); $('#code').classList.add('shake'); setTimeout(() => $('#code') && $('#code').classList.remove('shake'), 500); break; }
      Object.assign(S.tasks[v], { st: 'done', rating: res.rating, reinvite: res.reinvite });
      ev('done'); if (res.reinvite) ev('again');
      render(); toast(t('stampOk')); break;
    }
    case 'parents': {
      const x = taskById(v), p = pathById(x.path), em = EMPLOYERS[x.emp];
      share(t('msgParents', { t: L(x.title), e: L(em), h: x.hours, f: x.format === 'online' ? t('online') : t('group'), c: L(em.contact), p: L(p.name), s1: tg(p.steps[0].s), s2: tg(p.steps[1].s) }));
      break;
    }
    case 'sharepass': {
      const lines = Object.keys(S.tasks).map(id => {
        const x = taskById(id), st = S.tasks[id];
        return `• ${L(x.title)} — ${L(EMPLOYERS[x.emp])} — ${t('st_' + st.st)}${st.rating ? ' ' + '★'.repeat(st.rating) : ''}`;
      }).join('\n');
      share(t('msgPass', { s: 'Q-' + S.sid, l: lines })); break;
    }
    case 'star': CF.r = +v; render(); break;
    case 'again': CF.again = v === '1'; render(); break;
    case 'getcode': CF.code = makeCode(el.dataset.t, el.dataset.s, CF.r, CF.again); render(); break;
    case 'copycode': copy(CF.code); break;
    case 'reset': if (confirm('OK?')) { localStorage.removeItem(KEY); location.hash = '#/'; location.reload(); } break;
  }
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.act === 'fam') { S.fam = el.checked; save(); render(); }
  if (el.dataset.bz) { BZ[el.dataset.bz] = el.value; $('#bzout').innerHTML = bizOut(); }
  if (el.dataset.bzc) { BZ.c[+el.dataset.bzc] = el.checked; $('#bzout').innerHTML = bizOut(); }
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.bz) { BZ[el.dataset.bz] = el.value; $('#bzout').innerHTML = bizOut(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'code') { const b = document.querySelector('[data-act="code"]'); b && b.click(); } });
$('#lang').addEventListener('click', () => { S.lang = S.lang === 'kk' ? 'ru' : 'kk'; save(); render(); });

// Офлайн-индикатор
function net() { document.body.classList.toggle('off', !navigator.onLine); }
window.addEventListener('online', net); window.addEventListener('offline', net); net();

mountIcons(); save(); render(); prevRoute = parse().name;
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  // Вышла новая версия — один раз перезагрузить страницу, чтобы не показывать устаревшую
  if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
}
