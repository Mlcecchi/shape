'use strict';
/* =========================================================
   Shape — 3 treinos por semana
   Status: 0 = gordo, 1 = normal, 2 = forte
   Semana = segunda a domingo (vale mesmo atravessando o mês)
   ========================================================= */

const STORE = 'shape.v1';
const GOAL = 3;
const WD = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'];
const MONTHS = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const qs = new URLSearchParams(location.search);
const OVR = qs.get('d');               // ?d=AAAA-MM-DD simula outra data (teste)

/* ---------- datas (sempre meio-dia local, sem fuso) ---------- */
const dt = (y, m, d) => new Date(y, m, d, 12);
const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = k => { const [y, m, d] = k.split('-').map(Number); return dt(y, m - 1, d); };
const addDays = (d, n) => dt(d.getFullYear(), d.getMonth(), d.getDate() + n);
const wdIdx = d => (d.getDay() + 6) % 7;               // 0 = segunda
const monday = d => addDays(d, -wdIdx(d));
function today() {
  if (OVR && /^\d{4}-\d{2}-\d{2}$/.test(OVR)) return parse(OVR);
  const n = new Date(); return dt(n.getFullYear(), n.getMonth(), n.getDate());
}
const fmt = d => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;

/* ---------- estado ---------- */
let storageOk = true;
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE));
    if (s && s.log) return s;
  } catch (e) { storageOk = false; }
  return { startDate: key(today()), log: {}, lastLevel: null, sound: true, inProgress: null };
}
let S = load();
function save() {
  try { localStorage.setItem(STORE, JSON.stringify(S)); storageOk = true; } catch (e) { storageOk = false; }
}

/* ---------- regra de status ---------- */
function weekCount(mon) {
  let c = 0;
  for (let i = 0; i < 7; i++) if (S.log[key(addDays(mon, i))]) c++;
  return c;
}
function effStart() {
  let s = S.startDate;
  for (const k in S.log) if (k < s) s = k;
  return s;
}
function computeStatus(t = today()) {
  const start = parse(effStart());
  const sMon = monday(start), cMon = monday(t);
  // Semana de estreia sem penalidade se começou tarde demais (qui+) para fazer 3 em dias úteis.
  const grace = (5 - wdIdx(start)) < GOAL;
  let level = 1;
  for (let m = sMon; m < cMon; m = addDays(m, 7)) {
    const c = weekCount(m);
    if (c >= GOAL) level = Math.min(level + 1, 2);
    else if (!(grace && +m === +sMon)) level = 0;
  }
  const prev = level;
  const c = weekCount(cMon);
  const wd = wdIdx(t);
  const trainedToday = !!S.log[key(t)];
  const remaining = wd <= 4 ? (5 - wd) - (trainedToday ? 1 : 0) : 0;        // dias úteis que ainda dá
  const leftAll = (7 - wd) - (trainedToday ? 1 : 0);                         // contando fim de semana
  const g = grace && +cMon === +sMon;
  let display = prev, state = 'ontrack';
  if (c >= GOAL) { display = Math.min(prev + 1, 2); state = 'done'; }
  else if (c + remaining < GOAL && !g) { display = 0; state = 'failing'; }
  else if (g && c + remaining < GOAL) state = 'grace';
  return { prev, display, c, remaining, leftAll, state, trainedToday };
}
function hintText(st) {
  const need = GOAL - st.c, pl = n => n === 1 ? '' : 's';
  const nxt = Math.min(st.prev + 1, 2);
  const goalTxt = nxt > st.prev ? `virar <b>${LEVELS[nxt].name.toUpperCase()}</b>` : 'manter o <b>FORTE</b>';
  if (st.state === 'done') {
    return st.display > st.prev ? `Semana batida! Você subiu para <b>${LEVELS[st.display].name.toUpperCase()}</b>.`
      : st.display === 2 ? 'Semana batida! <b>FORTE</b> mantido. Fera.' : 'Semana batida!';
  }
  if (st.state === 'grace') return `Semana de estreia: sem penalidade. Faça ${need} treino${pl(need)} para ${goalTxt}.`;
  if (st.state === 'failing') {
    return need <= st.leftAll
      ? `Não fecha mais até sexta. Faltam ${need}: treine no fim de semana para sair do <b>GORDO</b>.`
      : 'Semana perdida. Segunda é dia de virar o jogo.';
  }
  let s = `Faltam ${need} treino${pl(need)} para ${goalTxt}.`;
  if (need === st.remaining) s += ` Sem folga: ${st.remaining} dia${pl(st.remaining)} út${st.remaining === 1 ? 'il' : 'eis'} restando.`;
  return s;
}
function suggestWorkout() {
  const c = weekCount(monday(today())) - (S.log[key(today())] ? 1 : 0);
  return ['A', 'B', 'C'][((c % 3) + 3) % 3];
}

