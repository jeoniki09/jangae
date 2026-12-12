'use strict';
/* ---------- AI 매칭: two AI teams (1:1 up to 3:3), rules, special rules, the 1000-game sim ---------- */
const ai = Object.assign({ rules: { domain: true, rct: true, bf: true, rest: true }, first: -1, env: 'random', muts: {}, awake: {} }, store.get('ai', {}));
ai.env = fixEnv(ai.env);
const saveAi = () => store.set('ai', ai);
const AI_LABELS = ['A팀', 'B팀'];
const aiTeams = makeTeams($('aTeams'), $('aGrid'), AI_LABELS, store.get('aiTeams', [['yuta'], ['toji']]), st => {
  store.set('aiTeams', st.T);
  if (curView === 'ai') { renderAi(); hideCast(); teamScene(st.lineup()); }
});
const AI_RULES = [['domain', '영역전개', '영역을 펼치고 받아칠 수 있어요.'], ['rct', '반전술식', '반전술식으로 회복할 수 있어요.'], ['bf', '크리티컬', '타격이 크리티컬로 터질 수 있어요.'], ['rest', '자연회복', '한 턴 쉬고 회복할 수 있어요.']];
function aiOpts() {
  const L = aiTeams.lineup(), ids = L[0].concat(L[1]), o = { hp: {}, atk: {}, awaken: {} };
  if (!ai.rules.domain) o.noDomain = true;
  if (!ai.rules.rct) o.noRct = true;
  if (!ai.rules.bf) o.noBf = true;
  if (!ai.rules.rest) o.noRest = true;
  if (ai.first === 0 || ai.first === 1) o.first = ai.first;
  const R = ai.muts;
  if (R.ceInf) o.ceInf = true;
  if (R.bf) o.bfRate = 4;
  if (R.seal) o.noDomain = true;
  if (R.noheal) { o.noRct = true; o.noRest = true; }
  for (const id of ids) {
    const hp = (R.giant ? 3 : 1) * (R.glass ? 0.5 : 1), atk = R.glass ? 2 : 1;
    if (hp !== 1) o.hp[id] = hp;
    if (atk !== 1) o.atk[id] = atk;
    if (ai.awake[id]) o.awaken[id] = true;
  }
  for (const k of ['hp', 'atk', 'awaken']) if (!Object.keys(o[k]).length) delete o[k];
  return Object.keys(o).length ? o : null;
}
// what is changed from the default rules, in a few words (shown on the closed panel)
function aiRuleNote() {
  const L = aiTeams.lineup(), ids = L[0].concat(L[1]), out = [];
  for (const [k, lab] of AI_RULES) if (!ai.rules[k]) out.push(lab + ' 없음');
  if (ai.first === 0 || ai.first === 1) out.push(AI_LABELS[ai.first] + ' 선공');
  for (const R of LAB_RULES) if (ai.muts[R.k]) out.push(R.name);
  const aw = ids.filter(id => ai.awake[id]);
  if (aw.length) out.push('극단적인 능력 ' + aw.map(shortOf).join('·'));
  return out.length ? out.join(' · ') : '기본 규칙';
}
function toggleRow(lab, sub, get, set, lead) {
  const row = el('div', 'tg');
  const tx = el('div'); tx.append(el('b', '', lab), el('span', '', sub));
  const sw = el('button', 'sw'); sw.type = 'button'; sw.setAttribute('role', 'switch'); sw.setAttribute('aria-checked', String(get())); sw.setAttribute('aria-label', lab);
  const flip = () => { set(!get()); sw.setAttribute('aria-checked', String(get())); };
  sw.addEventListener('click', ev => { ev.stopPropagation(); flip(); });
  row.addEventListener('click', flip);
  if (lead) row.append(lead);
  row.append(tx, sw);
  return row;
}
function renderAi() {
  aiTeams.render();
  const L = aiTeams.lineup(), ok = aiTeams.ok();
  $('aHint').textContent = ok ? lineupHint(L, AI_LABELS) : '위에서 팀을 누르고 캐릭터를 골라요. 팀마다 1~' + TEAM_MAX + '명이에요.';
  $('aGo').disabled = !ok; $('aSim').disabled = !ok;
  const size = L[0].length + ':' + L[1].length;
  $('aSize').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === size)));
  const rl = $('aRules'); rl.textContent = '';
  for (const [k, lab, sub] of AI_RULES) rl.append(toggleRow(lab, sub, () => !!ai.rules[k], v => { ai.rules[k] = v; saveAi(); $('aRuleNote').textContent = aiRuleNote(); }));
  const fs = $('aFirst'); fs.textContent = '';
  for (const [v, lab] of [[-1, '무작위'], [0, 'A팀'], [1, 'B팀']]) {
    const b = el('button', '', lab); b.type = 'button'; b.setAttribute('aria-pressed', String(ai.first === v));
    b.addEventListener('click', () => { ai.first = v; saveAi(); renderAi(); });
    fs.append(b);
  }
  const g = $('aMuts'); g.textContent = '';
  for (const R of LAB_RULES) {
    const b = el('button', 'mut'); b.type = 'button'; b.setAttribute('aria-pressed', String(!!ai.muts[R.k]));
    const ic = el('i', '', R.i); 
    b.append(ic, el('b', '', R.name), el('span', '', R.sub));
    b.addEventListener('click', () => { ai.muts[R.k] = !ai.muts[R.k]; b.setAttribute('aria-pressed', String(ai.muts[R.k])); saveAi(); $('aRuleNote').textContent = aiRuleNote(); });
    g.append(b);
  }
  const a = $('aAwake'); a.textContent = '';
  const ins = L[0].concat(L[1]);
  if (!ins.length) a.append(el('p', 'empty-note', '팀에 넣은 캐릭터가 여기 나와요.'));
  for (const id of ins) a.append(toggleRow(shortOf(id) + ' · ' + AWAKE[id][0], AWAKE[id][1], () => !!ai.awake[id], v => { ai.awake[id] = v; saveAi(); $('aRuleNote').textContent = aiRuleNote(); }, avatar(id)));
  $('aRuleNote').textContent = aiRuleNote();
  envCards($('aEnv'), ai.env, id => { ai.env = id; saveAi(); setTheme(previewEnv(id)); renderAi(); });
}
$('aSize').querySelectorAll('button').forEach(b => b.addEventListener('click', () => { const [n0, n1] = b.dataset.v.split(':').map(Number); aiTeams.size(n0, n1); }));
const aiMode = () => ({ kind: 'ai', title: 'AI 매칭', back: 'ai', env: ai.env, tags: aiOpts() ? ['규칙 변경'] : [] });
$('aGo').addEventListener('click', () => { if (aiTeams.ok()) launch(aiTeams.lineup(), aiOpts(), aiMode()); });
$('aSim').addEventListener('click', () => { if (aiTeams.ok()) openSim(aiTeams.lineup(), aiOpts()); });
$('aTour').addEventListener('click', () => showScreen('tour'));
