const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, wait = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));
const ARROW = '<svg width="24" height="14" viewBox="0 0 24 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 7h21M16 1l6 6-6 6"/></svg>';
const TINTS = [SHADE[0], SHADE[1], SHADE[3], SHADE[5]];

/* ---------- saved data: everything stays on this phone ---------- */
const KEY = 'cue-pathfinder-1';
const blank = () => ({ v: 1, child: null, cards: [], days: {}, draft: { at: 0 } });
let db = blank(), sample = false, saveFailed = false;
const load = () => { try { const t = localStorage.getItem(KEY); if (t) db = { ...blank(), ...JSON.parse(t) }; } catch { saveFailed = true; } };
const save = () => { if (sample) return; try { localStorage.setItem(KEY, JSON.stringify(db)); saveFailed = false; } catch { saveFailed = true; } };

/* ---------- words ---------- */
const child = () => db.child || db.draft || {};
const say = (t) => { const girl = child().sex === 'Girl', w = { he: girl ? 'she' : 'he', him: girl ? 'her' : 'him', his: girl ? 'her' : 'his', himself: girl ? 'herself' : 'himself' }; return t.replace(/\{N\}/g, () => child().name || 'your child').replace(/\{(h)(e|im|is|imself)\}/gi, (_, h, r) => { const x = w['h' + r]; return h === 'H' ? x[0].toUpperCase() + x.slice(1) : x; }); };
const low = (t) => /^(I|I'm|AAC)\b/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1), up = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const list = (a) => a.map((x, i) => i ? low(x) : x).join(', ');

/* ---------- dates, always the phone's own ---------- */
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const day0 = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const nice = (s) => day0(s).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

/* ---------- today's five questions, built from the child's own cards ---------- */
const cardAsk = (c) => {
  const w = WORDS.daily[c.kind], opts = c.does.slice(0, w.calm ? 3 : 4).map((t) => ({ t }));
  if (w.calm) opts.push({ t: say(w.calm) }); opts.push({ t: say(w.none), none: 1 }, { t: WORDS.fresh, fresh: 1 });
  return { id: c.id, card: c.id, ask: say(w.ask).replace('{when}', () => c.when), opts };
};
const plain = (q) => ({ id: q.id, ask: say(q.ask), opts: q.list.map((t) => ({ t: say(t), warn: q.warn && q.warn[t] })) });
const lastAsked = (id) => Object.keys(db.days).filter((d) => db.days[d].plan.some((q) => q.id === id)).sort().pop() || '';
const makePlan = () => {
  const by = (a, b) => lastAsked(a.id) < lastAsked(b.id) ? -1 : lastAsked(a.id) > lastAsked(b.id) ? 1 : 0;
  const cards = db.cards.filter((c) => c.kind !== 'pain' || !c.does.length).sort(by), kinds = new Set(), first = cards.filter((c) => !kinds.has(c.kind) && kinds.add(c.kind));
  const pick = [...first, ...cards.filter((c) => !first.includes(c))].slice(0, 3).map(cardAsk);
  const spare = [...WORDS.spare].sort(by).map(plain);
  while (pick.length < 3) pick.push(spare.shift());
  return [...pick, plain(WORDS.cough), plain(WORDS.hard)];
};
const today = () => iso(new Date());
const getDay = (d) => db.days[d];
const openDay = () => db.days[today()] ||= { plan: makePlan(), a: [] };
const finished = (d) => d && d.a.length === 5;
const answers = (d) => (d ? d.a : []).map((x, q) => ({ i: x.i, rose: q === 4 && x.i > 0 }));

/* ---------- the questions a hard moment opens ---------- */
const hardList = (h) => {
  const all = Object.keys(WORDS.behaviours), seen = all.filter((b) => h.seen.includes(b)), top = seen.length > 1 ? h.worst : seen[0], q = (b) => WORDS.behaviours[b] || [];
  return [{ see: 1, ask: WORDS.see }, ...(seen.length > 1 ? [{ worst: 1, ask: WORDS.worst, list: seen }] : []), ...seen.flatMap((b) => q(b).filter((x) => x.safe)), ...q(top).filter((x) => !x.safe), ...WORDS.after];
};

/* ---------- screens ---------- */
let page = 'home', busy = false, writing = false, month = null, picked = null, card = 0, editing = false, sure = false, note = '';
const wrap = (body) => (sample ? '<div class="sample"><span>This is a sample child.</span><button data-do="leave">Start with my child</button></div>' : '') + body;
const go = (label, act, off) => `<button class="go" data-do="${act}"${off ? ' disabled' : ''}>${label} ${ARROW}</button>`;
const quiet = (label, act) => `<button class="quiet" data-do="${act}">${label}</button>`;
const tags = (items, on, act) => `<div class="tags">${items.map((t, i) => `<button class="tag" style="--c:${TINTS[i % 4]}" data-do="${act}" data-v="${esc(t)}" aria-pressed="${on.includes(t)}">${esc(say(t))}</button>`).join('')}</div>`;
const steps = (n, all, label) => `<div class="step">${Array.from({ length: all }, (_, i) => `<b class="${i < n ? 'on' : ''}"></b>`).join('')}<span>${label}</span></div>`;

const VIEW = {
  welcome: () => `<h1>Cue Pathfinder</h1><p>Teach Cue your child's own language. It takes about ten minutes, and you can stop any time.</p>${go('Begin', 'begin')}<br>${quiet('Look around with a sample child', 'sample')}`,

  setup: () => {
    const f = db.draft, st = WORDS.setup[f.at], val = f[st.key], have = [].concat(val || []), back = f.at > (f.only ? 3 : 0) ? quiet('Back', 'back') : '';
    const head = f.only ? '' : steps(st.s, 5, say(WORDS.sections[st.s])), told = f.story && ['when', 'does', 'means', 'helps'].includes(st.key) ? `<div class="told">${esc(f.story)}</div>` : '';
    if (st.type === 'card') return `${head}<h1>${esc(say('Is this {N}?'))}</h1><p>If a piece is wrong, go back and change it.</p><div class="row">${go(esc(say('That\'s {him}')), 'next')}${back}</div>`;
    const title = `${head}<h1>${esc(say(st.ask))}</h1>${st.sub ? `<p>${esc(say(st.sub))}</p>` : ''}`;
    if (st.type === 'name') return `${title}<input class="field" id="own" maxlength="40" autocomplete="off" autocapitalize="words" enterkeyhint="next" aria-label="${esc(say(st.ask))}" value="${esc(val || '')}">${go('Next', 'next')}`;
    if (st.type === 'story') return `${title}<textarea class="field" id="own" maxlength="1500" aria-label="What happened">${esc(val || '')}</textarea><div class="row">${go('Next', 'next')}${quiet(esc(st.skip), 'skip')}${back}</div>`;
    const items = st.list.concat(st.unsure ? [WORDS.unsure] : []), mine = have.filter((x) => !items.includes(x)).join(', ');
    return `${told}${title}${tags(items, have, st.many ? 'many' : 'one')}${st.key === 'sex' ? '' : `<input class="field" id="own" maxlength="120" autocomplete="off" enterkeyhint="next" aria-label="${esc(st.hint || WORDS.own)}" placeholder="${esc(st.hint || WORDS.own)}" value="${esc(st.key === 'care' ? f.careNote || '' : mine)}">`}${note ? `<p class="err" role="alert">${note}</p>` : ''}<div class="row">${st.key === 'sex' ? '' : go('Next', 'next')}${back}</div>`;
  },

  home: () => { const d = getDay(today()), n = d ? d.a.length : 0, was = Object.keys(db.days).filter((k) => k < today() && finished(db.days[k])).sort().pop();
    return wrap(`<h1>${esc(child().name)}</h1><p>${finished(d) ? 'Today\'s cloth is finished.' : n ? `${n} of 5 pieces sewn today.` : was ? `This is the cloth from ${nice(was).split(',')[0]}. Today's has five pieces to sew.` : 'Today\'s cloth has five pieces to sew.'}</p>${finished(d) ? go('See the month', 'month') : go(n ? 'Carry on' : 'Begin today', 'today')}${saveFailed ? '<p class="err" role="alert">This phone isn\'t letting the app save. Check that private browsing is off.</p>' : ''}<br>${quiet('Settings', 'settings')}`); },

  today: () => { const d = openDay(), q = d.a.length, x = d.plan[q], n = x.opts.length;
    if (writing) return wrap(`${steps(q, 5, `${q + 1} of 5`)}<h1>${esc(x.ask)}</h1><input class="field" id="own" maxlength="80" autocomplete="off" enterkeyhint="done" aria-label="${esc(say('What did {he} do?'))}" placeholder="${esc(say('What did {he} do?'))}"><div class="row">${go('Sew it on', 'fresh')}${quiet('Back', 'unwrite')}</div>`);
    return wrap(`${steps(q, 5, `${q + 1} of 5`)}<h1>${esc(x.ask)}</h1><div class="opts ${n === 3 ? 'three' : n > 4 ? 'many' : ''}" style="--n:${n}">${x.opts.map((o, i) => `<button class="opt" data-do="sew" data-v="${i}"><div class="bolt ${STRIP[q][4] ? '' : 'down'}">${cut(q, i, q === 4 && i > 0).map((p) => `<s style="flex:${p.len};background-color:${p.col}"></s>`).join('')}</div><span>${esc(o.t)}</span></button>`).join('')}</div>${q ? quiet('Undo the last piece', 'undo') : ''}`); },

  hard: () => { const h = getDay(today()).hard, l = hardList(h), x = l[h.at], safeLeft = l.slice(h.at).some((y) => y.safe), enough = h.at > 0 && !x.worst && !safeLeft ? quiet('Enough for today', 'enough') : '';
    if (x.see) return wrap(`<h1>${esc(x.ask)}</h1><p>Tap everything you saw.</p>${tags(Object.keys(WORDS.behaviours), h.seen, 'saw')}<div class="row">${go('Next', 'sawall', !h.seen.length)}</div>`);
    return wrap(`<h1>${esc(say(x.ask))}</h1>${tags(x.list, [], x.worst ? 'worst' : 'tell')}<div class="row">${quiet('Back', 'hardback')}${enough}</div>`); },

  done: () => { const d = getDay(today()); return wrap(`<h1>${nice(today()).split(',')[0]} is sewn.</h1><p>Five answers, one cloth.${d.a[4].i ? ' The rose edge marks a hard day.' : ''}</p><div class="row">${go('See the month', 'month')}${quiet('Undo the last piece', 'undo')}</div>`); },

  month: () => { const m = month || (month = today().slice(0, 7)), [y, mo] = m.split('-').map(Number), first = new Date(y, mo - 1, 1), name = first.toLocaleDateString('en-IN', { month: 'long' }), len = new Date(y, mo, 0).getDate(), keys = Array.from({ length: len }, (_, i) => `${m}-${String(i + 1).padStart(2, '0')}`), got = keys.filter((k) => getDay(k)?.a.length), hard = got.filter((k) => getDay(k).a[4]?.i > 0).length;
    if (!picked || !got.includes(picked)) picked = got[got.length - 1] || null; const older = Object.keys(db.days).some((k) => k < m + '-01');
    return wrap(`<div style="display:flex;align-items:flex-start"><h1>${hard ? `${hard} hard ${hard === 1 ? 'day' : 'days'} in ${name}` : name}</h1><div class="arrows"><button data-do="older" aria-label="Month before"${older ? '' : ' disabled'}>‹</button><button data-do="newer" aria-label="Month after"${m < today().slice(0, 7) ? '' : ' disabled'}>›</button></div></div><p>${got.length ? `${hard ? 'They have a rose edge. ' : ''}Tap a day to open its cloth.` : 'No cloth here yet.'}</p>
    <div class="cal">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((l) => `<span>${l}</span>`).join('')}${'<span></span>'.repeat(first.getDay())}${keys.map((k) => got.includes(k) ? `<button data-do="day" data-v="${k}" aria-pressed="${k === picked}" aria-label="${nice(k)}">${smallCloth(answers(getDay(k)))}</button>` : '<i></i>').join('')}</div><div class="day" id="day">${detail()}</div>`); },

  cards: () => { const c = db.cards[card %= Math.max(1, db.cards.length)], care = db.child.care || [];
    if (!c) return wrap(`<h1>No cards yet</h1><p>${esc(say('A card is one thing {he} does and what it means.'))}</p>${go('Make a card', 'addcard')}`);
    if (editing) return wrap(`<h1>Change this card</h1>${[['when', 'When'], ['does', child().name], ['means', 'It means'], ['helps', 'What helps']].map(([k, l]) => `<label>${esc(l)}<input class="field" id="e-${k}" maxlength="160" autocomplete="off" value="${esc([].concat(c[k] || '').join(', '))}"></label>`).join('')}<div class="row">${go('Save', 'savecard')}${quiet('Back', 'unedit')}${quiet(sure ? 'Tap again to delete' : 'Delete', 'delcard')}</div>`);
    const n = Object.values(db.days).filter((d) => d.a.some((x, q) => d.plan[q].card === c.id && c.does.includes(x.t))).length;
    return wrap(`${care.length || db.child.careNote ? `<div class="care">${esc(say('Take care: ') + [list(care.map(say)), db.child.careNote].filter(Boolean).join('. '))}</div><br>` : ''}<h1>${c.means ? `“${esc(up(c.means))}”` : 'Not known yet'}</h1><p>Card ${card + 1} of ${db.cards.length}. ${n ? `You've seen it on ${n} ${n === 1 ? 'day' : 'days'}.` : 'Not seen yet since you made it.'}</p><div class="row">${db.cards.length > 1 ? go('Next card', 'turn') : ''}${quiet('Change', 'edit')}${quiet('Add a card', 'addcard')}</div>`); },

  settings: () => wrap(`<h1>Settings</h1><p>${esc(say('Everything about {N} is kept only on this phone. If you lose the phone or clear its data, it is gone, so save a copy now and then.'))}</p>${note ? `<p role="status">${esc(note)}</p>` : ''}<div class="row">${go('Save a copy', 'export')}<button class="quiet" data-do="import">Open a saved copy</button></div><input type="file" id="file" accept=".json,application/json" hidden><br>${sample ? '' : quiet(sure ? `Tap again to delete everything about ${esc(child().name)}` : 'Delete everything', 'wipe')}`)
};
const detail = () => { const d = picked && getDay(picked); if (!d) return ''; const h = d.hard; return `<h2>${nice(picked)}</h2><dl>${d.a.map((x, q) => `<div><dt>${esc(d.plan[q].ask)}</dt><dd>${esc(x.t)}</dd></div>`).join('')}${h ? `<div><dt>${WORDS.see}</dt><dd>${esc(list(h.seen.map(say)))}</dd></div>${h.worst ? `<div><dt>${WORDS.worst}</dt><dd>${esc(say(h.worst))}</dd></div>` : ''}${h.told.map(([q, a]) => `<div><dt>${esc(q)}</dt><dd>${esc(a)}</dd></div>`).join('')}` : ''}</dl>`; };

/* ---------- the cloth beside the words ---------- */
const SIZE = { welcome: ['60%', '50svh'], setup: ['34%', '15svh'], home: ['62%', '46svh'], today: ['40%', '23svh'], hard: ['34%', '15svh'], done: ['58%', '50svh'], month: ['44%', '26svh'], cards: ['56%', '54svh'], settings: ['34%', '20svh'] };
const PIECE = [[0, .1, .78, .2], [.16, .29, .84, .24], [0, .52, .7, .18], [.12, .69, .88, .22]], HUE = [3, 1, 0, 5];
const draftCard = () => { const f = db.draft; return { when: known(f.when)[0], does: known(f.does), means: known(f.means)[0], helps: known(f.helps)[0] }; };
const stage = (now) => {
  const cardPage = (page === 'cards' && db.cards.length && !editing) || (page === 'setup' && WORDS.setup[db.draft.at].type === 'card'), [s, h] = cardPage ? SIZE.cards : SIZE[page === 'cards' ? 'settings' : page], root = document.documentElement.style;
  root.setProperty('--s', s); root.setProperty('--h', h); $('#app').dataset.page = page; $('#app').toggleAttribute('data-cards', !!cardPage);
  if (cardPage) {
    const c = page === 'cards' ? db.cards[card] : draftCard(), text = [['When', c.when], [child().name, c.does.length ? low(list(c.does)) : ''], ['It means', c.means], ['What helps', c.helps]];
    $('#say').innerHTML = text.map(([w, v], i) => { const [x, y, a, b] = PIECE[i]; return `<div style="left:${x * 100}%;top:${y * 100}%;width:${a * 100}%;height:${b * 100}%;animation-delay:${.4 + i * .1}s"><em>${esc(w)}</em><span>${v && v !== WORDS.unsure ? esc(low(v)) : 'not known yet'}</span></div>`; }).join('');
    return Quilt.lay(PIECE.map((r, i) => ({ k: i * 4, r, col: SHADE[HUE[i]] })));
  }
  $('#say').innerHTML = '';
  const some = (n) => Array.from({ length: n }, (_, i) => ({ i: (i * 2) % 3 }));
  if (page === 'welcome') return Quilt.lay(patches(some(5)));
  if (page === 'setup') { const n = db.draft.only ? 5 : WORDS.setup[db.draft.at].s; return Quilt.lay(patches(some(n)), n < 5 ? n : -1); }
  const d = getDay(today()), was = Object.keys(db.days).filter((k) => finished(db.days[k])).sort().pop();
  if (page === 'month') return Quilt.lay(patches(answers(picked && getDay(picked))));
  if (page === 'today' || page === 'hard' || page === 'done' || d?.a.length) return Quilt.lay(patches(answers(d)), d.a.length < 5 ? d.a.length : -1, now);
  return was ? Quilt.lay(patches(answers(getDay(was)))) : Quilt.lay([], 0);
};
const TABS = [['home', 'Home'], ['today', 'Today'], ['month', 'Month'], ['cards', 'Cards']];
const route = (to) => {
  if (!db.child) return to === 'setup' ? 'setup' : 'welcome';
  if (to === 'setup') return db.draft.only ? 'setup' : 'home';
  if (['today', 'done', 'hard'].includes(to)) { const d = getDay(today()); return !finished(d) ? 'today' : d.hard && !d.hard.end ? 'hard' : 'done'; }
  return VIEW[to] && to !== 'welcome' ? to : 'home';
};
const show = async (to, now) => {
  const v = $('#view'), next = route(to);
  if (!calm && v.children.length) await v.animate({ opacity: [1, 0], transform: ['none', 'translateY(-10px)'] }, { duration: 170, easing: 'ease-in', fill: 'forwards' }).finished;
  page = next; v.innerHTML = VIEW[page](); v.getAnimations().forEach((a) => a.cancel());
  $('nav').innerHTML = db.child && page !== 'setup' ? TABS.map(([k, n]) => `<button data-do="${k}"${k === page || (k === 'today' && ['hard', 'done'].includes(page)) ? ' aria-current="page"' : ''}><span>${n}</span></button>`).join('') : '';
  stage(now); save();
  const hash = '#' + ({ hard: 'today', done: 'today' }[page] || page); if (location.hash !== hash) { try { history.pushState(null, '', hash); } catch { location.hash = hash; } }
  if (!calm) $$(':scope > *:not(.opts):not(.tags), .opt, .tag', v).slice(0, 14).forEach((el, i) => el.animate({ opacity: [0, 1], transform: ['translateY(16px)', 'none'] }, { duration: 480, delay: 40 + i * 35, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
  scrollTo(0, 0); $('#side').scrollTop = 0; v.focus({ preventScroll: true });
};

/* ---------- red doctor screen; resolves once she has read it ---------- */
const warn = (key) => new Promise((ok) => {
  const [a, b] = WORDS.warnings[key]; $('#dt').textContent = say(a); $('#dd').textContent = say(b);
  $('#doc').classList.add('on'); $('#app').inert = true; setTimeout(() => $('#read').focus(), 60);
  $('#read').onclick = () => { $('#doc').classList.remove('on'); $('#app').inert = false; ok(); };
});

/* ---------- sewing ---------- */
const sewn = async (i, text, btn) => {
  const d = openDay(), q = d.a.length, x = d.plan[q], o = x.opts[i], rose = q === 4 && i > 0;
  if (btn && !calm) {
    const bolt = $('.bolt', btn), from = bolt.getBoundingClientRect(), box = $('#quilt').getBoundingClientRect(), [sx, sy, sw, sh] = STRIP[q], fly = bolt.cloneNode(true);
    fly.classList.add('fly'); document.body.append(fly); btn.classList.add('pick'); btn.parentNode.classList.add('done');
    const px = (l, t, w, h, r) => ({ left: l + 'px', top: t + 'px', width: w + 'px', height: h + 'px', borderRadius: r });
    // slower while it is new, quicker once it is a habit
    await fly.animate([px(from.left, from.top, from.width, from.height, '0 0 20px 20px'), px(box.left + sx * box.width, box.top + sy * box.height, sw * box.width, sh * box.height, '0px')], { duration: Object.keys(db.days).length > 7 ? 420 : 750, easing: 'cubic-bezier(.55,0,.15,1)', fill: 'forwards' }).finished;
    fly.animate({ opacity: [1, 0] }, { duration: 200, delay: 60, fill: 'forwards' }).finished.then(() => fly.remove());
  }
  d.a.push({ i, t: text || o.t }); if (rose) d.hard = { seen: [], worst: '', told: [], at: 0 };
  if (text && x.card) { const c = db.cards.find((k) => k.id === x.card); if (c && !c.does.some((t) => t.toLowerCase() === text.toLowerCase())) c.does.unshift(text); }
  save(); if (!sample && navigator.vibrate) navigator.vibrate(8);
  Quilt.lay(patches(answers(d)), d.a.length < 5 ? d.a.length : -1, true); await wait(120);
  if (o.warn) await warn(o.warn);
  await show('today', true);
};

/* ---------- finishing the intake ---------- */
const id = () => 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const known = (v) => [].concat(v || []).filter((x) => x && x !== WORDS.unsure).map(say);
const upsetCard = (f) => ({ id: id(), kind: 'upset', when: known(f.when)[0], does: known(f.does), means: known(f.means)[0] || '', helps: known(f.helps)[0] || '', story: f.story || '', made: today() });
const finishSetup = () => {
  const f = db.draft;
  if (f.only) { db.cards.push(upsetCard(f)); card = db.cards.length - 1; db.draft = { at: 0 }; return show('cards'); }
  db.child = { name: f.name, sex: f.sex, care: (f.care || []).filter((x) => x !== 'None of these'), careNote: f.careNote || '', loves: known(f.love), made: today() };
  const c = (kind, when, key, means, helps = '') => ({ id: id(), kind, when: say(when), does: known(f[key]), means, helps, made: today() });
  db.cards = [upsetCard(f), c('no', '{he} doesn\'t want it', 'no', 'no'), c('want', '{he} wants something', 'want', 'I want it'), c('pain', '{he} is hurt', 'pain', 'it hurts'), c('happy', known(f.love).length ? '{he} has ' + low(list(known(f.love))) : '{he} is happy', 'happy', 'I\'m happy')];
  db.draft = { at: 0 }; navigator.storage?.persist?.().catch(() => {}); return show('home');
};
// keeps what is typed in the box; returns false if this screen still needs an answer
const keep = () => {
  const f = db.draft, st = WORDS.setup[f.at], own = ($('#own')?.value || '').trim(), items = (st.list || []).concat(WORDS.unsure);
  if (st.type === 'card') return true;
  if (st.type === 'name') { f.name = own; return !!own; }
  if (st.type === 'story') { f.story = own; return true; }
  if (st.key === 'care') { f.careNote = own; return !!(f.care?.length || own); }
  if (st.many) f[st.key] = [...(f[st.key] || []).filter((x) => items.includes(x)), ...(own ? [own] : [])]; else if (own) f[st.key] = own;
  return st.key === 'love' || [].concat(f[st.key] || []).length > 0;
};
const forward = () => { const f = db.draft; note = ''; if (f.only ? WORDS.setup[f.at].type === 'card' : f.at === WORDS.setup.length - 1) return finishSetup(); f.at++; return show('setup'); };

/* ---------- a made-up child to look around with ---------- */
const makeSample = () => {
  const c = (n, kind, when, does, means, helps) => ({ id: 's' + n, kind, when, does, means, helps, made: today() });
  db = { ...blank(), child: { name: 'Arjun', sex: 'Boy', care: [], careNote: '', loves: ['Water'] }, cards: [c(1, 'upset', 'The mixer runs', ['Covered his ears', 'Hummed'], 'too loud', 'standing by the door'), c(2, 'want', 'he wants something', ['Pulls your hand', 'Signs'], 'I want it', 'waiting for his sign'), c(3, 'no', 'he doesn\'t want it', ['Pushes it away', 'Turns his face'], 'no', 'leaving it beside him'), c(4, 'happy', 'he has water', ['Hums or sings', 'Jumps'], 'I\'m happy', ''), c(5, 'pain', 'he is hurt', ['Goes quiet'], 'it hurts', '')] };
  for (let n = 40; n > 0; n--) { if (n % 8 === 3) continue; const t = new Date(); t.setDate(t.getDate() - n); const plan = makePlan(), hard = n % 4 === 1 || n % 9 === 0 ? 1 : 0, pickAt = plan.slice(0, 3).map((q, k) => (n * (k + 2) + k) % (q.opts.length - 1)); const a = [...pickAt, n % 11 ? 0 : 1, hard].map((i, k) => ({ i, t: plan[k].opts[i].t })); db.days[iso(t)] = { plan, a, ...(hard ? { hard: { seen: ['Cried or screamed'], worst: '', told: [['What came just before?', n % 3 ? 'Had to wait' : 'Noise'], ['What happened next?', 'I held him']], at: 0, end: 1 } } : {}) }; }
};

/* ---------- taps ---------- */
const DO = {
  begin: () => show('setup'),
  sample: () => { sample = true; makeSample(); return show('home'); },
  leave: () => { sample = false; db = blank(); load(); month = picked = null; card = 0; return show(db.child ? 'home' : 'welcome'); },
  next: () => { if (keep()) return forward(); note = WORDS.setup[db.draft.at].type === 'name' ? '' : 'Tap one, or write it in your words.'; if (note) return show('setup'); $('#own').focus(); },
  skip: () => { db.draft.story = ''; return forward(); },
  back: () => { keep(); note = ''; db.draft.at--; return show('setup'); },
  one: (v) => { db.draft[WORDS.setup[db.draft.at].key] = v; $$('.tag').forEach((t) => t.setAttribute('aria-pressed', t.dataset.v === v)); return wait(160).then(forward); },
  many: (v) => { const f = db.draft, st = WORDS.setup[f.at], alone = [WORDS.unsure, st.none], own = ($('#own')?.value || '').trim(); let a = (f[st.key] || []).filter((x) => st.list.includes(x) || x === WORDS.unsure);
    a = a.includes(v) ? a.filter((x) => x !== v) : alone.includes(v) ? [v] : [...a.filter((x) => !alone.includes(x)), v]; f[st.key] = a; if (own && st.key !== 'care') f[st.key] = [...a, own]; $$('.tag').forEach((t) => t.setAttribute('aria-pressed', a.includes(t.dataset.v))); save(); },
  sew: (v, b) => { const o = openDay().plan[openDay().a.length].opts[+v]; if (o.fresh) { writing = true; return show('today', true).then(() => $('#own').focus()); } return sewn(+v, '', b); },
  fresh: () => { const t = $('#own').value.trim(); if (!t) return $('#own').focus(); writing = false; return sewn(openDay().plan[openDay().a.length].opts.findIndex((o) => o.fresh), t); },
  unwrite: () => { writing = false; return show('today', true); },
  undo: () => { const d = getDay(today()); d.a.pop(); delete d.hard; return show('today'); },
  saw: (v, b) => { const h = getDay(today()).hard, on = h.seen.includes(v); h.seen = on ? h.seen.filter((x) => x !== v) : [...h.seen, v]; h.worst = ''; b.setAttribute('aria-pressed', !on); $('[data-do=sawall]').disabled = !h.seen.length; save(); },
  sawall: () => { getDay(today()).hard.at = 1; return show('hard'); },
  worst: (v) => { const h = getDay(today()).hard; h.worst = v; h.at++; return show('hard'); },
  tell: async (v) => { const h = getDay(today()).hard, l = hardList(h), x = l[h.at]; h.told.push([say(x.ask), say(v)]); if (h.at + 1 < l.length) h.at++; else h.end = 1; save(); if (x.warn && x.warn[v]) await warn(x.warn[v]); return show('hard'); },
  hardback: () => { const h = getDay(today()).hard, l = hardList(h); h.at--; if (l[h.at].list && !l[h.at].worst) h.told.pop(); return show('hard'); },
  enough: () => { getDay(today()).hard.end = 1; return show('done'); },
  day: (v) => { picked = v; $$('[data-do=day]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.v === v)); $('#day').innerHTML = detail(); stage(); },
  older: () => shift(-1), newer: () => shift(1),
  turn: () => { card = (card + 1) % db.cards.length; return show('cards'); },
  edit: () => { editing = true; sure = false; return show('cards'); }, unedit: () => { editing = false; return show('cards'); },
  savecard: () => { const c = db.cards[card], v = (k) => $('#e-' + k).value.trim(); Object.assign(c, { when: v('when') || c.when, does: v('does').split(',').map((x) => up(x.trim())).filter(Boolean), means: v('means'), helps: v('helps') }); editing = false; return show('cards'); },
  delcard: () => { if (!sure) { sure = true; $('[data-do=delcard]').textContent = 'Tap again to delete'; return; } db.cards.splice(card, 1); card = 0; editing = sure = false; return show('cards'); },
  addcard: () => { db.draft = { at: 3, only: 1 }; return show('setup'); },
  export: async () => { const text = JSON.stringify({ app: 'cue-pathfinder', ...db }), name = `pathfinder-${today()}.json`, file = new File([text], name, { type: 'application/json' });
    try { if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] }); else { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); } note = 'Keep the copy somewhere private.'; } catch (e) { note = e.name === 'AbortError' ? '' : 'The copy could not be saved here.'; } await show('settings'); note = ''; },
  import: () => { $('#file').click(); },
  wipe: () => { if (!sure) { sure = true; $('[data-do=wipe]').textContent = `Tap again to delete everything about ${child().name}`; return; } sure = false; db = blank(); try { localStorage.removeItem(KEY); } catch {} month = picked = null; card = 0; return show('welcome'); }
};
// past midnight, an open question belongs to yesterday: start the new day instead of saving to the wrong one
let opened = today(); const stale = () => { if (opened === today() || page === 'setup') return false; opened = today(); month = null; writing = false; show('home'); return true; };
const shift = (n) => { const [y, m] = month.split('-').map(Number); month = iso(new Date(y, m - 1 + n, 1)).slice(0, 7); picked = null; return show('month'); };

document.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-do]'); if (!b || busy || b.disabled) return; if (stale()) return; busy = true;
  const act = b.dataset.do; if (act !== 'wipe' && act !== 'delcard') sure = false;
  try { if (DO[act]) await DO[act](b.dataset.v, b); else { editing = writing = false; note = ''; await show(act); } } finally { busy = false; }
});
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'own' && e.target.tagName === 'INPUT') { e.preventDefault(); $('.go', $('#view'))?.click(); } });
document.addEventListener('change', async (e) => {
  if (e.target.id !== 'file' || !e.target.files[0]) return;
  try { const d = JSON.parse(await e.target.files[0].text()); if (d.app !== 'cue-pathfinder' || !d.child?.name || !Array.isArray(d.cards)) throw 0; delete d.app; sample = false; db = { ...blank(), ...d }; save(); month = picked = null; card = 0; await show('home'); } catch { note = 'That file isn\'t a Pathfinder copy.'; await show('settings'); note = ''; }
});
// what is half-typed in the intake survives a phone call or a closed app
document.addEventListener('input', (e) => { if (e.target.id === 'own' && page === 'setup') { keep(); save(); } });
addEventListener('popstate', () => { if (!busy) { editing = writing = false; show(location.hash.slice(1) || 'home'); } });
// left open overnight: come back to the new day
document.addEventListener('visibilitychange', () => { if (!document.hidden) stale(); });

Quilt.start($('#quilt')); load(); window.claude?.hot?.snapshot?.(() => ({}));
show(db.child ? location.hash.slice(1) || 'home' : db.draft.at ? 'setup' : 'welcome');
if ('serviceWorker' in navigator && isSecureContext && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => {});