/* ---------- som (WebAudio, sem arquivos) ---------- */
let AC = null;
function ac() {
  if (!S.sound) return null;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
  } catch (e) { return null; }
  return AC;
}
function tone(f1, f2, dur, type = 'square', vol = .08, delay = 0) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + delay;
  o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + .05);
}
const sfx = {
  tick: () => tone(1400, 1400, .05, 'triangle', .06),
  beep: () => tone(700, 700, .12, 'square', .07),
  go: () => { tone(220, 880, .4, 'sawtooth', .1); tone(330, 1320, .4, 'square', .04, .05); },
  whoosh: () => tone(900, 200, .25, 'sawtooth', .04),
  charge: () => tone(110, 880, 1.25, 'sawtooth', .07),
  up: () => { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, f, .22, 'square', .06, i * .07)); tone(200, 1600, .5, 'sawtooth', .05); },
  down: () => { tone(500, 70, 1.1, 'sawtooth', .09); [392, 370, 349, 330].forEach((f, i) => tone(f, f * .97, .3, 'triangle', .07, .2 + i * .25)); },
  win: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, f, .25, 'square', .06, i * .09))
};

/* ---------- utilidades de UI ---------- */
const $ = (s, el = document) => el.querySelector(s);
const app = $('#app'), fx = $('#fx');
function el(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
function burst(parent, color, n = 40, spread = [120, 420]) {
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i'); p.className = 'p';
    p.style.setProperty('--a', `${Math.random() * 360}deg`);
    p.style.setProperty('--d', `${spread[0] + Math.random() * (spread[1] - spread[0])}px`);
    p.style.setProperty('--dur', `${.7 + Math.random() * .8}s`);
    p.style.setProperty('--pc', Math.random() < .3 ? '#fff' : color);
    const s = 4 + Math.random() * 9; p.style.width = p.style.height = s + 'px';
    parent.appendChild(p); setTimeout(() => p.remove(), 1700);
  }
}
function drips(parent, color, n = 26) {
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i'); p.className = 'p drop';
    p.style.left = `${10 + Math.random() * 80}%`; p.style.top = `${Math.random() * 30}%`;
    p.style.setProperty('--dx', `${(Math.random() - .5) * 60}px`);
    p.style.setProperty('--dur', `${1 + Math.random()}s`); p.style.setProperty('--pc', color);
    p.style.animationDelay = `${Math.random() * .5}s`;
    const s = 6 + Math.random() * 8; p.style.width = p.style.height = s + 'px';
    parent.appendChild(p); setTimeout(() => p.remove(), 2600);
  }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* =========================================================
   TRANSFORMAÇÃO DE STATUS — toda subida e descida
   ========================================================= */
let tfBusy = false;
function playTransform(from, to) {
  return new Promise(async resolve => {
    tfBusy = true;
    const up = to > from, A = LEVELS[from], B = LEVELS[to];
    const lines = up
      ? { k: 'Power up', s: to === 2 ? 'Modo fera desbloqueado. Agora segura!' : 'Saiu do modo coxinha. Bora pro FORTE!' }
      : { k: 'Xiii…', s: from === 2 ? 'A fera virou frango. 3 treinos na semana te trazem de volta.' : 'A coxinha venceu dessa vez. 3 treinos e você volta.' };
    const node = el(`
      <div class="tf ${up ? 'up' : 'down'}" style="--to:${B.color}; --wc:${B.color}">
        <div class="rays"></div>
        <div class="from">${A.name} → ${B.name}</div>
        <div class="stage"><img class="old" src="${A.img}" alt=""><img class="new" src="${B.img}" alt=""></div>
        <div class="label"><div class="k">${lines.k}</div><div class="big hl">${B.name}</div><div class="s">${lines.s}</div></div>
        <div class="flash"></div>
        <div class="tap">toque para continuar</div>
      </div>`);
    fx.appendChild(node);
    up ? sfx.charge() : sfx.whoosh();
    await sleep(1300);
    node.classList.add('phase2', 'shake');
    up ? sfx.up() : sfx.down();
    if (up) { burst(node, B.color, 60, [140, 520]); setTimeout(() => burst(node, '#fff', 24, [80, 300]), 250); }
    else drips(node, B.color, 30);
    await sleep(1500);
    const close = () => {
      node.style.transition = 'opacity .35s'; node.style.opacity = '0';
      setTimeout(() => { node.remove(); tfBusy = false; resolve(); }, 350);
    };
    node.addEventListener('click', close, { once: true });
    setTimeout(() => node.isConnected && close(), 6000);
  });
}
// Garante a animação sempre que o status mudou desde a última vez que foi mostrado.
async function syncLevel() {
  const st = computeStatus();
  if (S.lastLevel === null || S.lastLevel === undefined) { S.lastLevel = st.display; save(); return; }
  if (S.lastLevel !== st.display && !tfBusy) {
    const from = S.lastLevel; S.lastLevel = st.display; save();
    await playTransform(from, st.display);
    renderHome();
    if (startEl) renderStart(false);
  }
}

