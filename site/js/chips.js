'use strict';
/* status chips per fighter (V78: only what matters right now, in a few words: one 공격력/방어력 total, a transformation or a
   charge that is up, and what is being done to this fighter. Cooldowns and standing passives are in the codex, not here.) */
// 간이영역 is up while the domain it was cast against is still open
const simpleOn = (f, s) => !!f.simpleVs && !!s[f.simpleVs] && s[f.simpleVs].dom > 0;
const pctOf = v => Math.round(v * 1000) / 10; // a whole percent, or one decimal when it isn't (형진's 공부: 1.5% a stage)
// 한길's 최강: the highest attack increase among the enemies still standing
const strongestOf = (id, f, s) => (id !== 'gojo' ? 0 : Math.max(0, ...Object.keys(s).filter(k => s[k].team !== f.team && s[k].hp > 0).map(k => atkBonus(s[k], k))));
function chipsFor(id, f, s) {
  if (f.hp <= 0) return [['전투 불능', 'warn']];
  const out = [];
  const allies = Object.keys(s).filter(k => k !== id && s[k].team === f.team && s[k].hp > 0);
  // an enemy domain open on this fighter (천여주박 is outside every domain)
  const foeDom = k => !f.hr && Object.keys(s).some(x => s[x].team !== f.team && s[x].hp > 0 && s[x].dom > 0 && CHAR[x] && CHAR[x].domain === k);
  // ---- 1. the totals, built the way the engine applies them ----
  let atk = 1 + atkBonus(f, id); // the engine's own formula
  if (id === 'jaegyu' && duoAtk(f, id) < 1) atk *= duoAtk(f, id); // AURA below 0
  const best = strongestOf(id, f, s);
  if (best > 0) atk *= 1 + best;
  if (foeDom('swords') && TUNE.swordAtk) atk *= 1 - TUNE.swordAtk;
  if (f.peeA > 0) atk *= Math.max(0.1, 1 - TUNE.peeAtk * f.peeA);
  if (f.atkK && f.atkK !== 1) atk *= f.atkK;
  let own = defOf(f.id ? f : Object.assign({ id }, f)), cut = 0, more = 1; // the engine's own-defence list
  if (f.pcroom > 0) own += TUNE.pcroomCut;
  if (f.peeD > 0) more *= 1 + TUNE.peeDef * f.peeD;
  if (f.wound > 0) more *= 1 + TUNE.drillCut;
  if (id === 'gojo' && !f.burnout && !f.amp) cut += (1 - TUNE.infinityGuard) + (f.sixEyes ? TUNE.sixEyesCut : 0);
  const A = Math.round((atk - 1) * 100), D = Math.round(Math.min(TUNE.defCap || 0.9, 1 - (1 - Math.min(0.9, cut)) * (1 - Math.min(0.9, own)) * more) * 100); // whole percents
  if (A) out.push(['공격력 ' + (A < 0 ? '−' : '+') + Math.abs(A) + '%', A < 0 ? 'warn' : 'hot']);
  if (D) out.push(['방어력 ' + (D < 0 ? '−' : '+') + Math.abs(D) + '%', D < 0 ? 'warn' : 'on']);
  if (best > 0) out.push(['최강 · 상대 공격력 +' + Math.round(best * 100) + '% 복사', 'hot']);
  // ---- 2. what is up on this fighter right now (a transformation, a charge) ----
  if (f.dom > 0) out.push(['영역 · ' + f.dom + '턴', 'hot']);
  if (simpleOn(f, s)) out.push(['간이영역', 'hot']);
  if (f.amp) out.push(['영역전연', 'hot']);
  if (f.zone > 0) out.push(['크리티컬 존', 'hot']);
  if (id === 'gojo' && f.burnout > 0) out.push(['방패 멈춤', 'warn']);
  else if (id === 'yuta') { if (f.rika > 0) out.push(['우유 원샷 · ' + f.rika + '턴', 'hot']); if (f.gap) out.push(['미세한 틈새 ' + pctOf(TUNE.gapP[f.gap - 1]) + '%', 'hot']); }
  else if (id === 'nanami') { const lv = f.dress || 0; if (lv) out.push([lv >= TUNE.dressMax ? '완전한 여장괴물' : '여장 ' + lv + '/' + TUNE.dressMax, lv >= TUNE.monsterAt ? 'hot' : 'on']); }
  else if (id === 'toji' && f.tired) out.push(['체력 바닥', 'warn']);
  else if (id === 'panda') { if (f.gorilla > 0) out.push(['폭식 · ' + f.gorilla + '턴', 'hot']); if (allies.length && f.hp > f.maxHp * TUNE.tankAt) out.push(['탱커', 'on']); }
  else if (id === 'megumi') { const dae = (f.summons || []).find(x => x.k === 'mahoraga'); if (dae) out.push(['최홍림' + (dae.left < 99 ? ' · ' + dae.left + '턴' : ''), 'hot']); if (f.pcroom > 0) out.push(['PC방 · ' + f.pcroom + '턴', 'hot']); }
  else if (id === 'kashimo') { if (f.amber > 0) out.push(['대폭발 · ' + (f.amber + (f.amberFresh ? 1 : 0)) + '턴', 'hot']); if (f.liz) out.push(['리즈시절', 'hot']); }
  else if (id === 'geto' && f.spirits) out.push(['덩어리 ×' + f.spirits, 'on']);
  else if (id === 'hyungjin' && f.study) out.push(['공부 ' + f.study + '/' + TUNE.studyMax, f.study >= TUNE.studyMax ? 'hot' : 'on']);
  else if (id === 'hongchan' && f.mirror > 0) out.push(['거울 준비', 'hot']);
  else if (id === 'koyun' && f.brain >= TUNE.brainEvery) out.push(['브레인 악셀 준비', 'hot']);
  if (id === 'koyun' && Object.keys(s).some(x => s[x].team !== f.team && s[x].hp > 0 && LEFT_FOES.has(x))) out.push(['좌익', 'hot']); // (V5.7)
  else if (id === 'jaegyu') out.push([f.auraInf ? 'AURA +무한' : 'AURA ' + (f.aura || 0), f.auraInf || (f.aura || 0) > 0 ? 'hot' : (f.aura || 0) < 0 ? 'warn' : '']); // (V5.7) 규언
  else if (id === 'jaegyuJ' && f.hype > 0) out.push(['신남', 'hot']); // (V5.7) 재원
  if (f.resting) out.push(['휴식 중', 'on']);
  // ---- 3. what is being done to this fighter ----
  if (f.stun > 0) out.push(['행동 불가', 'warn']);
  else if (f.bind > 0) out.push(['기본 공격만 · 고함', 'warn']);
  else if (f.burnout > 0 && id !== 'gojo') out.push(['기본 공격만', 'warn']);
  if (f.poison > 0) out.push(['독 ' + f.poison + '겹', 'warn']);
  if (f.peeA > 0 || f.peeD > 0) out.push(['젖음 · 회복 불가', 'warn']);
  if (f.wound > 0) out.push(['상처 ' + f.wound + '턴', 'warn']);
  if (f.scald > 0) out.push(['근육통 ' + f.scald + '턴', 'warn']);
  if (f.nails > 0) out.push(['광대 자국 ×' + f.nails, 'warn']);
  if (f.charge > 0) out.push(['여드름 ×' + f.charge, 'warn']);
  if (foeDom('garden')) out.push(['주력 ' + TUNE.gardenCost + '배', 'warn']);
  if (foeDom('hell')) out.push(['때리면 반사', 'warn']);
  if (foeDom('social')) out.push(['증가 몰수', 'warn']); // (V5.7) 사회주의
  return out;
}
