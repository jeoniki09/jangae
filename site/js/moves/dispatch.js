'use strict';
/* ---------- which function stages which move (add a new move here) ---------- */
const ACT_FX = {
  strike: doMelee, claw: doMelee, slash: doMelee, blunt: doMelee, hammer: doMelee, fist: doMelee, mstrike: doAeu, nocare: doNocare, pcbang: doPcbang,
  blue: doBlue, red: doRed, purple: doPurple, selfPurple: doPurple,
  dismantle: doDismantle, cleave: doCleave, fuga: doFuga, world: doWorld, tool: doTool,
  speech: doSpeech, rika: doRika, beam: doBeam, copy: doCopy, angying: doAngying,
  ratio: doRatio, rope: doRope, collapse: (A, D, e) => doCollapseOne(A, D, e),
  nail: doNail, resonance: doResonance,
  cloud: doWeapon, soul: doWeapon, spear: doWeapon,
  paw: doPaw, belly: doBelly, drum: doDrum,
  rod: doRod, bolt: doBolt, thunder: doThunder,
  gfist: doMelee, curse: doCurse, bite: doBite, uzumaki: doUzumaki,
  jfist: doMelee, insects: doInsects, erupt: doErupt, meteor: doMeteor,
  pen: doMelee, quiz: doQuiz, book: doBook, exam: doExam,
  dribble: doMelee, cross: doCross, three: doThree, dunk: doDunk,
  stick: doMelee, flash: doFlash, shot: doShot,
  tap: doMelee, copycat: doCopycat, first: doFirst, prodigy: doProdigy,
  // (V66) 야동 · 제웅
  bag: doMelee, heel: doHeel, kiss: doKiss, monster: doMonster, twirl: (A, D, e) => doCollapseOne(A, D, e),
  butt: doMelee, poke: doPoke, drill: doDrill, rise: doRise, missile: doMissile,
  // (V77) 코윤 · 재규
  jab: doMelee, poison: doPoison, seize: doSeize, lefthook: doLefthook, counter: doCounter,
  liftG: doMelee, liftJ: doMelee, passG: doPass, passJ: doPass, dribG: doDrib, dribJ: doDrib, shootG: doShoot, shootJ: doShoot,
  // (V5.7) 자홈
  hairWhip: doMelee, sauce: doSauce, ramja: doRamja, zerotwo: doZerotwo
};
const BIG_SIDE = new Set(['zerotwo', 'lefthook', 'shootJ', 'purple', 'selfPurple', 'fuga', 'world', 'beam', 'resonance', 'drum', 'thunder', 'uzumaki', 'meteor', 'exam', 'dunk', 'shot', 'prodigy', 'monster', 'missile', 'rise']);
async function doAct(e) {
  const A = e.shk ? shikiBody(e.shk) || F[e.a] : F[e.a];
  const D = e.sub ? shikiBody(e.sub) || F[e.d] : F[e.d]; // a blow meant for 익배 lands on 대하율
  if (!A || !D || !A.on) { hud(e); return wait(200); }
  if (BIG_SIDE.has(e.mv)) camSideFor(e.a);
  hudTurn(e.a);
  try {
    if (e.shk && SHIKI_FX[e.shk]) await SHIKI_FX[e.shk](A, D, e);
    else if (ACT_FX[e.mv]) await ACT_FX[e.mv](A, D, e);
    else await landHit(A, D, e);
  } finally {
    unAmp(A);
    if (cam.shot) camFree(3.5);
    if (!A.down && !A.trance) A.hold = false;
    if (!D.down && !D.trance) D.hold = false;
    A.flail = 0;
  }
}