/* =========================================================
   HOME
   ========================================================= */
let viewMonth = (() => { const t = today(); return dt(t.getFullYear(), t.getMonth(), 1); })();
let popKey = null;
let io = null;

function weekDots(c) {
  let h = '';
  for (let i = 0; i < GOAL; i++) h += `<i class="${i < c ? 'on' : ''}"></i>`;
  return h + `<b>${c}/${GOAL}${c > GOAL ? ' 🔥' : ''}</b>`;
}

function renderHome() {
  const t = today(), tk = key(t);
  const st = computeStatus(t);
  // O avatar mostra o último status já "apresentado" — a mudança acontece pela animação.
  const shown = (S.lastLevel ?? st.display);
  const L = LEVELS[shown];
  document.documentElement.style.setProperty('--c', L.color);

  const ip = S.inProgress && S.inProgress.date === tk ? S.inProgress : null;
  if (S.inProgress && !ip) { S.inProgress = null; save(); }
  const sw = ip ? ip.w : (homePick || suggestWorkout());
  const W = WORKOUTS[sw];

  let cta;
  if (st.trainedToday && !ip) {
    const w = S.log[tk].w;
    cta = `<div class="done-card" style="--wc:${WORKOUTS[w].color}">
        <div class="check">✓</div>
        <div><div class="t1 hl">Treino ${w} concluído</div><div class="t2">Hoje já foi. Descansa e come direito.</div></div>
      </div>`;
  } else {
    cta = `<button class="cta" id="start" style="--wc:${W.color}">
        <span class="letter hl">${sw}</span>
        <span><div class="t1 hl">${ip ? 'Continuar treino' : 'Iniciar treino'}</div>
        <div class="t2">${ip ? `Exercício ${ip.idx + 1} de ${W.items.length}` : `Treino ${sw} · ${W.items.length} exercícios`}</div></span>
        <span class="arrow">→</span>
      </button>
      ${ip ? '' : `<div class="switch">${['A', 'B', 'C'].map(x => `<button data-pick="${x}" class="${x === sw ? 'sel' : ''}" style="--k:${WORKOUTS[x].color}">Treino ${x}</button>`).join('')}</div>`}
      <div class="next-list">${W.items.map(([id, s, r]) => `<b>${EX[id].name}</b> · ${s}×${r}`).join('<br>')}</div>`;
  }

  app.innerHTML = `
    <div class="topbar" id="topbar">
      <div class="mini"><img src="${L.img}" alt=""></div>
      <div class="hl">${L.name}</div>
      <div class="weekdots">${weekDots(st.c)}</div>
    </div>
    <div class="home">
      <div class="hero" id="hero">
        <div class="avatar"><img src="${L.img}" alt="Status ${L.name}"></div>
        <div class="hero-info">
          <div class="kicker">Seu status</div>
          <div class="status-name hl">${L.name}</div>
          <div class="tagline">${L.tag}</div>
          <div class="weekdots">${weekDots(st.c)}</div>
          <div class="hint">${hintText(st)}</div>
        </div>
      </div>
      <div>${cta}</div>
      <div class="section">
        <div class="sec-head">
          <button class="navbtn" id="prevM">‹</button>
          <h2 class="hl">${MONTHS[viewMonth.getMonth()]} <span class="mut">${viewMonth.getFullYear()}</span></h2>
          <button class="navbtn" id="nextM">›</button>
        </div>
        ${calendarHTML(t)}
        <div class="legend">Semanas vão de segunda a domingo. Quando a semana atravessa a virada do mês, os treinos dos dois meses contam juntos na mesma semana. Toque num dia para corrigir.</div>
        ${statsHTML(t)}
      </div>
      <div class="footer">
        <button id="opening">⚡ Abertura</button>
        <button id="snd">Som: ${S.sound ? 'ligado' : 'desligado'}</button>
        <button id="exp">Exportar backup</button>
        <label>Importar backup<input type="file" id="imp" accept="application/json,.json" hidden></label>
        ${storageOk ? '' : '<span style="color:#ff8a8a;font-size:12px">⚠ Armazenamento indisponível: os dados podem não ser salvos.</span>'}
      </div>
    </div>`;

  // eventos
  const start = $('#start'); if (start) start.onclick = () => { sfx.go(); openIntro(sw, !!ip); };
  app.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => { homePick = b.dataset.pick; sfx.tick(); renderHome(); });
  $('#prevM').onclick = () => { viewMonth = dt(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1); sfx.tick(); renderHome(); };
  $('#nextM').onclick = () => { viewMonth = dt(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1); sfx.tick(); renderHome(); };
  app.querySelectorAll('.day[data-k]').forEach(d => d.onclick = () => openDaySheet(d.dataset.k));
  $('#snd').onclick = () => { S.sound = !S.sound; save(); renderHome(); };
  $('#opening').onclick = () => openStart(true);
  $('#exp').onclick = exportBackup;
  $('#imp').onchange = importBackup;

  // mini status fixo no topo quando o hero sai da tela
  if (io) io.disconnect();
  io = new IntersectionObserver(([e]) => $('#topbar')?.classList.toggle('show', !e.isIntersecting), { threshold: .15 });
  io.observe($('#hero'));
  popKey = null;
}
let homePick = null;

function calendarHTML(t) {
  const tk = key(t);
  const first = viewMonth, last = dt(first.getFullYear(), first.getMonth() + 1, 0);
  const start = monday(first), end = addDays(monday(last), 6);
  let h = `<div class="cal">${WD.map(d => `<div class="wd">${d}</div>`).join('')}<div class="wd">SEM</div>`;
  for (let m = start; m <= end; m = addDays(m, 7)) {
    for (let i = 0; i < 7; i++) {
      const d = addDays(m, i), k = key(d), e = S.log[k];
      const cls = ['day'];
      if (d.getMonth() !== first.getMonth()) cls.push('out');
      if (i >= 5) cls.push('wkend');
      if (k === tk) cls.push('today');
      if (k > tk) cls.push('future');
      if (e) cls.push('trained');
      if (k === popKey) cls.push('pop');
      const style = e ? ` style="--k:${WORKOUTS[e.w].color}"` : '';
      h += e
        ? `<button class="${cls.join(' ')}"${style} data-k="${k}"><span class="n">${d.getDate()}</span><span class="L">${e.w}</span></button>`
        : `<button class="${cls.join(' ')}" ${k <= tk ? `data-k="${k}"` : ''}>${d.getDate()}</button>`;
    }
    const c = weekCount(m), past = key(addDays(m, 6)) < tk, cur = m <= t && t <= addDays(m, 6);
    const beforeStart = key(addDays(m, 6)) < effStart();
    const cls = c >= GOAL ? 'ok' : (past && !beforeStart ? 'miss' : '');
    h += `<div class="wk ${cls}">${(past || cur) && !beforeStart || c ? (c >= GOAL ? '✓' : `${c}/${GOAL}`) : ''}</div>`;
  }
  return h + '</div>';
}

function statsHTML(t) {
  const y = viewMonth.getFullYear(), mo = viewMonth.getMonth();
  const tk = key(t);
  let trainings = 0;
  for (const k in S.log) { const d = parse(k); if (d.getFullYear() === y && d.getMonth() === mo) trainings++; }
  // Cada semana pertence ao mês da sua quinta-feira (assim nenhuma semana conta em dois meses).
  let weeks = 0, hit = 0;
  const first = dt(y, mo, 1), last = dt(y, mo + 1, 0);
  for (let m = monday(first); m <= last; m = addDays(m, 7)) {
    const thu = addDays(m, 3);
    if (thu.getMonth() !== mo) continue;
    if (key(m) > tk) continue;
    if (key(addDays(m, 6)) < effStart()) continue;
    weeks++; if (weekCount(m) >= GOAL) hit++;
  }
  // maior sequência de semanas batidas (geral)
  let best = 0, run = 0;
  for (let m = monday(parse(effStart())); key(m) <= tk; m = addDays(m, 7)) {
    if (weekCount(m) >= GOAL) { run++; best = Math.max(best, run); }
    else if (key(addDays(m, 6)) < tk) run = 0;
  }
  return `<div class="stats">
      <div class="stat"><div class="v hl">${trainings}</div><div class="l">treinos em ${MONTHS[mo].toLowerCase()}</div></div>
      <div class="stat"><div class="v hl">${hit}<span class="mut">/${weeks}</span></div><div class="l">semanas batidas no mês</div></div>
      <div class="stat"><div class="v hl">${best}</div><div class="l">maior sequência de semanas</div></div>
    </div>`;
}

/* ---------- corrigir um dia ---------- */
function openDaySheet(k) {
  const d = parse(k), e = S.log[k];
  const bg = el('<div class="sheet-bg"></div>');
  const sh = el(`<div class="sheet">
      <h3 class="hl">${WD[wdIdx(d)]} ${fmt(d)}</h3>
      ${e ? `<p>Treino ${e.w} registrado neste dia.</p><button class="danger" id="rm">Remover treino</button>`
          : `<p>Treinou e esqueceu de marcar? Escolha a ficha:</p>
             <div class="row">${['A', 'B', 'C'].map(x => `<button data-w="${x}" style="--k:${WORKOUTS[x].color}">${x}</button>`).join('')}</div>`}
      <button class="ghost" id="cancel">Cancelar</button>
    </div>`);
  const close = () => { bg.remove(); sh.remove(); };
  bg.onclick = close; sh.querySelector('#cancel').onclick = close;
  if (e) sh.querySelector('#rm').onclick = () => { delete S.log[k]; save(); close(); renderHome(); syncLevel(); };
  sh.querySelectorAll('[data-w]').forEach(b => b.onclick = () => {
    S.log[k] = { w: b.dataset.w, t: Date.now(), manual: true }; save(); close();
    popKey = k; sfx.win(); renderHome(); syncLevel();
  });
  fx.append(bg, sh);
}

/* ---------- backup ---------- */
function exportBackup() {
  const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = `shape-backup-${key(today())}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function importBackup(ev) {
  const f = ev.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const s = JSON.parse(r.result);
      if (!s || typeof s.log !== 'object') throw 0;
      if (!confirm('Substituir os dados atuais pelo backup?')) return;
      S = Object.assign({ sound: true, inProgress: null, lastLevel: null }, s); save(); renderHome(); syncLevel();
    } catch (e) { alert('Arquivo de backup inválido.'); }
  };
  r.readAsText(f);
}

/* =========================================================
   INTRO DO TREINO
   ========================================================= */
function openIntro(w, resume) {
  const W = WORKOUTS[w], L = LEVELS[S.lastLevel ?? computeStatus().display];
  const q = QUOTES[Math.floor(Math.random() * QUOTES.length)];
  const scr = el(`<div class="screen intro" style="--wc:${W.color}">
      <div class="rays"></div>
      <div class="intro-letter hl">${w}</div>
      <img class="intro-avatar" src="${L.img}" alt="">
      <button class="close" id="x">✕</button>
      <div class="intro-text">
        <div class="kicker">${resume ? 'De volta ao' : 'Hoje é dia de'}</div>
        <h1 class="hl">Treino ${w}</h1>
        <div class="meta">${W.items.length} exercícios · ficha de ${W.day.toLowerCase()}</div>
        ${resume ? '' : `<div class="chips">${['A', 'B', 'C'].map(x => `<button data-w="${x}" class="${x === w ? 'sel' : ''}" style="--k:${WORKOUTS[x].color}">${x}</button>`).join('')}</div>`}
        <div class="quote">“${q}”</div>
        ${resume ? '' : `<div class="warm"><b>Aquecimento:</b> ${WARMUP}</div>`}
        <button class="btn-go" id="go">${resume ? 'Continuar ⚡' : 'Bora ⚡'}</button>
      </div>
    </div>`);
  fx.appendChild(scr);
  scr.querySelector('#x').onclick = () => { scr.remove(); renderHome(); };
  scr.querySelectorAll('.chips [data-w]').forEach(b => b.onclick = () => { sfx.tick(); scr.remove(); openIntro(b.dataset.w, false); });
  scr.querySelector('#go').onclick = async () => {
    const cd = el('<div class="countdown"></div>'); scr.appendChild(cd);
    for (const n of (resume ? ['VAI!'] : ['3', '2', '1', 'VAI!'])) {
      cd.innerHTML = `<div class="num hl" style="${n.length > 1 ? 'font-size:24vh' : ''}">${n}</div>`;
      n.length > 1 ? sfx.go() : sfx.beep();
      if (n.length > 1) burst(cd, W.color, 40);
      await sleep(n.length > 1 ? 650 : 750);
    }
    if (!resume) { S.inProgress = { date: key(today()), w, idx: 0, sets: {} }; save(); }
    openExercise(scr);
  };
}

/* =========================================================
   EXERCÍCIOS — um por vez
   ========================================================= */
let restTimer = null;
function openExercise(prevScreen) {
  const scr = el(`<div class="screen ex-wrap"></div>`);
  fx.appendChild(scr);
  if (prevScreen) setTimeout(() => prevScreen.remove(), 50);
  drawExercise(scr, false);
}
function drawExercise(scr, animateOut) {
  const ip = S.inProgress, W = WORKOUTS[ip.w], [id, sets, reps] = W.items[ip.idx], E = EX[id];
  const L = LEVELS[S.lastLevel ?? computeStatus().display];
  const n = W.items.length, last = ip.idx === n - 1;
  const done = ip.sets[ip.idx] || 0;
  scr.style.setProperty('--wc', W.color);
  scr.innerHTML = `
    <div class="wk-top">
      <button class="x" id="x">✕</button>
      <div class="segs">${W.items.map((_, i) => `<i class="${i < ip.idx ? 'on' : i === ip.idx ? 'cur' : ''} ${i === ip.idx - 1 && animateOut ? 'flash' : ''}"></i>`).join('')}</div>
      <div class="mini" style="--c:${L.color}"><img src="${L.img}" alt=""></div>
    </div>
    <div class="ex-scroll" id="scroll">
      <div class="ex-card" id="card">
        <div class="ex-meta"><span class="tag">Treino ${ip.w} · ${W.day}</span><span class="mut">${ip.idx + 1} de ${n}</span></div>
        <h1 class="ex-name hl">${E.name}</h1>
        <div class="ex-sub">${E.equip}</div>
        <div class="dose"><span class="big hl">${sets}</span><span class="x2">×</span><span class="reps hl">${reps}</span></div>
        <div class="ex-img"><img src="${E.img}" alt="${E.name}"></div>
        ${ip.idx === 0 ? `<div class="warmup"><b>Antes:</b> ${WARMUP}</div>` : ''}
        <div class="sets">
          <div class="lbl">Séries · toque ao terminar cada uma</div>
          <div class="row">
            ${Array.from({ length: sets }, (_, i) => `<button class="set ${i < done ? 'on' : ''}" data-i="${i}">${i + 1}</button>`).join('')}
            <div class="rest" id="rest"><div class="t">${E.rest.split('–')[0]}s</div><div class="s">descanso</div></div>
          </div>
        </div>
        <div class="how">
          <h3>Como se posicionar</h3><p>${E.pos}</p>
          <h3>${E.movLabel || 'Movimento'}</h3><p>${E.mov}</p>
        </div>
        <div class="restinfo">Descanso entre séries · ${E.rest}</div>
        <a class="demo" href="${E.link}" target="_blank" rel="noopener">Ver demonstração ↗ <span>· ${E.demo}</span></a>
      </div>
    </div>
    <div class="wk-bottom"><button class="btn-go" id="next">${last ? 'Finalizar treino ⚡' : 'Prosseguir →'}</button></div>`;

  stopRest();
  scr.querySelector('#x').onclick = () => { stopRest(); scr.remove(); renderHome(); };  // progresso fica salvo
  scr.querySelectorAll('.set').forEach(b => b.onclick = () => {
    const i = +b.dataset.i;
    const cur = ip.sets[ip.idx] || 0;
    ip.sets[ip.idx] = (i < cur) ? i : i + 1;        // tocar numa marcada desmarca dali pra frente
    save();
    scr.querySelectorAll('.set').forEach((x, j) => x.classList.toggle('on', j < ip.sets[ip.idx]));
    if (i >= cur) { sfx.tick(); if (ip.sets[ip.idx] < sets) startRest(scr, E.restS); else stopRest(); }
  });
  scr.querySelector('#next').onclick = async () => {
    stopRest();
    if (last) return finishWorkout(scr);
    sfx.whoosh();
    const card = scr.querySelector('#card'); card.classList.add('out');
    const sp = el('<div class="speed"></div>');
    for (let i = 0; i < 14; i++) { const l = document.createElement('i'); l.style.top = `${Math.random() * 100}%`; l.style.animationDelay = `${Math.random() * .15}s`; sp.appendChild(l); }
    scr.appendChild(sp);
    await sleep(300);
    ip.idx++; save();
    drawExercise(scr, true);
  };
}
function startRest(scr, secs) {
  stopRest();
  const r = scr.querySelector('#rest'); if (!r) return;
  const end = Date.now() + secs * 1000;
  r.classList.remove('end');
  const tick = () => {
    const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
    r.querySelector('.t').textContent = left > 0 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Vai!';
    if (left <= 0) { stopRest(); r.classList.add('end'); sfx.beep(); setTimeout(sfx.beep, 250); }
  };
  tick(); restTimer = setInterval(tick, 250);
}
function stopRest() { if (restTimer) clearInterval(restTimer); restTimer = null; }

/* =========================================================
   FIM DO TREINO
   ========================================================= */
async function finishWorkout(prev) {
  const ip = S.inProgress, W = WORKOUTS[ip.w];
  const before = S.lastLevel ?? computeStatus().display;
  S.log[ip.date] = { w: ip.w, t: Date.now() };
  S.inProgress = null; save();
  const st = computeStatus();
  const c = st.c;
  const scr = el(`<div class="screen finish" style="--wc:${W.color}">
      <div class="rays"></div>
      <div class="badge hl">${ip.w}</div>
      <h1 class="hl">Treino concluído!</h1>
      <div class="sub">${c >= GOAL ? (c === GOAL ? 'Meta da semana batida! 💪' : `${c} treinos na semana. Monstro.`) : `Treino ${c} de ${GOAL} da semana.`}</div>
      <div class="weekdots">${Array.from({ length: GOAL }, (_, i) => `<i class="${i < c ? 'on' : ''} ${i === c - 1 ? 'fill' : ''}"></i>`).join('')}</div>
      <div class="cool"><b>Pra fechar:</b> ${COOLDOWN}</div>
      <button class="btn-go" id="home">Voltar ao início</button>
    </div>`);
  fx.appendChild(scr);
  prev.remove();
  sfx.win(); burst(scr, W.color, 70, [100, 480]);
  setTimeout(() => burst(scr, '#ffd23f', 30, [60, 300]), 400);
  viewMonth = (() => { const t = parse(ip.date); return dt(t.getFullYear(), t.getMonth(), 1); })();
  popKey = ip.date;

  scr.querySelector('#home').onclick = () => { scr.remove(); openStart(true); syncLevel(); };
  // Mudou de status? Transformação logo depois da comemoração.
  if (st.display !== before) {
    await sleep(1900);
    if (!scr.isConnected) return;
    S.lastLevel = st.display; save();
    await playTransform(before, st.display);
  }
}

/* =========================================================
   TELA DE ABERTURA — POWER UP!
   ========================================================= */
let startEl = null;
const SPARKS_SVG = `<svg class="st-sparks" viewBox="82.3333 120 287 405"><path d="M346 120 Q346.5 129 352.6 130 Q347 131 346 140 Q345 131 339.4 130 Q345 129 346 120Z" fill="#C5FFD9"/><path d="M366 143 Q366.5 147 369.3 148 Q367 149 366 153 Q365 149 362.7 148 Q365 147 366 143Z" fill="#C5FFD9"/><path d="M87 412 Q87.5 418 91.62 419 Q88 420 87 426 Q86 420 82.38 419 Q86 418 87 412Z" fill="#C5FFD9"/><path d="M199 513 Q199.5 518 202.96 519 Q200 520 199 525 Q198 520 195.04 519 Q198 518 199 513Z" fill="#C5FFD9"/><path d="M321 193 Q321.5 195 322.98 196 Q322 197 321 199 Q320 197 319.02 196 Q320 195 321 193Z" fill="#C5FFD9"/></svg>`;
const BTN_SVG = `<svg class="tint" viewBox="24 708 345 79" preserveAspectRatio="none"><defs><linearGradient id="stbtn" x1="0" y1="0" x2="1" y2=".2"><stop stop-color="#8EFCB3"/><stop offset=".66" stop-color="#69EDA1"/><stop offset="1" stop-color="#4CD595"/></linearGradient></defs><path d="M37 712H356Q369 712 369 725V774L359 787H37Q24 787 24 774V725Q24 712 37 712Z" fill="#1B6646"/><path d="M37 708H356Q369 708 369 721V770L359 783H37Q24 783 24 770V721Q24 708 37 708Z" fill="url(#stbtn)"/><path d="M37 708.7H355Q364 708.7 367 715" fill="none" stroke="#C1FFCF" stroke-width=".9"/></svg>`;

function shortHint(st) {
  const need = GOAL - st.c, pl = need === 1 ? '' : 's', nxt = Math.min(st.prev + 1, 2);
  if (st.state === 'done') return st.display > st.prev ? `Semana batida! Agora você é <b>${LEVELS[st.display].name.toUpperCase()}.</b>` : 'Semana batida! <b>FORTE</b> mantido.';
  if (st.state === 'failing') return need <= st.leftAll ? `Faltam ${need} para sair do <b>GORDO.</b> Bora!` : 'Semana perdida. <b>Segunda</b> tem revanche.';
  return nxt > st.prev ? `Faltam ${need} treino${pl} para virar <b>${LEVELS[nxt].name.toUpperCase()}.</b>` : `Faltam ${need} treino${pl} para manter o <b>FORTE.</b>`;
}

function renderStart(anim = true) {
  const t = today(), tk = key(t), st = computeStatus(t);
  const lv = S.lastLevel ?? st.display, L = LEVELS[lv];
  const ip = S.inProgress && S.inProgress.date === tk ? S.inProgress : null;
  const sw = ip ? ip.w : suggestWorkout();
  let mode, t1, t2, letter;
  if (ip) { mode = 'resume'; letter = ip.w; t1 = 'Continuar treino'; t2 = `Exercício ${ip.idx + 1} de ${WORKOUTS[ip.w].items.length}`; }
  else if (st.trainedToday) { mode = 'done'; letter = '✓'; t1 = 'Treino feito hoje'; t2 = 'Ver meu mês'; }
  else { mode = 'start'; letter = sw; t1 = 'Iniciar treino'; t2 = `Treino ${sw} · ${WORKOUTS[sw].items.length} exercícios`; }

  if (!startEl) { startEl = document.createElement('div'); fx.appendChild(startEl); }
  startEl.className = `start st-${lv}${anim ? ' anim' : ''}`;
  startEl.innerHTML = `
    <div class="st-bg"><img class="tint" src="img/start/academia.jpg" alt=""><img class="sombra" src="img/start/03-sombra-do-cenario.svg" alt=""></div>
    <div class="st-art">
      <img class="st-rastros tint" src="img/start/04-rastros-de-energia.svg" alt="">
      <img class="st-power tint" src="img/start/05-titulo-power.svg" alt="POWER">
      <img class="st-up tint" src="img/start/06-titulo-up.svg" alt="UP">
      <img class="st-bolt tint" src="img/start/07-exclamacao-raio.svg" alt="!">
      <div class="st-lema">${L.lema}</div>
      <div class="st-hero"><img src="${L.hero}" alt=""></div>
      <div class="tint" style="position:absolute;inset:0">${SPARKS_SVG}</div>
    </div>
    ${anim ? '<div class="st-flash"></div>' : ''}
    <button class="st-month" id="stMonth"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2" y="3" width="12" height="11" rx="2"/><path d="M2 6.5h12M5.5 1.5v3M10.5 1.5v3"/></svg>Meu mês</button>
    <div class="st-panel">
      <svg class="st-sep tint" viewBox="24 572 347 5" preserveAspectRatio="none"><path d="M24 576 H371" fill="none" stroke="#355448" stroke-width=".8"/><path d="M24 576 H63 L67 573 H79" fill="none" stroke="#76ECA7" stroke-width="1.6"/></svg>
      <div class="st-row1">
        <div class="st-ava"><img src="${L.img}" alt=""></div>
        <div><div class="st-label">SEU STATUS</div><div class="st-value">${L.name}</div></div>
        <div class="st-prog">${Array.from({ length: GOAL }, (_, i) => `<i class="${i < st.c ? 'on' : ''}" style="--i:${i}"></i>`).join('')}</div>
        <div class="st-count">${st.c}/${GOAL}</div>
      </div>
      <div class="st-msg">${shortHint(st)}</div>
      <button class="st-btn" id="stGo">${BTN_SVG}
        <span class="face"><span class="L">${letter}</span><span class="div"></span>
          <span><div class="t1">${t1}</div><div class="t2">${t2}</div></span>
          <svg class="arr" viewBox="319.67 735.67 27.67 18.67"><path d="M321 745H346 M338 737L346 745 338 753" fill="none" stroke="currentColor" style="color:var(--ink)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </span>
      </button>
    </div>`;

  startEl.querySelector('#stGo').onclick = () => {
    if (mode === 'done') return leaveStart();
    sfx.go(); openIntro(sw, mode === 'resume');
  };
  startEl.querySelector('#stMonth').onclick = () => { sfx.tick(); leaveStart(); };
  // deslizar para cima → vai para o mês
  let y0 = null;
  startEl.ontouchstart = e => { y0 = e.touches[0].clientY; };
  startEl.ontouchend = e => { if (y0 !== null && y0 - e.changedTouches[0].clientY > 70) leaveStart(); y0 = null; };
}
function openStart(anim = true) { renderHome(); renderStart(anim); window.scrollTo(0, 0); }
function leaveStart() {
  if (!startEl) return;
  const el = startEl; startEl = null;
  sfx.whoosh(); renderHome();
  el.classList.remove('anim'); el.classList.add('leaving');
  setTimeout(() => el.remove(), 520);
}
const workoutOpen = () => !!fx.querySelector('.screen');

/* =========================================================
   INÍCIO
   ========================================================= */
function boot() {
  if (!S.startDate) S.startDate = key(today());
  if (S.inProgress && S.inProgress.date !== key(today())) S.inProgress = null;
  save();
  openStart(true);
  setTimeout(syncLevel, 2700);       // a transformação (se houver) vem depois da abertura
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
// Ao voltar para o app (ex.: abriu na quinta), reavalia o status.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible' || workoutOpen()) return;
  renderHome(); if (startEl) renderStart(false);
  setTimeout(syncLevel, 400);
});
boot();
