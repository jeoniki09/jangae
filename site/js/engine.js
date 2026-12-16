// ===== Battle engine v2 (pure, no DOM): 1–3 fighters per team (1:1 up to 3:3) =====
// Fighters are identified by character id: gojo, sukuna, yuta, nanami, nobara, toji, megumi, panda, kashimo, geto, jogo,
// hyungjin, hochang, hongchan, chaeho. Teams are 0 (left) and 1 (right).
const MAXHP = 1000;
const CHAR_IDS = ['gojo', 'yuta', 'nanami', 'nobara', 'toji', 'megumi', 'panda', 'kashimo', 'koyun', 'jaegyu', 'jaegyuJ', 'geto', 'jogo', 'hyungjin', 'hochang', 'hongchan', 'chaeho', 'jahom'];
// (V77) not out yet: only 관리자 모드 can pick them (the engine plays them like anyone else)
const UNRELEASED = ['hochang', 'jogo', 'geto', 'chaeho', 'hongchan', 'hyungjin', 'jahom']; // (V78) 코윤 too, (V80) 익배 too, (V5.4) 익배 released, (V5.7) 코윤 released
const CHAR = {
  // 주력 comes back TUNE.regen after each of a fighter's own actions (형진's 모범생, 풀메이크업 and 숙성 4단계 add to it)
  gojo:   { hp: 1500, ceStart: 140, ceMax: 160, rctMax: 3, domain: 'void',   domStr: 4 },   // 반전술식 = 황금 사과
  sukuna: { hp: 10000, ceStart: 0, ceMax: 0,  rctMax: 0, domain: null,     domStr: 0 },   // (V66) 67급: no ability at all — 10000 HP and a fixed, unstoppable 200 a blow
  yuta:   { hp: 1500, ceStart: 160, ceMax: 180, rctMax: 5, domain: 'swords', domStr: 3 },   // 반전술식 = 우유 한 잔
  nanami: { hp: 1500, ceStart: 120, ceMax: 140, rctMax: 3, domain: 'toilet', domStr: 3 },   // (V66) 특급: 여장 → 여장괴물, a stage every 5 game turns; domain 「오줌받아라」
  nobara: { hp: 1000, ceStart: 90,  ceMax: 110, rctMax: 0, domain: 'hell',   domStr: 2 },   // (V66) 2급: pointy cheekbones; domain 「광대지옥」
  toji:   { hp: 1250, ceStart: 0,   ceMax: 0,   rctMax: 0, domain: null,     domStr: 0 },  // 천여주박: no cursed energy at all (V66 1급: 1400)
  megumi: { hp: 1000, ceStart: 80,  ceMax: 100, rctMax: 0, domain: 'garden', domStr: 1 }, // 가스라이팅: 대하율 fights in his place for a while
  panda:  { hp: 1000, ceStart: 80,  ceMax: 100, rctMax: 2, domain: null,     domStr: 0 },  // 조바오: the tank (V43; V66 2급: 1400)
  kashimo: { hp: 1250, ceStart: 100, ceMax: 120, rctMax: 0, domain: null,     domStr: 0 },  // 전하를 띤 주력, and 환수호박 once (it costs him his body)
  geto:   { hp: 1000, ceStart: 80,  ceMax: 100, rctMax: 0, domain: null,     domStr: 0 },  // 주령조술: fights with the curses he has swallowed
  jogo:   { hp: 1000, ceStart: 80,  ceMax: 100, rctMax: 2, domain: null,     domStr: 0 },   // 반전술식 = 프로틴 원샷 (V66: no domain)
  hyungjin: { hp: 1000, ceStart: 80, ceMax: 100, rctMax: 0, domain: null,   domStr: 0 },  // 형진 (공부): 공부 단계 0–100, +1% damage and +1% defence a stage
  hochang: { hp: 1000, ceStart: 80, ceMax: 100, rctMax: 0, domain: null,   domStr: 0 },  // 호창 (농구) (V66: no domain; 1200)
  hongchan: { hp: 1000, ceStart: 80, ceMax: 100, rctMax: 0, domain: null,   domStr: 0 },  // 홍찬 (거울 셀카)
  chaeho: { hp: 1000, ceStart: 80, ceMax: 100, rctMax: 1, domain: null,     domStr: 0 },  // 반전술식 = 이게 왜 되지?   // 채호 (재능충): any blow can turn out brilliant
  koyun:  { hp: 1000, ceStart: 80, ceMax: 100, rctMax: 1, domain: 'social', domStr: 1 }, // (V5.7) 영역전개 「사회주의」  // (V77) 코윤 (좌파·왼손·재산몰수·독): 브레인 악셀 reads and cancels a technique
  jaegyu: { hp: 1000, ceStart: 50, ceMax: 70,  rctMax: 0, domain: null,     domStr: 0 },  // (V5.7) 규언 (V77–V5.6 one half of 재규): AURA
  jaegyuJ: { hp: 1000, ceStart: 50, ceMax: 70, rctMax: 0, domain: null,     domStr: 0 },  // (V5.7) 재원 (V77–V5.6 the other half of 재규): 신남
  jahom:  { hp: 1000, ceStart: 80, ceMax: 100, rctMax: 0, domain: null,     domStr: 0 }   // (V5.7) 자홈 (짜파게티 머리·람자홈자홈자홈·제로투): 흥
};
// block = 방패's chance to stop the move when it is aimed at 한길 (V79: set by slot below SLOTS — V5.6: 평타 40%, 능력1 30%, 능력2 20%, 능력3·능력4 10%).
// Every non-domain technique and basic strike can be blocked while 방패 stands (a domain's own hits and the sure hits inside one can't).
const MOVES = {
  // 고죠 사토루
  strike:     { cost: 0,  min: 60,  max: 75, bf: true },
  blue:       { cost: 20, min: 90,  max: 120,  block: 0.30 },    // the target is burned out (술식 소진) for its next action blueBurn of the time
  red:        { cost: 30, min: 115,  max: 140, block: 0.20 },
  purple:     { cost: 30, min: 190, max: 235, block: 0.10 },
  selfPurple: { cost: 50, min: 230, max: 275, block: 0.10 },   // 자폭 허식 「자」: cannot be dodged, may hurt 고죠 too
  // 료멘 스쿠나
  claw:       { cost: 0,  min: 200, max: 200 },   // (V66) 하율's only blow: always 200, and nothing can stop or soften it (hit: fixed)
  dismantle:  { cost: 20, min: 165,  max: 220, block: 0.30 },
  cleave:     { cost: 35, min: 205, max: 265, block: 0.20 },
  fuga:       { cost: 60, min: 300, max: 355, block: 0.20 },
  world:      { cost: 60, min: 380, max: 435, block: 0.10 },   // ignores every defence and can't be dodged (see hit)
  tool:       { cost: 0,  min: 35,  max: 65 },    // 주구: follow-up right after 스쿠나's own attack; 무하한 can't block it
  angying:    { cost: 0,  min: 45,  max: 75,  block: 0.40 },   // 큰 놈 사냥 (홍림, not giant): an extra 「앙잉..」 blow after each attack of his turn
  // 옷코츠 유타
  slash:      { cost: 0,  min: 120, max: 145,  block: 0.40, bf: true },
  speech:     { cost: 15, min: 100,  max: 130,  block: 0.30 },   // 주언 「움직이지 마」: a blast of voice that binds the target to strikes and 반전술식, and hurts 유타's throat
  rika:       { cost: 30, min: 185, max: 230, block: 0.20 },
  beam:       { cost: 35, min: 210, max: 265, block: 0.10 },   // 순애: only while 리카 is fully manifested
  copy:       { cost: 30, min: 0,   max: 0 },     // 카피: only while 리카 is fully manifested; the copied technique's damage ×2 (max 500)
  // 나나미 켄토
  blunt:      { cost: 0,  min: 75,  max: 100, block: 0.40, bf: true },   // (V77) 야동's basic: 립스틱 바르기
  ratio:      { cost: 25, min: 55,  max: 85, block: 0.30, bf: true },   // 십할주법 7:3: a chance to hit the weak point
  collapse:   { cost: 40, min: 95, max: 130, block: 0.20 },   // 와류: hits every enemy, may stop them (never a black flash)
  rope:       { cost: 0,  min: 50,  max: 75, bf: true }, // 주구 「흑승」: right after 나나미's own attack, 3 per battle; ignores every defence; can black-flash
  // (V66) 야동: wants to be a woman — the dress turns her, stage by stage, into a 여장괴물
  bag:        { cost: 0,  min: 85,  max: 110,  block: 0.40, bf: true },  // 핸드백 후리기
  heel:       { cost: 10, min: 115, max: 140, block: 0.30 },            // 하이힐 찍기: may stop the target a turn (heelStun)
  kiss:       { cost: 30, min: 145, max: 180, block: 0.20 },            // 뽀뽀 세례: kissDrain of what lands comes back as HP; kissCd
  twirl:      { cost: 30, min: 140, max: 170, block: 0.20 },            // 드레스 회오리: every enemy, may stop them (twirlStun); twirlCd
  monster:    { cost: 35, min: 255, max: 300, block: 0.10 },            // 여장괴물 강림: from stage monsterAt; through every damage cut; monsterCd
  // (V66) 제웅: the pointy cheekbones (no more 광대 자국)
  butt:       { cost: 0,  min: 75,  max: 100, block: 0.40, bf: true },  // 광대 박치기
  poke:       { cost: 10, min: 115, max: 130, block: 0.30 },            // 뾰족 광대 찌르기: through the target's own damage cut
  drill:      { cost: 15, min: 145, max: 160, block: 0.20 },            // 광대 드릴: the target takes drillCut more for drillTurns of its turns
  rise:       { cost: 35, min: 160, max: 195, block: 0.10 },            // 광대 승천: may stop the target a turn (riseStun)
  missile:    { cost: 35, min: 215, max: 250, block: 0.10 },            // 광대 미사일: missileCd
  // 쿠기사키 노바라 (추령주법) — before V66
  hammer:     { cost: 0,  min: 50,  max: 75,  block: 0.40, bf: true }, // a hit drives 1 nail in
  nail:       { cost: 20, min: 75,  max: 105,  block: 0.30 },   // 못 박기: a hit leaves 3 nails in the target
  hairpin:    { cost: 30, min: 35,  max: 50 },    // 「비녀」: damage per nail; every nail in every enemy goes off. Nails already inside: 무하한 can't block
  resonance:  { cost: 45, min: 125,  max: 170 },   // 「공명」: straw doll + the nails in the target (+resNail each, all used up); ignores every defence
  // 후시구로 토우지 (천여주박: every move is the body or a cursed tool, so nothing costs 주력 — cooldowns instead)
  fist:       { cost: 0,  min: 85, max: 110, block: 0.40 },  // no 크리티컬: it takes cursed energy
  cloud:      { cost: 0,  min: 170, max: 205, block: 0.20 },  // 유운: a three-section staff that hits as hard as its wielder
  soul:       { cost: 0,  min: 115, max: 140, block: 0.30 },  // 석혼도: cuts the soul, so damage reduction (진화·적응·완전현현·…) doesn't help
  spear:      { cost: 0,  min: 140, max: 170 },               // 천역모: cancels techniques on contact — 무하한 can't stop it (nor 토우지's next blow), the target burns out
  // 익배: 아으 (his strike), 안궁금해 (seals the target's next technique), 스카ㄱㄱ (a "study café" that is really a PC방: the target loses a turn),
  // 가스라이팅 (대하율 fights in his place for TUNE.gaslightTurns of his turns), and 대하율's blow: 하율's basic (겨드랑이 펀치) at twice its damage, no 크리티컬 (engine id stays 'mahoraga')
  mstrike:    { cost: 0,  min: 80, max: 100,  block: 0.40, bf: true },
  nocare:     { cost: 15, min: 110, max: 130, block: 0.30 },
  pcbang:     { cost: 35, min: 130, max: 160, block: 0.20 },
  gaslight:   { cost: 30, min: 0,   max: 0 },
  mahoraga:   { cost: 0,  min: 140, max: 185, block: 0.40 },
  // 조바오 (돌연변이 주해): 판다 핵 by default, 고릴라 핵 for a few turns, and a spare core that gets him back up once
  paw:        { cost: 0,  min: 80,  max: 100,  block: 0.40, bf: true },
  belly:      { cost: 15, min: 115, max: 130, block: 0.30 },   // 배치기: may knock the target off its feet for a turn
  gorilla:    { cost: 20, min: 0,   max: 0 },                  // 고릴라 핵: switch cores, then a punch at once
  drum:       { cost: 35, min: 170, max: 200, block: 0.20 },   // 드러밍 비트 (고릴라 핵 only): the impact passes through guard and 무하한's cut
  // 카시모 하예성: his cursed energy carries a charge — 여의봉 leaves 전하 in what it hits, 방전 follows it home
  rod:        { cost: 0,  min: 65,  max: 95,  block: 0.40, bf: true }, // 여의봉: a landed blow leaves 1 전하 (3 at most)
  bolt:       { cost: 30, min: 65,  max: 100, block: 0.30 },   // 방전: +boltPer for every 전하 in the target (all used up); a full charge stops it a turn; 천여주박 can't slip it
  amber:      { cost: 0,  min: 0,   max: 0 },                  // 환수호박: once — the body turns into lightning, then breaks
  thunder:    { cost: 30, min: 170, max: 210, block: 0.10 },   // 뇌격 (환수호박 only): as fast as light — 육안 can't read it, 무하한 can't slow it, nobody slips it
  wave:       { cost: 20, min: 150, max: 170, block: 0.20 },   // 전자파 (환수호박 only): every enemy, 1 전하 each
  // 동연 스구루 (주령조술): curses swallowed earlier come out to fight; some shield him
  gfist:      { cost: 0,  min: 65,  max: 80, block: 0.40, bf: true }, // 체술
  curse:      { cost: 25, min: 95, max: 110, block: 0.30 },   // 주령 방출: one curse from his stock — it strikes, then stays out and keeps biting
  bite:       { cost: 0,  min: 25,  max: 40,  block: 0.30 },   // a released curse's own attack, after each of 동연's actions
  horde:      { cost: 30, min: 125,  max: 140,  block: 0.20 },   // 주령 떼: two curses burst out over every enemy, and stay out biting
  uzumaki:    { cost: 20, min: 165, max: 180, block: 0.10 },   // 극번 「감마」: every curse he holds, stock and released, wound into one blow (+uzuPer each)
  // 정죠고
  jfist:      { cost: 0,  min: 65,  max: 80, block: 0.40, bf: true }, // 체술: fists wreathed in fire
  insects:    { cost: 15, min: 95, max: 110, block: 0.30 },   // 화충: ember insects: 화상 that lasts insectAdd turns longer (scaldMax at most)
  erupt:      { cost: 30, min: 125, max: 140, block: 0.20 },   // 화산: the ground under the target erupts (화상)
  meteor:     { cost: 25, min: 165, max: 180, block: 0.10 },   // 극번 「운」: a meteor out of the sky (화상), meteorCd own turns before the next
  // 형진 (공부): every technique he uses moves his 공부 단계 up 1–3 (TUNE.studySkill)
  pen:        { cost: 0,  min: 60, max: 90,  block: 0.40, bf: true }, // 샤프 찌르기
  quiz:       { cost: 15, min: 90, max: 120, block: 0.30 },   // 쪽지 시험: the target may burn out (quizBurn); the cheap way to study
  book:       { cost: 20, min: 110, max: 150, block: 0.20 },   // 문제집 내려치기
  exam:       { cost: 30, min: 150, max: 185, block: 0.10 },   // 수능 한 방: examCd own turns before the next
  // 호창 (농구)
  dribble:    { cost: 0,  min: 75, max: 90,  block: 0.40, bf: true }, // (V77) 4급 caps // 드리블 돌파: a landed one fills 주력 (속공)
  cross:      { cost: 20, min: 105, max: 120,  block: 0.30 },   // 크로스오버: the target's ankles go (crossStun: stopped a turn)
  three:      { cost: 20, min: 135, max: 150, block: 0.20 },   // 3점슛: threeCrit of the time it's all net (×threeMult)
  dunk:       { cost: 15, min: 175, max: 190, block: 0.10 },   // 덩크: dunkCd own turns before the next
  // 홍찬 (거울 셀카)
  stick:      { cost: 0,  min: 60, max: 80,  block: 0.40, bf: true }, // 셀카봉 휘두르기
  flash:      { cost: 20, min: 85, max: 105,  block: 0.30 },   // 플래시 셀카: may stop the target a turn (flashStun)
  mirror:     { cost: 10, min: 0,   max: 0 },                  // 거울 셀카: the next single blow at him is cut and part of it goes back (a technique far more than a basic)
  shot:       { cost: 25, min: 145, max: 180, block: 0.10 },   // 인생샷: shotCd own turns before the next
  // 채호 (재능충): talentP of his blows come out brilliant (×talentMult)
  tap:        { cost: 0,  min: 65, max: 80,  block: 0.40, bf: true }, // 대충 툭
  copycat:    { cost: 10, min: 95, max: 110, block: 0.30 },   // 한 번 보고 따라 하기
  first:      { cost: 15, min: 125, max: 140, block: 0.20 },   // 공부 안 해도 1등: the target may burn out (firstBurn)
  prodigy:    { cost: 25, min: 165, max: 180, block: 0.10 },   // 재능 폭발: prodigyCd own turns before the next
  // (V77) 코윤: 왼손 잽, 독 묻히기 (독 stacks), 재산몰수 (takes 주력), 좌파 레프트 (harder for every 독 stack); 왼손 카운터 after 브레인 악셀
  jab:        { cost: 0,  min: 60, max: 80,  block: 0.40, bf: true },
  poison:     { cost: 15, min: 80, max: 105, block: 0.30 },
  seize:      { cost: 15, min: 90, max: 115, block: 0.20 },
  lefthook:   { cost: 25, min: 145, max: 175, block: 0.10 },
  counter:    { cost: 0,  min: 75, max: 95 },
  // (V77) 재규: 규언's (G) and 재원's (J) version of each move
  liftG:      { cost: 0,  min: 65, max: 80,  block: 0.40, bf: true },   // 리프팅 0~5개
  liftJ:      { cost: 0,  min: 65, max: 80,  block: 0.40, bf: true },   // 리프팅 10~100개
  passG:      { cost: 5, min: 95, max: 110,  block: 0.30 },             // 패스: 삑사리
  passJ:      { cost: 15, min: 95, max: 110, block: 0.30 },             // 패스: 완벽 (규언 AURA +passAura)
  dribG:      { cost: 15, min: 125, max: 140, block: 0.20 },             // 드리블: 어어? (dribGBurn: the target is baffled)
  dribJ:      { cost: 15, min: 125, max: 140, block: 0.20 },            // 드리블: 슈슈슉 (past the target's own defence)
  shootG:     { cost: 20, min: 165, max: 180, block: 0.10 },             // 슛: 소녀 슛
  shootJ:     { cost: 30, min: 165, max: 180, block: 0.10 },            // 슛: 콜파머 슛 (shootStun; shootCd)
  // (V5.7) 자홈: 짜파게티 머리, 람자홈자홈자홈, 제로투. 람자홈 leaves him 흥 (grooveMax at most, kept all fight), and 제로투 hits +grooveK a 흥
  hairWhip:   { cost: 0,  min: 65, max: 80,  block: 0.40, bf: true },   // 짜파게티 채찍: the noodle hair whipped round
  sauce:      { cost: 15, min: 95, max: 110, block: 0.30 },             // 짜장 범벅: sauce in the eyes (sauceBurn: the next action is a basic strike)
  ramja:      { cost: 20, min: 125, max: 140, block: 0.20 },            // 람자홈자홈자홈: the song stuck in their head (ramjaStun), 흥 +1
  zerotwo:    { cost: 30, min: 165, max: 180, block: 0.10 }             // 제로투: the dance, +grooveK a 흥 (capped), zerotwoCd
};
const SHIKI = {
  // 대하율 (익배's 가스라이팅): a summon with its own HP that acts after 익배 every turn while it is out; threat: how keen an enemy is to go after it
  mahoraga: { cost: 30, hp: 500, mv: 'mahoraga', upkeep: 0, threat: 5 }
};
const TUNE = {
  lateAt: 30, lateRegen: 15,                    // (V5.6) from game turn lateAt everyone gets lateRegen back instead
  regen: 10, regenLow: 10,                      // 주력 back after each of a fighter's own actions (V5.4: 10 for everyone; V79–V5.3 특급 15, the rest 12); nothing on a stopped turn
  // 하율's 숙성: a stage every evoEvery of his own turns (evoMax at most), each evoAtk more damage and evoDef less taken.
  // From stage 4: evoRegen HP and evoCeRegen more 주력 every turn of his, and 「한 달 안 씻은 몸」 (1 use; stage 5 adds one)
  evoMax: 5, evoEvery: 4, evoAtk: 0.05, evoDef: 0.05,
  evoWorldAt: 4, evoRegenAt: 4, evoRegen: 20, evoCeRegen: 10,
  bfBase: 0.2, bfMult: 2.5, bfCe: 15, bfStun: 0.2,          // 크리티컬: on a basic strike, +주력, stuns the target 1 turn some of the time; no zone (only 나나미's passive has one)
  purpleGraze: 0.33, purpleCd: 3,               // 「자」 family: 33% of the time the regular 「자」 deals only half (the target slips the core), 2 own turns of cooldown
  fugaCd: 3,                                    // 개(푸가): 3 own turns of cooldown
  worldCd: 3,                                   // 세계를 가르는 참격: uses from 진화 4·5단계, and 3 own turns of cooldown after each
  selfHitChance: 0.33, selfHitRatio: 0.5,       // 자폭: 33% chance 고죠 takes half the damage it dealt
  rctMax: 3, rctHeal: [200, 250],               // V48: every 반전술식 heals 200–250
  restHeal: [150, 200], restCd: 3,              // 자연회복 (V48: its own range): a turn of rest, then restHeal the next turn; restCd own turns after the rest before the next one
  // (V66) 영역전개: only 한길·홍림·야동·제웅·익배. From game turn domFrom, for domCost; open domTurns of its owner's turns (simpleTurns when
  // an enemy answered with 간이영역); the owner deals domBuffDmg while it is open; the next one domCdAfter of the owner's turns after it closes (V89: everyone, 특급 too).
  // Its effect lasts as long as it is open: 모루 지옥 stops every enemy, 소인국 cuts their attacks by swordAtk, 밤샘 피시방 leaves them basic
  // strikes only, 오줌받아라 puts a random 오줌 on the target before each of 야동's blows, 광대지옥 sends hellBack of every blow back at its thrower.
  // 영역 대결 (V89: 즉시 판정): an enemy domain user free to answer (the player picks: 영역전개, 간이영역 or 무시; the AI answers clashAnswer
  // of the time when its odds are clashMinP or better) is settled on the spot. The odds: the two domStr's share, plus clashCe a point of
  // 주력 more left (both paid), within clashP. Only the winner's domain opens (its first blow and effect, as if alone); the loser paid for nothing.
  domCost: 50, domCostLow: 40, domFrom: 10, domCdAfter: 8, domTurns: 5, simpleTurns: 4, domDmgK: 1, // (V78) from game turn 10; (V89) everyone domCdAfter of their own turns after the domain closes; domain blows ×domDmgK (V89: 1.25 → 1.2)
  domBuffTurns: 5, domBuffDmg: 1.15,
  clashAnswer: 0.85, clashCe: 0.002, clashP: [0.1, 0.9], clashMinP: 0.4,
  swordAtk: 0, swordSelfDef: 0.45, swordSelfAtk: 0.15, peeAtk: 0.15, peeDef: 0.15, peeMax: 5, hellBack: 0.25, gardenCost: 2, // (V77) 소인국: 홍림 himself +45% def, +15% atk; 오줌받아라: 젖음 stacks (−15% atk and def each, peeMax; V87 from −12%), no healing // (V68) 오줌: a stack of −15% attack or −15% defence each of her turns; 밤샘 피시방: enemies pay gardenCost × 주력
  toiletDmg: [140, 170], hellHits: 3, hellDmg: [55, 70],
  teamTurns: true,                              // each side gets one action per turn and a pair's members take turns
  spShare: true,                                // (V77) a 3-member side with one 특급: the 특급 takes every other turn of its side
  defCap: 0.9,                                  // (V77) all defence together: 90% at most
  voidStun: 5, voidDmg: [165, 210],              // 모루 지옥 (V66): every enemy stopped while it is open + a little damage
  shrineHits: 5, shrineDmg: [85, 115], shrineDrain: 30,  // 복마어주자: 4 slashes on every enemy, and the stench takes shrineDrain 주력 from each
  blueBurn: 0, gojoBurn: 0.25, // (V77) every technique of 한길's: the target's next action is a basic gojoBurn of the time
  toolUses: 3, toolStun: 0.25,                  // 주구: 3 uses, swung right after an attack (how often: AI.sukuna.tool); a landed hit stops the target 1 turn some of the time
  toolBreak: 0.05,                              // 주구 파괴: every use of a cursed tool (신무해·흑승·유운·석혼도·천역모) breaks it for good 5% of the time
  worldProc: 0.05,                              // 해/팔 turn into 세계를 가르는 참격 5% of the time (free, and it doesn't start the cooldown)
  sixEyesCut: 0.15,                             // 크리에이티브 모드: every blow that lands deals 15% less (adds to 방패's cut)
  sixEyesRate: 0.5,                             // 크리에이티브 모드: techniques cost half
  sixEyesDomCd: 4,                              // (V5.2) 크리에이티브 모드: 한길 waits only this many of his turns (not domCdAfter) after his domain closes
  infinityGuard: 0.65,                          // 방패: a blow it doesn't stop lands 35% lighter (V89: the same against every grade)
  eyesLostAt: 400,                              // 크리에이티브 모드 is lost for good at HP <= 400 (서바이벌 모드)
  // 옷코츠 유타
  gapAt: [10, 25, 45], gapMax: 3, gapP: [0.2, 0.5, 0.9], // (V77) // (V68) from game turn 15 / 30 / 50: 10% / 40% / 80%           // 미세한 틈새 (홍림, V49): a stage every gapEvery game turns (gapMax at most); each attack of his finds the gap gapP × stage of the time and goes through defence, 방패 and dodge
  yutaHeal: [200, 250],                         // 반전술식, can heal an ally
  speechBind: 0.9, speechTurns: 2, speechSelf: 10, speechCd: 2, // 고함: 90% → the target's next 2 turns are strikes / 반전술식 only; throat damage, cooldown
  beamCd: 3,                                    // 순애 cooldown
  copyMult: 1.5, copyMax: 300, copyPer: 99,   // (V77) always, 300 at most        // 카피 (copyPer times per 완전현현): an enemy's just-used technique, thrown back for double damage, 360 at most
  rikaFrom: 6, rikaTurns: 4, rikaCd: 5, rikaDmg: 1.2, rikaDef: 0.3, rikaCe: 30, rikaStrikeCe: 5, // 우유 원샷: from game turn rikaFrom+1, rikaTurns of 홍림's turns, back rikaCd of his turns after it ends
  swordHits: 3, swordDmg: [50, 70], swordDef: 0, // 소인국: stomps on every enemy (V66: their attacks are cut by swordAtk while it is open; no more swordDef)
  // 나나미 켄토
  nanamiBf: 0.3, nanamiBfZone: 0.3,             // (V77) 치명적인 매력            // 크리티컬 연속 기록: 나나미's 둔도, 십할주법 and 흑승 can black-flash; higher odds in the zone
  ratioCrit: 0.65, ratioMult: 1.5,              // 십할주법 7:3: weak-point hit for ×1.5
  collapseCd: 2, collapseStun: 0.55, aoeStunK: 0.5, /* V50.5: aoeStunK thins 와류's stop further when it hits more than one (before: 1) */             // 와류: 2-turn cooldown; each enemy hit is stopped next turn collapseStun of the time
  overtimeAt: 8, overtimeDmg: 1.1, overtimeRegen: 0, makeoverAt: 0.35,  // 시간외 노동: after 나나미's 8th turn, or at once when she falls to makeoverAt of her HP
  ropeUses: 3,                                  // 주구 「흑승」 (나나미)
  ampOn: false, // (V78) 영역전연 is gone from the hand (fewer rules); the engine keeps it for old replays' sake only
  ampCut: 0.9, ampOffDmg: 0.5,                  // 영역전연: 무하한 (block chance and cut) and defence work at 10%; the strike on the turn it's switched off deals half
  simpleCost: 25, simpleDmg: 0.25,              // 간이영역 (anyone, V66): cast against an enemy domain → that domain's own damage −75% and it stays open simpleTurns; gone when it closes
  // (V66) 야동: a stage of 여장 every dressEvery game turns (dressMax: a full 여장괴물 at turn 30), each dressAtk more damage and dressDef less taken;
  // as a full 여장괴물 dressHeal HP back every turn of hers. 하이힐's stop, 뽀뽀's drain, 회오리's stop and wait, 여장괴물 강림 from stage monsterAt
  dressEvery: 5, dressMax: 6, dressAtk: 0.06, dressDef: 0.03, dressHeal: 40, heelStun: 0.35, kissDrain: 0.5, kissCd: 3, twirlStun: 0.35, twirlCd: 2, monsterAt: 2, monsterCd: 2,
  // (V66) 제웅: 단단한 광대 (nobaraArmor), 뾰족한 광대 (thorns of every single blow that lands on her goes back), 광대 드릴's wound, 광대 승천's stop, 미사일's wait
  thorns: 0.1, drillCut: 0.2, drillTurns: 3, riseStun: 0.35, missileCd: 3,
  // 쿠기사키 노바라
  nailHit: 3,                                   // 못 박기 leaves 3 nails, a 망치 hit 1, in whatever body took the blow (nailMax per body; when to cash them in: AI.nobara)
  resNail: 35, resCd: 4,                        // 공명: +resNail per nail in the target, resCd own turns of cooldown
  luckyBase: 0, luckyStep: 0.1, luckyCe: 10,  // 럭키: after an attack a chance of one more (+주력); each extra one in the same turn is 10%p less likely
  resStun: 0.3,                                 // 공명: 30% of the time the soul blow stops the target a turn
  cloudCd: 2, soulCd: 1, spearCd: 3, spearBurn: 1, spearBreach: 1, // 토우지's tools: own turns of cooldown; 천역모 seals the target's techniques for its next N actions (breach: 토우지's next attack also passes 무하한)
  // V56 (1:1): 대도's tools can't be shrugged off with 채호's 재능 (toolPierce 1); 동연's released curses bite past 형진's 공부
  // (biteStudy: how much of it still counts, 0 = none) and past 호창's 블록슛 (biteSwat: how often it still catches one, 0 = never)
  toolPierce: 1, biteStudy: 0, biteSwat: 0,
  // V58 (1:1): 형진's 수능 한 방 can't be slipped by 도둑 체질 (examSure 1); 홍찬's 플래시 셀카 and 인생샷 can't be swatted by 블록슛
  // (photoSwat: how often they still are, 0 = never); 대도's tools aren't caught by 거울 셀카 (toolMirror 0); a 덩어리 방패 cuts
  // getoJogo times as much against 주환 (힘힘힘: a 방패 counts double against him, 90% at most); a giant 홍림 can't be stopped (giantFree 1)
  examSure: 1, photoSwat: 0.5, toolMirror: 0, getoJogo: 2, giantFree: 0,
  hrEvade: 0.25, hrCombo: 0,                  // 도둑 체질: hrEvade of the time he slips any blow completely, hrCombo of the time the blow lands twice
  tiredAt: 15, tiredDmg: 0,                    // 체력 바닥: from game turn tiredAt, each of his turns costs him tiredDmg HP
  // 익배: 안궁금해 burns the target out (its next action is a basic strike); 스카ㄱㄱ stops it for pcbangStun turns, pcbangCd own turns between.
  // 가스라이팅: once a fight, and only at gaslightAt HP or less — 대하율 (SHIKI.mahoraga) fights in his place for gaslightTurns of his turns;
  // he steps back (no action, no 주력) and every blow aimed at him lands on 대하율. 대하율 has no 숙성.
  // 「밤샘 피시방」 (his domain, engine id garden): gardenHits strikes on every enemy, and each one burns out for gardenBurn of its actions
  shikiMax: 1, shikiHit: 0.65, nocareBurn: 1, pcbangStun: 1, pcbangCd: 2, nocareCd: 2, gaslightTurns: 7, gaslightAt: 500,
  pcroomTurns: 2, pcroomCut: 0.6,               // PC방 (익배): stopped, burned out or bound, he runs off to the PC방 — the next pcroomTurns of his turns he takes pcroomCut less
  gardenHits: 3, gardenDmg: [70, 105], gardenBurn: 0,  // (V66) 밤샘 피시방: basic strikes only while it is open (no more burnout)
  gutsCe: 20, gutsHp: 100,                        // 근성: once a battle a blow that would drop 노바라 leaves her standing at 1 HP, and she gets 주력
  nailMax: 5,                                   // 못: how many of 노바라's nails one body can hold
  // 특급 passive (more damage to anyone below special grade, less taken from them): removed in V38, kept at 0
  gradeAtk: 0, gradeDef: 0,
  // 조바오: 탱커 (team fights: while he has more than tankAt of his HP, every single blow at his side comes to him; no stop, burnout or bind takes hold of him),
  // 먹방 (each blow he lands eats pandaEat of the target's HP back for him; his move numbers are already halved for it);
  // 폭식 모드 (switch + 4 more of his turns) hits harder and opens 드럼통 폭탄. 드럼통 가두기 stops the target some of the time
  tankAt: 0.5, // V50.5: 탱커 holds only while 조바오 has more than tankAt of his HP (before: always)
  pandaEat: 0.08, pandaEatMax: 75, gorillaTurns: 4, gorillaDmg: 1.4, gorillaCd: 2, drumCd: 2, bellyStun: 0.35, bellyCd: 1,
  // 카시모 하예성: 전하 (3 at most in one body), 방전's bonus per 전하; a 방전 that cashes in boltStunAt or more stops the target.
  // 사춘기 대폭발: the switch turn + amberTurns more of his own; amberHeal HP back, amberActs actions a turn, 주력 무제한 (full, and nothing costs any),
  // nothing can stop him. When it ends his body breaks apart: he falls. 리즈시절: lizP of his turns his attacks hit ×lizMult
  chargeMax: 3, boltPer: 35, boltStunAt: 3, boltStunP: 0.5, amberHeal: 100, amberActs: 2, amberTurns: 8, amberAt: 0.3, /* (V77) a passive: at amberAt of his HP */ amberRate: 0.5, thunderCd: 2, waveCd: 1, lizP: 0.1, lizMult: 2,
  // 동연 스구루: curses in stock (start, most), one more every getoEvery of his turns; a curse throws itself in front of a
  // single blow getoShield of the time (getoCut less damage, the curse is lost). 극번: needs uzuMin curses (stock + released), uzuPer each
  // released curses: outMax at once, for outTurns of his turns after the last release
  getoStart: 5, getoMax: 8, getoEvery: 2, getoShield: 0.35, getoCut: 0.6, uzuMin: 2, uzuPer: 45, uzumakiCd: 3, hordeCd: 2, outMax: 2, outTurns: 3,
  // 정죠고: his fire leaves 화상 (scaldDmg at the start of each of the target's next scaldTurns turns); 화충 stretches it by insectAdd (scaldMax at most); 극번 「운」's cooldown;
  // 개관철위산: volcanoHits blows of fire on every enemy, and 화상 for scaldDom turns
  scaldTurns: 3, scaldDmg: 25, scaldMax: 5, insectAdd: 2, eruptStun: 0.25, meteorCd: 2, volcanoHits: 3, volcanoDmg: [75, 100], scaldDom: 5,
  // 형진: 공부 단계 (0 up to studyMax) — +studySkill for every technique he uses;
  // each stage is studyAtk more damage and studyDef less taken (90% at most)
  studyStart: 30, studyMax: 100, studyAtk: 0.0125, studyDef: 0.004, studySkill: [7, 11], quizBurn: 0.5, examCd: 4,
  // 호창: 크로스오버's ankle break, 3점슛's clean ones, 덩크's wait; 「농구 코트」 (engine id court): courtHits balls at every enemy.
  // While the court is open every 3점슛 is clean and his 블록슛 comes courtSwat times as often
  crossStun: 0.35, threeCrit: 0.7, threeMult: 1.5, dunkCd: 2, courtHits: 3, courtDmg: [70, 90], courtSwat: 2,
  swatP: 0.75, swatCut: 0.6,                    // 블록슛: swatP of the single blows at him land swatCut lighter
  // 홍찬: 플래시's stop; 거울 셀카 comes with a poke of the 셀카봉 at mirrorPoke strength and holds for mirrorTurns of his turns (or until a blow meets it): that blow is mirrorCut lighter,
  // and mirrorBack of a technique (mirrorBackBasic of a basic strike) goes back at whoever threw it, with mirrorCe 주력 for a technique caught; mirrorCd own turns between mirrors; 인생샷's wait
  mirrorTeam: 1, mirrorAllyK: 0.5, // V50.5: the mirror also meets the next single blow at one of 홍찬's teammates; for a teammate it cuts and sends back mirrorAllyK of the usual
  flashStun: 0.45, mirrorPoke: 1, mirrorTurns: 3, mirrorCd: 2, mirrorCut: 0.75, mirrorBack: 1, mirrorBackBasic: 0.3, mirrorCe: 15, shotCd: 1,
  // 채호: 재능 발휘 (talentP of his blows, ×talentMult; talentLate more under calmAt HP, when he finally tries); 따라 하기 ×copycatMult right after an enemy showed a technique; 공부 안 해도 1등's burnout; 재능 폭발's wait
  talentP: 0.5, talentLate: 0, talentMult: 2, copycatMult: 1.45, firstBurn: 0.5, prodigyCd: 2,
  talentDefP: 0.5, talentDefCut: 0.5,          // 재능 (taking blows): talentDefP of the single blows at him land talentDefCut lighter
  // V37 passives for 2–4급 (their everyday blows hit lighter; these carry the difference):
  // 주환 근육 갑옷 · 제웅 광대 쿠션 (less damage taken), 야동 풀메이크업 (less taken once made up), 채호 여유 (less taken at calmAt HP or more),
  // 동연 소화 (HP back for every swallow), 형진 모범생 (more 주력 a turn), 대도 훔친 간식 (HP back from what his blows take),
  // 호창 속공 (주력 for a landed 드리블), 홍찬 보정 필터 (once: under filterAt HP, filterHeal back), 주환 힘힘힘 (jogoPower more damage, but defence counts double against him)
  jogoArmor: 0, nobaraArmor: 0.2, nanamiArmor0: 0.12, nanamiArmor: 0.25, chaehoCalm: 0, calmAt: 0.5, getoFeed: 40, studyRegen: 0,
  tojiDrain: 0.25, hochangFast: 20, filterAt: 600, filterHeal: 500, jogoPower: 0.65,
  jogoDefK: 1.2,   // 힘힘힘 — how many times over every defence counts against 주환
  // 광역 분산 (team fights): an area attack or a domain that strikes n enemies at once deals aoeSplit[n − 1] of its damage to each
  aoeSplit: [1, 0.65, 0.55],
  // 후공 보정: every fighter on the side that moves second starts with secondCe more 주력 (up to its maximum). (V78) gone: fewer rules; (V5.5) back,
  // with firstCut: the very first action of the fight (the side that moves first) deals firstCut less
  secondCe: 20, firstCut: 0.4,
  // (V77) 코윤: 브레인 악셀 after brainEvery enemy actions; 독 (poisonDmg a stack at the start of each of its turns, a stack fades each turn);
  // 재산몰수 takes seizeCe 주력; 좌파 레프트 +hookPer a 독 stack, hookCd
  // (V5.7) 좌익: against leftFoes 코윤 deals leftAtk more and takes leftDef less; 조바오's 드럼통 doesn't work on him (드럼통 가두기 never shuts
  // him in, 드럼통 폭탄 doesn't cut past his defence).
  // 「사회주의」 (engine id social): socialHits blows on every enemy; while it is open every enemy attack and defence increase is gone, and 코윤 has socialSelfDef
  leftAtk: 0.2, leftDef: 0.2, socialHits: 3, socialDmg: [50, 70], socialSelfDef: 0.2,
  brainEvery: 3, poisonAdd: 2, poisonMax: 6, poisonDmg: 15, seizeCe: 30, seizePoison: 1, hookPer: 0.15, hookCd: 2,
  // (V77) 재규: AURA (규언's turns: auraUpP up 0~100, else down 0~100; 10 = 1% atk and def; over auraInf → AURA +무한),
  // 신남 (재원's turns, hypeP: +hypeAtk / +hypeDef for hypeTurns of his turns)
  auraUpP: 0.9, auraStep: 100, auraK: 0.00175, auraMin: -500, auraInf: 500, auraInfAtk: 5, auraInfDef: 0.75,
  sauceBurn: 0.5, ramjaStun: 0.4, grooveMax: 3, grooveK: 0.3, grooveAtk: 0.24, grooveSpend: false, zerotwoCd: 2, // (V5.7) 자홈: 흥 (grooveMax), each +grooveAtk to every blow and +grooveK on 제로투; kept all fight (grooveSpend false)
  hypeP: 0.7, hypeAtk: 0.6, hypeDef: 0.55, hypeTurns: 3, passAura: 30, dribGBurn: 0.5, shootStun: 0.3, shootCd: 2 // (V5.7) passAura: 재원's perfect pass to a 규언 on his side
};
const RCT_COST = 20;
// V48 — 공격 슬롯: every fighter's attacks are [평타, 능력1, 능력2, 능력3, 능력4] (the later, the stronger; 능력4 only for some).
// GRADE_N is each fighter's grade as a number (0 = 특급). SLOT_CAP[grade][slot] is the most a slot's own roll may be (MOVES max); 특급 (grade 0) has no limit. Damage boosts don't count,
// and what a move collects on top (여드름, 덩어리, 광대 자국) doesn't either — GRADE_CAP only keeps that total from running away.
// 67급 하율 (no caps, no abilities), 특급 한길·홍림·야동, 1급 예성·대도, 2급 조바오·제웅, 3급 익배·재규·형진·호창, 4급 코윤·주환·동연·채호·홍찬
const GRADE_N = { gojo: 0, sukuna: 0, yuta: 0, nanami: 0, kashimo: 1, toji: 1, panda: 2, nobara: 2, megumi: 2, jaegyu: 4, jaegyuJ: 4, jahom: 4, hochang: 3, koyun: 4, hyungjin: 3, jogo: 4, geto: 4, chaeho: 4, hongchan: 4 }; // (V77) the user's grades, (V81) 형진 3급, (V87) 호창 3급
const GRADE_67 = new Set(['sukuna']);
const LEFT_FOES = new Set(['gojo', 'yuta', 'panda', 'chaeho', 'hyungjin']); // (V5.7) 코윤's 좌익: 한길·홍림·조바오(현성)·채호·형진
const SLOTS = {
  gojo: ['strike', 'blue', 'red', 'purple', 'selfPurple'], sukuna: ['claw'], yuta: ['slash', 'speech', 'rika', 'beam', 'copy'],
  kashimo: ['rod', 'bolt', 'wave', 'thunder'], koyun: ['jab', 'poison', 'seize', 'lefthook'], jaegyu: ['liftG', 'passG', 'dribG', 'shootG'], jaegyuJ: ['liftJ', 'passJ', 'dribJ', 'shootJ'], jahom: ['hairWhip', 'sauce', 'ramja', 'zerotwo'], megumi: ['mstrike', 'nocare', 'pcbang', 'gaslight'], jogo: ['jfist', 'insects', 'erupt', 'meteor'],
  geto: ['gfist', 'curse', 'horde', 'uzumaki'], hyungjin: ['pen', 'quiz', 'book', 'exam'], toji: ['fist', 'soul', 'spear', 'cloud'],
  panda: ['paw', 'belly', 'gorilla', 'drum'], hochang: ['dribble', 'cross', 'three', 'dunk'], hongchan: ['stick', 'flash', 'mirror', 'shot'],
  chaeho: ['tap', 'copycat', 'first', 'prodigy'], nobara: ['butt', 'poke', 'drill', 'rise', 'missile'], nanami: ['blunt', 'heel', 'kiss', 'twirl', 'monster']
};
const SLOTS_ALT = {}; // (V77–V5.6) 재원's hand when he was 재규's other half; (V5.7) he has his own (SLOTS.jaegyuJ)
// (V79) 한길's 방패 stops a blow by its slot (V5.6: 평타 40%, 능력1 30%, 능력2 20%, 능력3 10%, 능력4 10%; before 50/40/30/20/10); the other blockable blows one step up
const BLOCK_BY_SLOT = [0.4, 0.3, 0.2, 0.1, 0.1];
{
  const done = new Set();
  for (const id of Object.keys(SLOTS)) for (const L of [SLOTS[id], SLOTS_ALT[id] || []]) L.forEach((mv, i) => { if (MOVES[mv] && MOVES[mv].block !== undefined && !done.has(mv)) { MOVES[mv].block = BLOCK_BY_SLOT[i]; done.add(mv); } });
  for (const [mv, M] of Object.entries(MOVES)) if (M.block && !done.has(mv)) M.block = Math.round((M.block + 0.1) * 10) / 10;
}
const handSlot = (id, mv) => Math.max((SLOTS[id] || []).indexOf(mv), (SLOTS_ALT[id] || []).indexOf(mv));
const SLOT_CAP = { 1: [110, 140, 170, 210, 280], 2: [100, 130, 160, 200, 270], 3: [90, 120, 150, 190, 260], 4: [80, 110, 140, 180, 250] };
// a domain in effect (V89: a clash is settled at once, so an open domain always works)
const domOn = f => f.dom > 0;
const DOM_CAP = 360; // a domain's hits on one target, for everyone below 특급 (set as 300 with the domain's +20%; V77–V88 375 with +25%; V5.6: the +20% is gone, the cap stays)
// the ceiling for a move plus what it collects: the grade's 능력4 cap (특급: none)
const GRADE_CAP = {}; for (const id of CHAR_IDS) GRADE_CAP[id] = GRADE_N[id] ? SLOT_CAP[GRADE_N[id]][4] : 0;
const capOf = (f, dmg) => (GRADE_CAP[f.id] ? Math.min(dmg, GRADE_CAP[f.id]) : dmg);
// 난이도: the enemy's damage and HP, how often it presses a careless button (err), and whether it plays without second thoughts (sharp)
const DIFF = {
  easy: { name: '쉬움', atk: 0.95, hp: 0.95, err: 0.25 },
  normal: { name: '보통', atk: 1, hp: 1 },
  hard: { name: '어려움', atk: 1.06, hp: 1.06, sharp: true }
};
// AI: weights on how each fighter weighs its options (chooseAI). Shared keys — ce: how dear 주력 is, kill: what a finishing blow is worth,
// stop / burn: a stopped turn / a burned-out action on the target, heal / rest: 반전술식 / 자연회복, dom: its own domain, clash: answering a domain with its own,
// simple: raising 간이영역, noise: how much it wavers (in HP points), ampPen / ampKeep: starting and keeping 영역전연
// mirrorBreak: what taking 홍찬's mirror down with a plain strike is worth (V47: before, everyone just feared the mirror)
const aiOf = o => Object.assign({ ce: 1, kill: 150, stop: 1, burn: 1, heal: 1, rest: 0.6, dom: 1, clash: 0.3, simple: 1, noise: 30, ampPen: 30, ampKeep: 0.5, mirrorBreak: 90 }, o);
const AI = {
  gojo: aiOf({ ampPen: 300, ce: 2.744, heal: 0.98, burn: 0.49, rest: 0.84 }),
  sukuna: aiOf({ tool: 1, ce: 1.96, rest: 0.823, ampPen: 42, heal: 0.98 }),
  yuta: aiOf({ ally: 1, bind: 0.8, ce: 1.47, heal: 2.24, clash: 0.7, rest: 0.4, ampPen: 42, dom: 0.45 }),
  nanami: aiOf({ ce: 3.36, stop: 1, rest: 0.45, ampPen: 42, heal: 1, dom: 0.72 }),
  nobara: aiOf({ ce: 2.52, stop: 1, rest: 0.45, simple: 1.4, ampPen: 42, dom: 1.5 }),
  toji: aiOf({ breach: 40, burn: 0.441, rest: 0.45 }),
  megumi: aiOf({ gaslight: 210, burn: 0.176, dom: 1.96, ampPen: 42, stop: 0.98, ce: 1.778, rest: 0.45 }),
  panda: aiOf({ gorilla: 88.2, stop: 0.441, rest: 0.45, ce: 0.5 }),
  kashimo: aiOf({ charge: 2.744, amberHp: 325, amberFin: 595, rest: 0.45 }),
  geto: aiOf({ bite: 1.4, stock: 6, rest: 0.45, ampPen: 42, kill: 288.12, ce: 2.1 }),
  jogo: aiOf({ scald: 0.7, ce: 4.116, rest: 0.45, stop: 1.176, dom: 1.4, kill: 210 }),
  hyungjin: aiOf({ study: 11.76, ce: 1.543, burn: 1.372, rest: 0.45, ampPen: 42, kill: 210 }),
  hochang: aiOf({ ce: 0.576, rest: 0.45, clash: 0.9 }),
  hongchan: aiOf({ mirror: 0.98, ce: 2.082, stop: 0.9, kill: 210, rest: 0.45 }),
  chaeho: aiOf({ rest: 0.4, ce: 0.515, burn: 0.42, ampPen: 42, heal: 0.6 }),
  koyun: aiOf({ poison: 2, ce: 0.5, rest: 0.45 }),
  jaegyu: aiOf({ ce: 1.21, rest: 0.45, burn: 0.54 }),
  jaegyuJ: aiOf({ ce: 1.21, rest: 0.45, burn: 0.54 }),
  jahom: aiOf({ ce: 1.2, rest: 0.45 })
};
// 육안 (Six Eyes): 고죠's passive. While it lasts, every technique, domain and heal costs 35% of the cursed energy (rounded up).
// It is lost for good the first time 고죠's HP falls to 300 or below, and it pauses while 고죠 is burned out (술식 소진).
// 술식 소진 (burnout): the fighter's next action is a basic strike only (no techniques, domain or heal).
// It is consumed on the next turn the fighter actually acts, so a paralysed fighter serves it after the paralysis.
// where a fighter's own defence comes from (the log names it)
const DEF_NAME = { sukuna: '숙성', yuta: '우유', hyungjin: '공부', jogo: '근육 갑옷', nobara: '단단한 광대', nanami: '여장', chaeho: '여유', jaegyu: 'AURA', jaegyuJ: '신남', koyun: '사회주의' };
function defOf(f) { const d = defOf0(f); return f.socialBy && d > 0 ? 0 : d; } // (V5.7) 「사회주의」: no defence increase on 코윤's enemies
function defOf0(f) {
  if (f.id === 'jogo') return TUNE.jogoArmor;
  if (f.id === 'nobara') return TUNE.nobaraArmor;
  if (f.id === 'nanami') return TUNE.dressDef * (f.dress || 0); // (V66) 여장: a little more with every stage
  if (f.id === 'chaeho') return f.hp >= f.maxHp * TUNE.calmAt ? TUNE.chaehoCalm : 0;
  if (f.id === 'hyungjin') return Math.min(0.9, TUNE.studyDef * f.study); // 공부 단계: never past the engine's 90% cap (domains read this too)
  if (f.id === 'sukuna') return TUNE.evoDef * f.evo;
  if (f.id === 'yuta') return (f.rika > 0 ? TUNE.rikaDef : 0) + (domOn(f) ? TUNE.swordSelfDef : 0); // (V77) 소인국: his own domain guards him
  if (f.id === 'jaegyu') return f.auraInf ? TUNE.auraInfDef : f.aura * TUNE.auraK; // 규언's AURA (may be below 0)
  if (f.id === 'jaegyuJ') return f.hype > 0 ? TUNE.hypeDef : 0; // 재원's 신남
  if (f.id === 'koyun') return domOn(f) ? TUNE.socialSelfDef : 0; // (V5.7) 「사회주의」: 코윤 a little more equal than the others
  return 0;
}
// every damage number and every 주력 price moves in steps of 5
const r5 = v => (v > 0 ? Math.max(5, Math.round(v / 5) * 5) : 0);
function costOf(f, base) { return costOf0(f, base) * (f.ceX || 1); } // (V68) 밤샘 피시방 (ceX)
function costOf0(f, base) { if (f.amber > 0) return r5(base * TUNE.amberRate); return f.id === 'gojo' && f.sixEyes && !f.burnout ? r5(base * TUNE.sixEyesRate) : base; } // 사춘기 대폭발: 주력 무제한
// a fighter's own price for its domain and 반전술식 (슥하율 pays more than the others)
const domCostOf = f => costOf(f, GRADE_N[f.id] === 0 ? TUNE.domCost : TUNE.domCostLow); // (V87) below 특급 it costs less (slower 주력)
const domCdOf = () => TUNE.domCdAfter; // (V89) the same for everyone
// (V5.2) the turns still to wait before the next domain: domCd counts down from domCdAfter, and 한길 in 크리에이티브 모드 waits only sixEyesDomCd of them
const domWait = f => Math.max(0, f.domCd - (f.id === 'gojo' && f.sixEyes ? TUNE.domCdAfter - TUNE.sixEyesDomCd : 0));
const defName = f => (f.id === 'jaegyu' ? (f.auraInf ? 'AURA +무한' : 'AURA') : f.id === 'yuta' && domOn(f) ? (f.rika > 0 ? '우유·소인국' : '소인국') : DEF_NAME[f.id] || '방어');
const rctCostOf = f => costOf(f, RCT_COST);
// 도둑 체질's slip, 블록슛 (twice as often on his own court), 재능 (a late bloom under calmAt HP)
const evadeOf = f => (f.awake ? 0.7 : TUNE.hrEvade);
const swatOf = f => TUNE.swatP * (domOn(f) ? TUNE.courtSwat : 1);
const talentOf = f => Math.min(1, (TUNE.talentP + (f.hp < f.maxHp * TUNE.calmAt ? TUNE.talentLate : 0)) * (f.awake ? 2 : 1)); // a chance: never past 100% (진짜 천재 doubles it)
const BASIC = { gojo: 'strike', sukuna: 'claw', yuta: 'slash', nanami: 'blunt', nobara: 'butt', toji: 'fist', megumi: 'mstrike', panda: 'paw', kashimo: 'rod', geto: 'gfist', jogo: 'jfist',
  hyungjin: 'pen', hochang: 'dribble', hongchan: 'stick', chaeho: 'tap', koyun: 'jab', jaegyu: 'liftG', jaegyuJ: 'liftJ', jahom: 'hairWhip' };
const basicOf = f => BASIC[f.id];

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function newFighter(id, team, slot, o) {
  const C = CHAR[id];
  const hpK = (o && o.hp && o.hp[id]) || 1, ceK = (o && o.ce && o.ce[id]) || 1;
  const hp = Math.max(5, r5(C.hp * hpK));
  return {
    id, team, slot, hp, maxHp: hp, ce: r5(C.ceStart * ceK), maxCe: r5(C.ceMax * ceK), rctMax: o && o.noRct ? 0 : C.rctMax,
    atkK: (o && o.atk && o.atk[id]) || 1, awake: !!(o && o.awaken && o.awaken[id]), noRest: false, fewAtk: 1, fewDef: 0,
    burnout: 0, bind: 0, resting: false, restCd: 0, restFresh: false, amp: false, ampUsed: 0, stun: 0, stunBy: '', dom: 0, domFresh: false, domCd: 0, zone: 0, rct: 0, dead: false,
    domBuff: 0, domBuffFresh: false,              // (unused since V66: the +15% lasts while the domain is open)
    pee: null, peeBy: null, peeA: 0, peeD: 0, ceX: 1, ceXBy: null, socialBy: null, wound: 0,  // 오줌 on this fighter; 광대 드릴's wound (turns left)
    dress: 0, twirlCd: 0, twirlFresh: false, monsterCd: 0, monsterFresh: false, missileCd: 0, missileFresh: false, // (V66) 야동 · 제웅
    // 고죠
    sixEyes: id === 'gojo', purpleCd: 0, purpleFresh: false,
    // 스쿠나
    evo: 0, evolved: false, worldLeft: 0, worldCd: 0, worldFresh: false, tools: 0, fugaCd: 0, fugaFresh: false,
    // 유타
    rika: 0, rikaCd: 0, giants: 0, copyable: null, copyLeft: 0, beamCd: 0, beamFresh: false, speechCd: 0, speechFresh: false,
    // 나나미
    overtime: false, turns: 0, collapseCd: 0, collapseFresh: false, simpleVs: null, ropes: 0,
    // 노바라 (nails: how many of her nails are stuck in this fighter)
    nails: 0, guts: id === 'nobara' ? 1 : 0, gutsNow: false, gutsUsed: false, resonanceCd: 0, resonanceFresh: false,
    // 토우지 (hr: 천여주박)
    hr: id === 'toji', tired: false, breach: null, cloudCd: 0, cloudFresh: false, soulCd: 0, soulFresh: false, spearCd: 0, spearFresh: false,
    toolLost: false, ropeLost: false, cloudLost: false, soulLost: false, spearLost: false, // 주구 파괴 (flat flags: snapshots are shallow copies)
    // 익배: 대하율 on the field ([{ k, hp, max, left }], copied per snapshot), stepped back while it fights; cooldowns
    summons: [], gone: {}, trance: false, gaslightUsed: false, pcbangCd: 0, pcbangFresh: false, nocareCd: 0, nocareFresh: false,
    // 조바오: 고릴라 핵 turns left (and its cooldown), the spare core, 드러밍 비트 and 배치기 cooldowns
    gorilla: 0, gorillaFresh: false, gorillaCd: 0, spare: 0, drumCd: 0, drumFresh: false, bellyCd: 0, bellyFresh: false,
    pcroom: 0, pcroomFresh: false, pcNow: false, liz: false,   // 익배's PC방 (turns left), 예성's 리즈시절 (this turn)
    // 카시모: 전하 in this body (anyone's), 환수호박 turns left; 동연: curses in stock and his own turn count
    charge: 0, amber: 0, amberFresh: false, amberUsed: false, thunderCd: 0, thunderFresh: false, waveCd: 0, waveFresh: false,
    spirits: id === 'geto' ? TUNE.getoStart : 0, gt: 0, uzumakiCd: 0, uzumakiFresh: false, hordeCd: 0, hordeFresh: false, out: 0, outT: 0, outFresh: false,
    // 정죠고's 극번 cooldown; 화상 on anyone (turns left)
    meteorCd: 0, meteorFresh: false, scald: 0,
    // 형진: 공부 단계; 호창, 홍찬 (거울: turns left), 채호: cooldowns
    study: id === 'hyungjin' ? TUNE.studyStart : 0, examCd: 0, examFresh: false, dunkCd: 0, dunkFresh: false,
    sawTech: false, mirror: 0, mirrorNew: false, mirrorCd: 0, mirrorFresh: false, shotCd: 0, shotFresh: false, prodigyCd: 0, prodigyFresh: false,
    // (V77) 야동's 뽀뽀 wait; 코윤: 브레인 악셀's count (enemy actions seen), 좌파 레프트's wait, 독 on anyone; 규언's AURA, 재원's 신남
    kissCd: 0, kissFresh: false, brain: 0, hookCd: 0, hookFresh: false, poison: 0, shootCd: 0, shootFresh: false,
    aura: 0, auraInf: false, hype: 0, groove: 0, zerotwoCd: 0, zerotwoFresh: false // (V5.7) 자홈's 흥 and 제로투's wait
  };
}

// (V77) 재규: AURA (규언) and 신남 (재원) as an attack multiplier. (V84) Top level so the status chips use the same formula;
// id is passed for a snapshot, which has no f.id.
const duoAtk = (f, id = f.id) => (id === 'jaegyu' ? (f.auraInf ? 1 + TUNE.auraInfAtk : Math.max(0.5, 1 + (f.aura || 0) * TUNE.auraK)) : id === 'jaegyuJ' ? (f.hype > 0 ? 1 + TUNE.hypeAtk : 1) : 1); // (V5.7) 규언's AURA, 재원's 신남
// (V77) every attack increase f has up right now (한길's 최강 adds the highest enemy's to his own)
function atkBonus(f, id = f.id) {
  let k = Math.max(1, duoAtk(f, id));
  if (f.liz) k *= TUNE.lizMult; // (V78) 예성's 리즈시절 counts too
  if (f.evo > 0) k *= 1 + TUNE.evoAtk * f.evo;
  if (f.rika > 0) k *= TUNE.rikaDmg;
  if (f.overtime) k *= TUNE.overtimeDmg;
  if (f.dress > 0) k *= 1 + TUNE.dressAtk * f.dress;
  if (f.study > 0) k *= 1 + TUNE.studyAtk * f.study;
  if (id === 'jogo') k *= 1 + TUNE.jogoPower;
  if (f.gorilla > 0) k *= TUNE.gorillaDmg;
  if (f.groove > 0 && TUNE.grooveAtk) k *= 1 + TUNE.grooveAtk * f.groove; // (V5.7) 자홈's 흥
  if (domOn(f)) k *= TUNE.domBuffDmg * (id === 'yuta' ? 1 + TUNE.swordSelfAtk : 1);
  if (f.socialBy && k > 1) k = 1; // (V5.7) 「사회주의」: every attack increase of 코윤's enemies is gone
  return k - 1;
}

// every per-move cooldown, as [counter, the 'just set' flag that skips its first tick]
const CD_KEYS = ['purple', 'fuga', 'world', 'beam', 'speech', 'collapse', 'resonance', 'cloud', 'soul', 'spear', 'pcbang', 'drum', 'belly', 'thunder', 'wave', 'uzumaki', 'horde', 'meteor',
  'exam', 'dunk', 'mirror', 'shot', 'prodigy', 'nocare', 'rest', 'twirl', 'monster', 'missile', 'kiss', 'hook', 'shoot', 'zerotwo'].map(k => [k + 'Cd', k + 'Fresh']);

// lineup: [[ids of team 0], [ids of team 1]], 1–3 per team, no duplicates. Default 고죠 vs 스쿠나.
// opts (all optional, for custom battles and the lab): hp/atk/ce {id: multiplier}, noDomain, noRct, noBf, noRest, bfRate (×),
// ceInf (주력 무한), awaken {id: true} (극단적인 능력), first (0/1: which side moves first), turnCap
function simulate(seed, light, lineup, opts) {
  lineup = lineup || [['gojo'], ['sukuna']];
  const O = opts || {};
  const rng = mulberry32(seed >>> 0);
  const rint = (a, b) => a + Math.floor((b - a + 1) * rng());
  const roll = (a, b) => a + 5 * rint(0, Math.round((b - a) / 5)); // a damage roll: min–max in steps of 5
  const teams = [lineup[0].map((id, i) => newFighter(id, 0, i, O)), lineup[1].map((id, i) => newFighter(id, 1, i, O))];
  const all = teams[0].concat(teams[1]);
  const F = {};
  for (const f of all) F[f.id] = f;
  // (V78) 수적 열세 is gone: fewAtk stays 1 and fewDef 0 for everyone
  const alive = f => f.hp > 0;
  const enemiesOf = f => teams[1 - f.team].filter(alive);
  const alliesOf = f => teams[f.team].filter(x => x !== f && alive(x));
  const ev = [];
  const stats = { brain: 0, poison: 0, aura: 0, swap: 0, bf: {}, domains: 0, clash: 0, blocks: 0, simple: 0, amp: 0, rope: 0, copy: 0, hairpin: 0, resonance: 0, guts: 0, lucky: 0, summon: 0, shikiLost: 0, maho: 0, spare: 0, amber: 0, shield: 0 };
  for (const f of all) stats.bf[f.id] = 0;
  const snap = () => {
    const o = {};
    for (const f of all) { o[f.id] = Object.assign({}, f); if (f.summons.length) o[f.id].summons = f.summons.map(x => Object.assign({}, x)); }
    return o;
  };
  const push = e => { e.n = turn; if (!light) e.s = snap(); ev.push(e); return e; };
  const coin = rng() < 0.5 ? 0 : 1, first = O.first === 0 || O.first === 1 ? O.first : coin;
  // 후공 보정: the side that moves second starts with a little more 주력
  // (V5.5) 후공 보정: the side that moves second starts with secondCe more 주력
  if (TUNE.secondCe) for (const f of teams[1 - first]) if (f.maxCe) f.ce = Math.min(f.maxCe, f.ce + TUNE.secondCe);
  // 광역 분산: what an area attack or a domain deals to each of n enemies struck at once
  const splitOf = n => (n > 1 ? TUNE.aoeSplit[Math.min(n, TUNE.aoeSplit.length) - 1] : 1);
  // turn order: TUNE.teamTurns → the sides alternate and a pair's members take turns; otherwise everyone acts once per round
  const order = [];
  for (let i = 0; i < 3; i++) for (const t of [first, 1 - first]) if (teams[t][i]) order.push(teams[t][i]);
  const ptr = [0, 0];
  // (V77) a side's turn order: its members in turn — but in a 3-member side with one 특급 the 특급 comes back every other turn
  // (S,4,S,3…), so adding teammates no longer thins the 특급's actions out
  const rot = [0, 1].map(t => {
    const T = teams[t], base = T.map((f, i) => i);
    const sp = base.filter(i => GRADE_N[T[i].id] === 0), rest = base.filter(i => GRADE_N[T[i].id] !== 0);
    if (!TUNE.spShare || T.length < 3 || sp.length !== 1) return base;
    const r = []; for (const i of rest) r.push(sp[0], i); return r;
  });
  let side = first, idx = 0, cur = TUNE.teamTurns ? teams[first][rot[first][0]] : order[0];
  const nextActor = () => {
    if (!TUNE.teamTurns) { do { idx = (idx + 1) % order.length; } while (!alive(order[idx])); return order[idx]; }
    ptr[side] = (ptr[side] + 1) % rot[side].length; // this side's next member takes its following turn
    side = 1 - side;
    const T = teams[side], R = rot[side];
    while (!alive(T[R[ptr[side]]])) ptr[side] = (ptr[side] + 1) % R.length;
    return T[R[ptr[side]]];
  };
  let turn = 0, winner = null, finisher = null, finBy = null;
  // 실험실 「극단적인 능력」: each fighter's power pushed to the limit from the first turn
  for (const f of all) if (f.awake) {
    if (f.id === 'nanami') f.dress = TUNE.dressMax; // 극단적인 능력: a full 여장괴물 from the first turn
    if (f.id === 'kashimo') { f.amber = 1; f.amberUsed = true; f.ce = f.maxCe; } // 환수호박 from the start, and it never breaks him
    if (f.id === 'geto') f.spirits = TUNE.getoMax + 4;
    if (f.id === 'hyungjin') f.study = TUNE.studyMax; // 공부 100단계부터
    if (f.id === 'hongchan') f.mirror = 1;            // 거울의 방: a mirror that never breaks (it is never used up)
    if (f.id === 'koyun') f.brain = TUNE.brainEvery;  // (V77) 다 읽히는 상대: 브레인 악셀 charged again after every enemy action
    if (f.id === 'jaegyu') { f.aura = TUNE.auraInf + 5; f.auraInf = true; } // (V77) AURA +무한 from the first turn
    if (f.id === 'jaegyuJ') f.hype = 9999;              // (V5.7) 끝없는 신남
    if (f.id === 'jahom') f.groove = TUNE.grooveMax;     // (V5.7) 흥 폭발: 흥 always full, 제로투 without a wait
  }
  const fillCe = () => { if (O.ceInf) for (const f of all) if (f.maxCe) f.ce = f.maxCe; };
  fillCe();
  push({ t: 'intro', a: cur.id, second: TUNE.secondCe ? teams[1 - first].map(f => f.id) : undefined, ce: TUNE.secondCe || undefined, cut: TUNE.firstCut ? Math.round(TUNE.firstCut * 100) : undefined });

  // 무하한 protects 고죠 unless 고죠 is burned out, or amplifying (영역전연 and his own technique can't run together)
  const infinityUp = def => def.id === 'gojo' && !def.burnout && !def.amp;
  // 진화 (스쿠나): one stage every 8 turns — stronger, tougher, a little healed; the world slash opens at stage 4
  const ko = (f, by, how) => { if (f.hp <= 0) { finisher = how; finBy = by.id; } };
  // every blow lands through hurt(): 근성 keeps 노바라 standing at 1 HP the first time one would drop her
  const hurt = (f, dmg) => {
    if (dmg >= f.hp && f.guts > 0 && f.hp > 1) { f.guts = 0; f.hp = TUNE.gutsHp; f.gutsNow = true; return; }
    f.hp = Math.max(0, f.hp - dmg);
    // 보정 필터 (홍찬): the first time he drops under filterAt, the filter puts him back together a little
    if (f.id === 'hongchan' && !f.filterUsed && f.hp > 0 && f.hp < TUNE.filterAt && !(f.peeA > 0)) { f.filterUsed = true; f.filterNow = Math.min(TUNE.filterHeal, f.maxHp - f.hp); f.hp += f.filterNow; }
  };
  // 형진's 공부 단계 (studyMax at most); every 25 stages is announced right after the blow or turn that got him there (gutsCheck)
  function studyUp(f, n) {
    const was = f.study;
    f.study = Math.min(TUNE.studyMax, f.study + n);
    if (Math.floor(f.study / 25) > Math.floor(was / 25)) f.studyNow = true;
    return f.study - was;
  }
  // announced right after the blow that triggered it
  function gutsCheck() {
    for (const f of all) if (f.gutsNow) {
      f.gutsNow = false; f.gutsUsed = true; stats.guts++;
      f.ce = Math.min(f.maxCe, f.ce + TUNE.gutsCe);
      push({ t: 'guts', a: f.id, ce: TUNE.gutsCe });
    }
    for (const f of all) if (f.pcNow) { f.pcNow = false; if (f.hp > 0) push({ t: 'pcroom', a: f.id, turns: f.pcroom }); }
    for (const f of all) if (f.studyNow) { f.studyNow = false; if (f.hp > 0) push({ t: 'study', a: f.id, lvl: f.study }); }
    for (const f of all) if (f.filterNow) { const heal = f.filterNow; f.filterNow = 0; push({ t: 'filter', a: f.id, heal }); }
    for (const f of all) if (f.auraInfNow) { f.auraInfNow = false; push({ t: 'auraInf', a: f.id }); }
  }

  // 탱커 (조바오) and 사춘기 대폭발 shrug off every stop, burnout and bind; 익배 runs off to the PC방 when one takes hold of him
  const ccFree = f => f.id === 'panda' || f.amber > 0 || (TUNE.giantFree && f.id === 'yuta' && f.rika > 0);
  const pcOn = f => { if (f.id === 'megumi' && f.hp > 0 && !f.trance) { f.pcroom = TUNE.pcroomTurns; f.pcroomFresh = f === cur; f.pcNow = true; } };
  function stopOn(f, n, by) { if (ccFree(f)) return false; f.stun = Math.max(f.stun, n); f.stunBy = by; pcOn(f); return true; }
  function burnOn(f, n) { if (ccFree(f)) return false; f.burnout = Math.max(f.burnout, n); pcOn(f); return true; }
  function bindOn(f, n) { if (ccFree(f)) return false; f.bind = Math.max(f.bind, n); pcOn(f); return true; }
  // 탱커: while 조바오 has more than half his HP (tankAt), every single blow at his side has to go to him
  const targetsOf = me => { const es = enemiesOf(me), tk = es.find(o => o.id === 'panda' && o.hp > o.maxHp * TUNE.tankAt); return tk ? [tk] : es; };
  // 거울 셀카: the mirror a blow at f runs into — f's own, or (mirrorTeam) a teammate's
  const mirrorFor = f => (f.mirror > 0 ? f : TUNE.mirrorTeam ? alliesOf(f).find(x => x.mirror > 0) || null : null);
  const redirect = (me, op) => { const ts = targetsOf(me); return !ts.length || ts.includes(op) ? op : ts[0]; };
  // the single blows each side has thrown at each enemy: in a team fight the AI spreads them out
  const aimed = [{}, {}];
  const aimedAt = (me, f) => aimed[me.team][f.id] || 0;
  function pickTarget(me) {
    const es = targetsOf(me);
    if (es.length === 1) return es[0];
    const least = Math.min(...es.map(f => aimedAt(me, f)));
    const c = es.filter(f => aimedAt(me, f) === least);
    return c[Math.floor(rng() * c.length)];
  }
  // 필중: only while the domain is open
  const sureOn = (me, op) => me.id === 'gojo' || domOn(me); // (V68) 한길 「최강」: nothing blocks or dodges his blows; (V77) nobody slips a domain's sure hits
  // (V77) 젖음 (오줌받아라): no healing of any kind
  const wet = f => f.peeA > 0;
  const strongest = me => (me.id === 'gojo' ? Math.max(0, ...enemiesOf(me).map(f => atkBonus(f))) : 0);
  // every bonus that applies is noted on the event as e.up ([name, +fraction]); a 특급 cut on the defender's side goes to e.dn
  function atkMult(me, dmg, e, op) {
    const eq = !!me.socialBy; // (V5.7) 「사회주의」: increases don't count (decreases still do)
    const up = [], k = (n, m) => { if (eq && m > 1 && n !== '설정') return; dmg = Math.round(dmg * m); if (m !== 1) up.push([n, Math.round((m - 1) * 100) / 100]); };
    if (me.evo > 0 && !e.shk) k('숙성', 1 + TUNE.evoAtk * me.evo); // 진화: +6% damage a stage
    if (me.rika > 0) k('우유', TUNE.rikaDmg);
    if (me.overtime) k('풀메이크업', TUNE.overtimeDmg);
    if (me.dress > 0) k('여장', 1 + TUNE.dressAtk * me.dress); // (V66) 야동's 여장 stages
    if (me.study > 0) k('공부', 1 + TUNE.studyAtk * me.study); // 형진: +1% a stage
    if (me.id === 'jogo') k('힘힘힘', 1 + TUNE.jogoPower); // 주환: hits harder than anyone (defence counts double against him: land)
    if (me.liz) k('리즈시절', TUNE.lizMult); // 예성이 리즈시절
    if (me.gorilla > 0) k('폭식', TUNE.gorillaDmg); // 고릴라 핵
    if (me.groove > 0 && TUNE.grooveAtk) k('흥', 1 + TUNE.grooveAtk * me.groove); // (V5.7) 자홈
    if (me.id === 'koyun' && LEFT_FOES.has(op.id)) k('좌익', 1 + TUNE.leftAtk); // (V5.7) 코윤's 좌익
    if ((me.id === 'jaegyu' || me.id === 'jaegyuJ') && !e.shk) { const d = duoAtk(me); if (d !== 1) k(me.id === 'jaegyu' ? (me.auraInf ? 'AURA +무한' : 'AURA') : '신남', d); } // (V77)
    if (!e.shk) { const s = strongest(me); if (s > 0) k('최강', 1 + s); } // (V77) 한길: the highest enemy attack increase is his too
    if (sureOn(me, op)) e.sure = true;
    if (domOn(me)) { e.domBuff = true; k('영역', TUNE.domBuffDmg); } // (V66) 영역전개 +15% while it is open (V77: on everyone)
    if (domOn(me) && me.id === 'yuta') k('소인국', 1 + TUNE.swordSelfAtk); // (V77) 소인국: 홍림 himself +15%
    if (me.peeA > 0) k('젖음', Math.max(0.1, 1 - TUNE.peeAtk * me.peeA));
    const g = gradeK(me, op, e.shk, e);
    if (g > 1) k('특급', g); else if (g < 1) { dmg = Math.round(dmg * g); (e.dn || (e.dn = [])).push(['특급', Math.round((1 - g) * 100) / 100]); }
    if (me.atkK !== 1) k('설정', me.atkK);
    if (up.length) e.up = up;
    return dmg;
  }
  // dodge (도둑 체질) → block (방패) → reductions (방패, 크리에이티브 모드, 각자의 방어, PC방, 수적 열세)
  function land(me, op, M, mv, dmg, e) {
    // (V66) 오줌 (방어 −20%) and 광대 드릴's wound: the target takes more, whatever else happens to the blow
    if (op.peeD > 0) { dmg *= 1 + TUNE.peeDef * op.peeD; (e.up || (e.up = [])).push(['젖음', Math.round(TUNE.peeDef * op.peeD * 100) / 100]); }
    if (op.wound > 0) { dmg *= 1 + TUNE.drillCut; (e.up || (e.up = [])).push(['광대 상처', TUNE.drillCut]); }
    if (e.pierceAll) return r5(dmg); // 손키스·광대 승천·한 달 안 씻은 몸 untie every defence: no block, no cut, no dodge
    // 도둑 체질: any blow that isn't a sure hit can miss him completely
    if (op.hr && !e.sure && !(TUNE.examSure && mv === 'exam') && rng() < evadeOf(op)) { e.evaded = true; return 0; }
    // 토우지's cursed tools pierce defence: no 무하한, no damage reduction (육안 can't read them either);
    // after 천역모 even his bare fist goes through 무하한 once
    const weapon = TOJI_WEAPONS.has(mv);
    const thru = (mv === 'drum' && op.id !== 'koyun') || mv === 'monster' || !!e.crit; // (V5.7) 좌익: 코윤 doesn't take 드럼통's effect // 드럼통 폭탄, 여장괴물 강림, and 크리티컬 (V48): the blow goes through every cut (방패 can still stop it outright)
    const infRaw = infinityUp(op), inf = infRaw && !weapon && me.breach !== op.id;
    if (infRaw && !inf) e.unInf = mv === 'spear' ? 'spear' : weapon ? 'weapon' : 'breach';
    const k = e.amp ? 1 - TUNE.ampCut : 1; // 영역전연 leaves 방패, 크리에이티브 모드 and defence at 10%
    if (inf && blocked(me, M, e, k * (op.awake ? 1.5 : 1))) dmg = 0;
    const pre = dmg;
    if (!e.blocked) {
      // 힘힘힘 (주환): every defence counts double against him (90% at most)
      const tw = me.id === 'jogo' ? TUNE.jogoDefK : 1, pct = x => Math.round(x * 100) / 100;
      let cut = 0;
      const dn = e.dn || [];
      const eq = !!op.socialBy; // (V5.7) 「사회주의」: no defence increase
      if (inf && !thru && !eq) { const c = (1 - TUNE.infinityGuard) * k * tw; cut += c; e.guard = true; dn.push(['방패', pct(c)]); }
      if (op.id === 'gojo' && op.sixEyes && !op.burnout && !weapon && !thru && !eq) { const c = TUNE.sixEyesCut * k * tw; cut += c; e.guard = true; dn.push(['크리에이티브', pct(c)]); }
      if (thru && (inf || defOf(op) > 0)) e.pierceDef = true;
      if (cut > 0) dmg = Math.round(dmg * (1 - Math.min(0.9, cut)));
      const own = (defOf(op) + (op.id === 'koyun' && LEFT_FOES.has(me.id) ? TUNE.leftDef : 0)) * (mv === 'bite' && op.id === 'hyungjin' ? TUNE.biteStudy : 1), pc = op.pcroom > 0 && !eq ? TUNE.pcroomCut : 0; // (V5.7) 좌익
      const def = weapon || thru ? 0 : Math.min(0.9, ((mv === 'poke' || mv === 'dribJ' ? 0 : own) + pc + (eq ? Math.min(0, op.fewDef) : op.fewDef)) * tw) * k; // 대도's tools and 드럼통 폭탄 cut past them; 뾰족 광대 찌르기 and 슈슈슉 past the target's own
      if (weapon && (own > 0 || pc > 0)) e.pierceDef = true;
      if (def > 0) {
        dmg = Math.round(dmg * (1 - def)); e.guard = true;
        if (own > 0) dn.push([op.id === 'koyun' && LEFT_FOES.has(me.id) && !domOn(op) ? '좌익' : defName(op), pct(own * k * tw)]);
        if (pc > 0) dn.push(['PC방', pct(pc * k * tw)]);
      }
      else if (def < 0) { dmg = Math.round(dmg * (1 - def)); (e.up || (e.up = [])).push([defName(op), pct(-def)]); } // (V77) AURA below 0: he takes more
      if (tw > 1 && dn.length) e.twice = true;
      if (dn.length) e.dn = dn;
      if (pre > 0 && dmg < pre * (1 - TUNE.defCap)) { dmg = Math.round(pre * (1 - TUNE.defCap)); e.defCap = true; } // (V77) all defence together: 90% at most
    }
    return r5(dmg);
  }

  // 무하한's block roll (not against a domain's sure hit)
  function blocked(me, M, e, k) {
    if (!M.block || e.sure) return false;
    const pb = M.block * (k === undefined ? 1 : k);
    if (rng() >= pb) return false;
    e.blocked = true; stats.blocks++;
    return true;
  }

  // 크리티컬: ×2 damage and +15 주력; 나나미 has his own odds and a zone (2 turns of higher odds)
  function blackFlash(me, e) {
    const nan = me.id === 'nanami';
    const p = O.noBf ? 0 : Math.min(0.95, (nan ? (me.zone > 0 ? TUNE.nanamiBfZone : TUNE.nanamiBf) : TUNE.bfBase) * (O.bfRate || 1));
    if (rng() >= p) return false;
    e.crit = true;
    return true;
  }
  // a black flash that was stopped or slipped never happened
  function bfLanded(me, e) {
    if (!e.crit) return;
    if (e.blocked || e.evaded) { e.crit = false; return; }
    me.ce = Math.min(me.maxCe, me.ce + TUNE.bfCe); stats.bf[me.id]++;
    if (me.id === 'nanami' && TUNE.nanamiBfZone > TUNE.nanamiBf) me.zone = 3; // the zone (dropped in V48: both odds are the same)
  }

  // techniques 유타's 카피 can take: damaging cursed techniques (not domains, basic strikes, tools or 유타's own)
  const TOJI_WEAPONS = new Set(['cloud', 'soul', 'spear']);
  const CURSED_TOOLS = new Set(['tool', 'rope', 'cloud', 'soul', 'spear']); // the ones that can break
  // 특급: 한길·하율·홍림 and 대하율 (its blows, and 익배's side while it holds the field) against everyone below
  const GRADE = new Set(['gojo', 'sukuna', 'yuta']);
  // (V50) 사춘기 대폭발 no longer counts as 특급: 예성 keeps his 1급 limits all the way through (GRADE_CAP, capOf)
  const atkGrade = (me, shk) => GRADE.has(me.id) || shk === 'mahoraga';
  const defGrade = op => GRADE.has(op.id) || op.summons.some(x => x.k === 'mahoraga');
  function gradeK(me, op, shk, e) {
    const a = atkGrade(me, shk), d = defGrade(op);
    if (a && !d && TUNE.gradeAtk) { if (e) e.grade = 'atk'; return 1 + TUNE.gradeAtk; }
    if (!a && d && TUNE.gradeDef) { if (e) e.grade = 'def'; return 1 - TUNE.gradeDef; }
    return 1;
  }
  const COPYABLE = new Set(['blue', 'red', 'purple', 'selfPurple', 'dismantle', 'cleave', 'fuga', 'world', 'ratio', 'collapse', 'nail', 'resonance', 'heel', 'kiss', 'twirl', 'monster', 'poke', 'drill', 'rise', 'missile', 'bolt', 'curse', 'horde', 'uzumaki', 'insects', 'erupt', 'meteor',
    'quiz', 'book', 'exam', 'cross', 'three', 'dunk', 'flash', 'shot', 'copycat', 'first', 'prodigy', 'poison', 'seize', 'lefthook', 'passG', 'passJ', 'dribG', 'dribJ', 'shootG', 'shootJ', 'sauce', 'ramja', 'zerotwo']); // 환수호박's lightning is his body itself: nothing to copy
  const SCALD = new Set(['insects', 'erupt', 'meteor']);
  // 미세한 틈새 (홍림, V49; V50: every attack of his, 고함 and 따라 하기 too): gap × gapP of the time it goes through defence, 방패 and dodge
  const gapRoll = (me, e) => { if (me.id === 'yuta' && me.gap > 0 && !e.pierceAll && rng() < TUNE.gapP[me.gap - 1]) { e.pierceAll = true; e.gap = me.gap; } };
  // (V77) 브레인 악셀 (코윤): after brainEvery enemy actions he reads the next technique aimed at him — it never happens (its 주력 is spent),
  // and his left hand answers at once. Not 한길's (최강) nor any sure hit, not a curse's bite or 대하율's blow
  function brainOn(op, me, mv, opt) {
    if (!op || op.id !== 'koyun' || op.hp <= 0 || op.stun > 0 || op.brain < TUNE.brainEvery || opt.shk || opt.minion || opt.counter) return false;
    if (!(MOVES[mv].cost > 0 || TOJI_WEAPONS.has(mv) || mv === 'copy' || mv === 'speech') || sureOn(me, op)) return false;
    op.brain = 0; stats.brain++;
    push({ t: 'brain', a: op.id, d: me.id, mv, v: rint(0, 99) });
    if (me.hp > 0) hit(op, me, 'counter', { counter: true });
    return true;
  }
  // (V77) 재규's AURA (규언): AURA +무한 for good once it passes auraInf
  function auraUp(f, n) {
    if (f.auraInf) return;
    f.aura = Math.max(TUNE.auraMin, f.aura + n);
    if (f.aura > TUNE.auraInf) { f.auraInf = true; f.auraInfNow = true; } // announced right after (gutsCheck)
  }
  const noteTech = (me, mv) => { for (const f of enemiesOf(me)) { if (f.id === 'yuta') f.copyable = { by: me.id, mv }; if (f.id === 'chaeho') f.sawTech = true; } };

  // 카피 (유타, during 완전현현): the technique an enemy just used, copied and thrown back at its user.
  // Only the damage is copied (×2, 400 at most; no 완전현현 bonus on top); 무하한 meets it at that technique's tier.
  function copyTech(me, op, src) {
    op = redirect(me, op);
    me.ce -= costOf(me, MOVES.copy.cost);
    if (brainOn(op, me, 'copy', {})) return;
    const S = MOVES[src];
    let dmg = Math.round(roll(S.min, S.max) * TUNE.copyMult);
    const e = { t: 'act', a: me.id, d: op.id, mv: 'copy', src, v: rint(0, 99) };
    if (src === 'world') e.pierceAll = true; // a copied world slash still cuts through everything
    gapRoll(me, e);
    dmg = atkMult(me, dmg, e, op); // (V77) 우유, 소인국 and 젖음 count for a copy too
    dmg = land(me, op, S, 'copy', dmg, e);
    if (dmg > TUNE.copyMax) { dmg = TUNE.copyMax; e.capped = true; }
    if (!e.blocked && !e.evaded && guard(op, dmg, e)) dmg = e.dmg; else hurt(op, dmg);
    e.dmg = dmg;
    stats.copy++;
    ko(op, me, 'copy');
    push(e);
    gutsCheck();
  }

  // 가스라이팅 ------------------------------------------------------------------------------------------
  // damage to 대하율; returns what it took and whether it fell (then it leaves; 가스라이팅 is used up)
  function shikiHurt(owner, x, dmg) {
    dmg = r5(dmg);
    x.hp = Math.max(0, x.hp - dmg);
    const r = { dmg, hp: x.hp };
    if (x.hp <= 0) {
      owner.summons = owner.summons.filter(y => y !== x);
      stats.shikiLost++;
      r.broke = true;
    }
    return r;
  }
  // while 대하율 is out, everything meant for 익배 lands on it (area attacks and domains too). Returns true when it did.
  function guard(op, dmg, h) {
    const mh = mahoOf(op);
    if (!mh) return false;
    const r = shikiHurt(op, mh, dmg);
    h.sub = 'mahoraga'; h.dmg = r.dmg; h.subHp = r.hp; if (r.broke) h.subBroke = true;
    return true;
  }
  // area attacks catch 대하율 too (not twice when it already took 익배's share)
  function splash(e, owner, roll, skipMaho) {
    for (const x of owner.summons.slice()) {
      if (skipMaho && x.k === 'mahoraga') continue;
      const r = shikiHurt(owner, x, roll());
      (e.sh || (e.sh = [])).push({ o: owner.id, k: x.k, dmg: r.dmg, hp: r.hp, broke: r.broke || undefined });
    }
  }
  // while 대하율 is out, a blow aimed at 익배 can only land on 대하율 (sure hits and 「공명」 too)
  const mahoOf = f => (f.summons.length ? f.summons.find(x => x.k === 'mahoraga') : null);
  function shikiTarget(att, op) { return mahoOf(op); }
  // 가스라이팅: 대하율 takes the field in 익배's place and strikes at once; he steps back (no action, no 주력) until it leaves
  function gaslight(me) {
    me.ce -= costOf(me, MOVES.gaslight.cost); stats.maho++; me.gaslightUsed = true; // once a fight
    me.trance = true; me.amp = false; me.stun = 0; me.bind = 0; me.burnout = 0;
    me.summons = [{ k: 'mahoraga', hp: SHIKI.mahoraga.hp, max: SHIKI.mahoraga.hp, left: me.awake ? 999 : TUNE.gaslightTurns }]; // 극단적인 능력: it never leaves
    push({ t: 'summon', a: me.id, k: 'mahoraga', hp: SHIKI.mahoraga.hp, turns: me.summons[0].left, v: rint(0, 99) });
  }
  // after 익배's turn 대하율 strikes once (V5.5: no more twice while 「밤샘 피시방」 is open); after its gaslightTurns-th turn it comes to its senses and leaves
  function shikiTurn(me) {
    for (const x of me.summons.slice()) {
      if (!alive(me) || !me.summons.includes(x) || !enemiesOf(me).length) continue;
      hit(me, pickTarget(me), SHIKI[x.k].mv, { shk: x.k });
      passives();
    }
    for (const x of me.summons.slice()) if (alive(me) && --x.left <= 0) {
      me.summons = me.summons.filter(y => y !== x);
      push({ t: 'gaslightEnd', a: me.id });
    }
  }

  // (V66) an open domain of this kind on the other side of f (천여주박 is never found by one)
  const foeDomain = (f, kind) => teams[1 - f.team].some(o => alive(o) && domOn(o) && CHAR[o.id].domain === kind);
  // (V66) 광대지옥 (an enemy's open domain) and 뾰족한 광대 (제웅's own skin): part of a blow that landed goes back at its thrower
  function recoil(me, op, dmg, e, area) {
    if (dmg <= 0 || me.hp <= 0) return 0;
    let back = 0;
    if (foeDomain(me, 'hell')) back += dmg * TUNE.hellBack;
    if (op && op.id === 'nobara' && !area && TUNE.thorns) back += dmg * TUNE.thorns * (op.awake ? 3 : 1); // 극단적인 능력: three times as sharp
    back = Math.min(r5(back), me.hp - 5); // it hurts, but never fells the thrower (like 고함's throat)
    if (back <= 0) return 0;
    me.hp -= back; e.back = back;
    return back;
  }
  // (V66) 하율: always exactly his blow's number, on whoever he swung at — no tank, no stand-in, no block, dodge, cut, shield or mirror
  function fixedBlow(me, op) {
    aimed[me.team][op.id] = aimedAt(me, op) + 1;
    const dmg = MOVES.claw.min;
    const e = { t: 'act', a: me.id, d: op.id, mv: 'claw', v: rint(0, 99), fixed: true, pierceAll: true };
    if (me.burnout > 0) e.burnt = true; else if (me.bind > 0) e.bindAct = true;
    hurt(op, dmg); e.dmg = dmg;
    recoil(me, op, dmg, e);
    ko(op, me, 'claw');
    push(e);
    gutsCheck();
  }

  function hit(me, op, mv, opt) {
    opt = opt || {};
    if (me.id === 'sukuna' && mv === 'claw' && !opt.shk) { fixedBlow(me, op); return; }
    op = redirect(me, op); // 탱커
    aimed[me.team][op.id] = aimedAt(me, op) + 1;
    me.ce -= costOf(me, MOVES[mv].cost);
    if (brainOn(op, me, mv, opt)) return; // (V77) 코윤 read it coming
    // 해/팔 can erupt into 세계를 가르는 참격: 스쿠나 pays only the original cost and it does not use up a 참격 charge.
    let proc = null;
    if ((mv === 'dismantle' || mv === 'cleave') && rng() < TUNE.worldProc) { proc = mv; mv = 'world'; }
    const M = MOVES[mv];
    let dmg = roll(M.min, M.max);
    const e = { t: 'act', a: me.id, d: op.id, mv, v: rint(0, 99) };
    if (proc) e.proc = proc;
    if (opt.amp) { e.amp = true; if (opt.on) e.ampOn = true; }
    if (opt.off) e.ampOff = true;
    // 흑승 unties every defence, 공명 hits the soul itself, and 세계를 가르는 참격 cuts the world the defence stands in:
    // no 무하한, no 육안 dodge, no damage reduction
    if (mv === 'rope' || mv === 'resonance' || mv === 'world') e.pierceAll = true;
    gapRoll(me, e); // 미세한 틈새
    if (mv === 'resonance') {
      // the nails in the target carry the blow (and are used up); 3 own turns before the next one
      e.used = op.nails; dmg = capOf(me, dmg + TUNE.resNail * op.nails); op.nails = 0;
      me.resonanceCd = TUNE.resCd; me.resonanceFresh = true; stats.resonance++;
    }
    if (opt.counter) e.counter = true; // (V77) 코윤's answer to a technique he read
    if (opt.shk) e.shk = opt.shk; // 대하율's own move (익배's burnout or bind doesn't touch it)
    else if (opt.minion) e.minion = true; // a released curse of 동연's, likewise
    else if (me.burnout > 0) e.burnt = true;
    else if (me.bind > 0) e.bindAct = true;
    if (M.bf && blackFlash(me, e)) dmg = Math.round(dmg * TUNE.bfMult);
    // 리카 완전현현 중 타격: 리카의 주력이 흘러든다 (+25)
    if (mv === 'slash' && me.id === 'yuta' && me.rika > 0) { const g = Math.min(TUNE.rikaStrikeCe, me.maxCe - me.ce); me.ce += g; e.rikaCe = g; }
    if (mv === 'ratio' && rng() < TUNE.ratioCrit) { e.weak = true; dmg = Math.round(dmg * TUNE.ratioMult); }
    if (mv === 'three' && rng() < (domOn(me) ? 1 : TUNE.threeCrit)) { e.swish = true; dmg = Math.round(dmg * TUNE.threeMult); } // 3점슛: all net
    if (mv === 'copycat' && me.sawTech) { e.copied = true; dmg = Math.round(dmg * TUNE.copycatMult); } // he just saw how it's done
    if (me.id === 'chaeho' && !e.crit && rng() < talentOf(me)) { e.talent = true; dmg = Math.round(dmg * TUNE.talentMult); } // 재능 발휘
    if (me.id === 'hyungjin' && mv !== 'pen') e.study = studyUp(me, rint(TUNE.studySkill[0], TUNE.studySkill[1])); // a technique is study too
    if (mv === 'bolt') { e.used = op.charge; dmg = capOf(me, dmg + TUNE.boltPer * op.charge); op.charge = 0; } // 방전: the 전하 in the target pulls it in
    if (mv === 'lefthook') { if (op.poison > 0) { e.hook = op.poison; dmg = capOf(me, Math.round(dmg * (1 + TUNE.hookPer * op.poison))); } me.hookCd = TUNE.hookCd; me.hookFresh = true; } // (V77) 좌파 레프트
    if (mv === 'kiss') { me.kissCd = TUNE.kissCd; me.kissFresh = true; }
    if (mv === 'zerotwo') { if (me.groove > 0) { e.groove = me.groove; dmg = capOf(me, Math.round(dmg * (1 + TUNE.grooveK * me.groove))); if (!me.awake && TUNE.grooveSpend) me.groove = 0; } me.zerotwoCd = me.awake ? 0 : TUNE.zerotwoCd; me.zerotwoFresh = true; } // (V5.7) 자홈
    if (mv === 'shootJ') { me.shootCd = TUNE.shootCd; me.shootFresh = true; }
    if (mv === 'thunder') { me.thunderCd = TUNE.thunderCd; me.thunderFresh = true; }
    if (mv === 'meteor') { me.meteorCd = me.awake ? 0 : TUNE.meteorCd; me.meteorFresh = true; } // 극단적인 능력: no wait between meteors
    if (mv === 'curse') { me.spirits--; e.left = me.spirits; me.out = Math.min(TUNE.outMax, me.out + 1); me.outT = TUNE.outTurns; me.outFresh = true; e.out = me.out; }
    if (mv === 'uzumaki') { e.used = me.spirits + me.out; dmg = capOf(me, dmg + TUNE.uzuPer * e.used); me.spirits = 0; me.out = 0; me.outT = 0; me.uzumakiCd = TUNE.uzumakiCd; me.uzumakiFresh = true; } // the released ones are wound in too
    dmg = atkMult(me, dmg, e, op);
    dmg = land(me, op, M, mv, dmg, e);
    bfLanded(me, e);
    if (mv === 'purple' && op.stun === 0 && !e.sure && rng() < TUNE.purpleGraze) { e.grazed = true; dmg = Math.round(dmg * 0.5); }
    if (mv === 'purple' || mv === 'selfPurple') { me.purpleCd = TUNE.purpleCd; me.purpleFresh = true; }
    if (mv === 'fuga') { me.fugaCd = TUNE.fugaCd; me.fugaFresh = true; }
    if (mv === 'beam') { me.beamCd = TUNE.beamCd; me.beamFresh = true; }
    if (mv === 'exam') { me.examCd = TUNE.examCd; me.examFresh = true; }
    if (mv === 'dunk') { me.dunkCd = me.awake ? 0 : TUNE.dunkCd; me.dunkFresh = true; } // 극단적인 능력: no wait between dunks
    if (mv === 'shot') { me.shotCd = TUNE.shotCd; me.shotFresh = true; }
    if (mv === 'prodigy') { me.prodigyCd = TUNE.prodigyCd; me.prodigyFresh = true; }
    if (mv === 'world' && !proc) { me.worldCd = TUNE.worldCd; me.worldFresh = true; me.worldLeft--; e.left = me.worldLeft; }
    if (mv === 'tool') { me.tools--; e.left = me.tools; }
    if (mv === 'rope') { me.ropes--; e.left = me.ropes; stats.rope++; }
    if (opt.off) dmg = Math.round(dmg * TUNE.ampOffDmg); // switching 영역전연 off costs half the strike
    if (opt.k) dmg = Math.round(dmg * opt.k);            // a poke on the side of another action
    // 주령조술: one of 동연's curses throws itself in front of a single blow (not one that unties every defence)
    if (op.id === 'geto' && op.spirits > 0 && dmg > 0 && !e.pierceAll && !e.sure && rng() < TUNE.getoShield) {
      op.spirits--; dmg = Math.round(dmg * (1 - Math.min(0.9, TUNE.getoCut * (me.id === 'jogo' ? TUNE.getoJogo : 1)))); e.shield = op.spirits; stats.shield++;
    }
    // 거울 셀카 (홍찬): the mirror meets one blow — it lands lighter, and part of it flies back at whoever threw it
    // (not a sure hit, nor a blow that unties every defence)
    const mo = mirrorFor(op); // (V50.5: 홍찬's mirror can stand for a teammate too)
    if (mo && dmg > 0 && !e.blocked && !e.evaded && !e.pierceAll && !e.sure && mv !== 'bite' && !(!TUNE.toolMirror && TOJI_WEAPONS.has(mv))) { // (V71) a curse's bite doesn't use the mirror up
      const tech = (M.cost > 0 || TOJI_WEAPONS.has(mv)) && !opt.shk; // a technique caught in the mirror flies back far harder than a poke, and the shot is worth 주력
      const ak = mo === op ? 1 : TUNE.mirrorAllyK; // (held up for a teammate, it catches less of it)
      const back = r5(capOf(mo, dmg * (tech ? TUNE.mirrorBack : TUNE.mirrorBackBasic) * ak)); // what goes back is 홍찬's own blow: his grade's cap
      dmg = Math.round(dmg * (1 - TUNE.mirrorCut * ak)); if (mo !== op) e.mirrorK = ak; if (!mo.awake) { mo.mirror = 0; mo.mirrorNew = false; } e.mirror = back; if (mo !== op) e.mirrorBy = mo.id;
      if (tech) { const g = Math.min(mo.maxCe - mo.ce, TUNE.mirrorCe); if (g > 0) { mo.ce += g; e.mirrorCe = g; } }
      const mh = opt.shk ? mahoOf(me) : null;
      if (mh) { const r = shikiHurt(me, mh, back); e.mirrorSub = opt.shk; if (r.broke) e.mirrorBroke = true; }
      else { hurt(me, back); if (me.hp <= 0) { e.mirrorKo = true; ko(me, mo, 'mirror'); } }
    }
    // 블록슛 (호창) and 재능 (채호): a single blow can be swatted down / shrugged off without trying (not a sure hit, nor one that unties everything)
    if ((op.id === 'hochang' || op.id === 'chaeho') && dmg > 0 && !e.blocked && !e.evaded && !e.pierceAll && !e.sure && !(TUNE.toolPierce && TOJI_WEAPONS.has(mv) && op.id === 'chaeho') &&
      rng() < (op.id === 'hochang' ? swatOf(op) * (mv === 'bite' ? TUNE.biteSwat : mv === 'flash' || mv === 'shot' ? TUNE.photoSwat : 1) : TUNE.talentDefP * (op.awake ? 2 : 1))) {
      dmg = Math.round(dmg * (1 - (op.id === 'hochang' ? TUNE.swatCut : TUNE.talentDefCut)));
      if (op.id === 'hochang') e.swat = true; else e.natural = true;
    }
    // 가스라이팅: a blow meant for 익배 lands on 대하율 while it is out
    const sub = !e.evaded && !e.blocked ? shikiTarget(me, op) : null;
    if (TUNE.firstCut && turn === 1) { dmg = Math.round(dmg * (1 - TUNE.firstCut)); e.firstCut = true; } // (V5.5) 선공 보정: the fight's first action lands lighter
    dmg = r5(dmg);
    const eatFrom = sub ? sub.hp : op.hp; // 먹방 eats a share of what the target had
    if (sub) {
      const r = shikiHurt(op, sub, dmg);
      dmg = r.dmg; e.sub = sub.k; e.subHp = r.hp;
      if (r.broke) e.subBroke = true;
    } else hurt(op, dmg);
    e.dmg = dmg;
    if (!e.blocked && !e.evaded) recoil(me, sub ? null : op, dmg, e);
    // 먹방 (조바오): every blow that lands eats pandaEat of the target's HP back for him
    if (me.id === 'panda' && dmg > 0 && me.hp > 0 && !wet(me)) { const h = Math.min(me.maxHp - me.hp, TUNE.pandaEatMax, r5(eatFrom * TUNE.pandaEat)); if (h > 0) { me.hp += h; e.drain = h; } } // (V66: pandaEatMax at most)
    // 화상: 정죠고's fire keeps burning on the one it caught
    if (SCALD.has(mv) && dmg > 0 && !sub && op.hp > 0 && !e.blocked && !e.evaded) { op.scald = mv === 'insects' ? Math.min(TUNE.scaldMax, Math.max(op.scald, 1) + TUNE.insectAdd) : Math.max(op.scald, TUNE.scaldTurns); e.scald = op.scald; }
    // 못 박기 (3) and 망치 (1): the nails stay in whatever they hit — 익배's body or 대하율 if it took the blow —
    // unless 무하한 stopped them or the blow missed
    if ((mv === 'nail' || mv === 'hammer') && !e.blocked && !e.evaded) {
      const tgt = !sub ? op : op.summons.includes(sub) ? sub : null;
      if (tgt) {
        const have = tgt.nails || 0;
        e.nailAdd = Math.max(0, Math.min(mv === 'nail' ? TUNE.nailHit : 1, TUNE.nailMax - have));
        tgt.nails = have + e.nailAdd; e.nailed = tgt.nails;
      }
    }
    if (mv === 'blue' && !sub && op.hp > 0 && !op.hr && rng() < TUNE.blueBurn && burnOn(op, 1)) e.burn = true;
    // 여의봉 and 뇌격 leave 전하 in the body they land on
    if ((mv === 'rod' || mv === 'thunder') && me.id === 'kashimo' && !sub && !e.blocked && !e.evaded && op.hp > 0 && op.charge < TUNE.chargeMax) { op.charge++; e.charge = op.charge; }
    // 천역모: the technique it touches comes undone — the target burns out, and an 영역전연 is torn off
    if (mv === 'spear' && !sub && op.hp > 0) {
      if (!op.hr && burnOn(op, TUNE.spearBurn)) e.burn = TUNE.spearBurn;
      if (op.amp) { op.amp = false; e.ampBroken = true; }
    }
    if (mv === 'cloud') { me.cloudCd = TUNE.cloudCd; me.cloudFresh = true; }
    if (mv === 'drum') { me.drumCd = TUNE.drumCd; me.drumFresh = true; }
    if (mv === 'belly') { me.bellyCd = TUNE.bellyCd; me.bellyFresh = true; }
    if (mv === 'belly' && !sub && !e.blocked && !e.evaded && op.hp > 0 && op.id !== 'koyun' && rng() < TUNE.bellyStun && stopOn(op, 1, 'belly')) e.stunned = true; // (V5.7) 좌익: 코윤 is never shut in a 드럼통
    if (mv === 'soul') { me.soulCd = TUNE.soulCd; me.soulFresh = true; }
    if (mv === 'spear') { me.spearCd = TUNE.spearCd; me.spearFresh = true; if (TUNE.spearBreach) me.breach = op.id; }
    else if (me.breach) me.breach = null;
    if (mv === 'resonance' && !sub && op.hp > 0 && rng() < TUNE.resStun && stopOn(op, 1, 'resonance')) e.stunned = true;
    if (mv === 'tool' && !sub && !e.blocked && !e.evaded && op.hp > 0 && rng() < TUNE.toolStun && stopOn(op, 1, 'tool')) e.stunned = true;
    // 크리티컬 that lands knocks the target out for a turn 33% of the time
    if (e.crit && !sub && op.hp > 0 && rng() < TUNE.bfStun && stopOn(op, 1, 'blackflash')) e.stunned = true;
    // 안궁금해: the target's next action is a basic strike only; 스카ㄱㄱ: dragged off to the PC방, it loses a turn
    if (mv === 'nocare' && !sub && !e.blocked && !e.evaded && op.hp > 0 && !op.hr && burnOn(op, TUNE.nocareBurn)) e.burn = TUNE.nocareBurn;
    if (mv === 'pcbang') { me.pcbangCd = TUNE.pcbangCd; me.pcbangFresh = true; }
    // 훔친 간식 (대도): tojiDrain of what his blow deals comes back as HP; 속공 (호창): a landed 드리블 fills 주력
    if (me.id === 'toji' && dmg > 0 && TUNE.tojiDrain && me.hp > 0 && !wet(me)) { const h = Math.min(me.maxHp - me.hp, r5(dmg * TUNE.tojiDrain)); if (h > 0) { me.hp += h; e.drain = h; } }
    if (me.id === 'hochang' && mv === 'dribble' && dmg > 0 && TUNE.hochangFast) { const g = Math.min(me.maxCe - me.ce, TUNE.hochangFast); if (g > 0) { me.ce += g; e.ceGain = g; } }
    if (mv === 'nocare') { me.nocareCd = TUNE.nocareCd; me.nocareFresh = true; }
    if (mv === 'pcbang' && !sub && !e.blocked && !e.evaded && op.hp > 0 && stopOn(op, TUNE.pcbangStun, 'pcbang')) e.stunned = true;
    // 쪽지 시험 · 공부 안 해도 1등: the target loses its head (its next action is a basic strike); 크로스오버 · 플래시 셀카: stopped a turn
    const landed = !sub && !e.blocked && !e.evaded && op.hp > 0;
    // (V77) 한길: every technique of his may leave the target with a basic strike only
    if (me.id === 'gojo' && M.cost > 0 && landed && !op.hr && rng() < TUNE.gojoBurn && burnOn(op, 1)) e.burn = 1;
    // (V77) 코윤: 독 · 재산몰수; 재규: 완벽 패스 feeds 규언's AURA, 어어? baffles, 콜파머 슛 may stop
    if ((mv === 'poison' || mv === 'seize') && landed) { op.poison = Math.min(TUNE.poisonMax, op.poison + (mv === 'poison' ? TUNE.poisonAdd : TUNE.seizePoison)); e.poison = op.poison; }
    if (mv === 'seize' && landed) { const g = Math.min(op.ce, TUNE.seizeCe); op.ce -= g; const got = Math.min(me.maxCe - me.ce, g); me.ce += got; e.seize = g; }
    if (mv === 'passJ' && dmg > 0) { const g = teams[me.team].find(f => f.id === 'jaegyu' && alive(f)); if (g) { auraUp(g, TUNE.passAura); e.aura = g.aura; e.auraTo = g.id; } } // (V5.7) a perfect pass to 규언 on his side
    if (mv === 'dribG' && landed && !op.hr && rng() < TUNE.dribGBurn && burnOn(op, 1)) e.burn = 1;
    if (mv === 'shootJ' && landed && rng() < TUNE.shootStun && stopOn(op, 1, 'shootJ')) e.stunned = true;
    // (V5.7) 자홈: 짜장 범벅 may leave a basic strike only; 람자홈자홈자홈 may stop, and 흥 +1 either way
    if (mv === 'sauce' && landed && !op.hr && rng() < TUNE.sauceBurn && burnOn(op, 1)) e.burn = 1;
    if (mv === 'ramja' && landed && rng() < TUNE.ramjaStun && stopOn(op, 1, 'ramja')) e.stunned = true;
    if (mv === 'ramja' && !me.awake) { me.groove = Math.min(TUNE.grooveMax, me.groove + 1); e.groove = me.groove; }
    // (V66) 야동: 하이힐 may stop, 뽀뽀 drains, 강림 waits; 제웅: 드릴 wounds, 승천 may stop, 미사일 waits
    if (mv === 'heel' && landed && rng() < TUNE.heelStun && stopOn(op, 1, 'heel')) e.stunned = true;
    if (mv === 'kiss' && dmg > 0 && me.hp > 0 && !wet(me)) { const h = Math.min(me.maxHp - me.hp, r5(dmg * TUNE.kissDrain)); if (h > 0) { me.hp += h; e.drain = h; } }
    if (mv === 'monster') { me.monsterCd = TUNE.monsterCd; me.monsterFresh = true; }
    if (mv === 'drill' && landed) { op.wound = TUNE.drillTurns; e.wound = op.wound; }
    if (mv === 'rise' && landed && rng() < TUNE.riseStun && stopOn(op, 1, 'rise')) e.stunned = true;
    if (mv === 'missile') { me.missileCd = TUNE.missileCd; me.missileFresh = true; }
    if ((mv === 'quiz' || mv === 'first') && landed && !op.hr && rng() < (mv === 'quiz' ? TUNE.quizBurn : TUNE.firstBurn) && burnOn(op, 1)) e.burn = 1;
    if ((mv === 'cross' || mv === 'flash' || mv === 'erupt') && landed && rng() < (mv === 'cross' ? TUNE.crossStun : mv === 'flash' ? TUNE.flashStun : TUNE.eruptStun) && stopOn(op, 1, mv)) e.stunned = true;
    // 방전: a body full of 전하 locks up when it all goes home
    if (mv === 'bolt' && landed && e.used >= TUNE.boltStunAt && rng() < TUNE.boltStunP && stopOn(op, 1, 'bolt')) e.stunned = true; // (V77) boltStunP of the time
    if (mv === 'selfPurple' && rng() < TUNE.selfHitChance) {
      e.selfDmg = r5(dmg * TUNE.selfHitRatio);
      me.hp = Math.max(0, me.hp - e.selfDmg);
    }
    // 주구 파괴: 5% of uses break the tool for the rest of the battle
    if (CURSED_TOOLS.has(mv) && rng() < TUNE.toolBreak) {
      me[mv + 'Lost'] = true; e.broke = true;
      if (mv === 'tool') { me.tools = 0; e.left = 0; }
      if (mv === 'rope') { me.ropes = 0; e.left = 0; }
    }
    if (!sub) ko(op, me, e.crit ? 'blackflash' : e.amp ? 'amp' : mv);
    if (me.hp <= 0 && !e.mirrorKo) ko(me, me, mv); // brought down by its own backlash (자폭 「자」)
    push(e);
    gutsCheck();
    if (COPYABLE.has(mv)) noteTech(me, mv);
  }

  // 주언 「움직이지 마」: no damage; 80% of the time the target is bound to strikes and 반전술식 for its next 2 turns. The voice tears 유타's throat
  function speech(me, op) {
    op = redirect(me, op);
    aimed[me.team][op.id] = aimedAt(me, op) + 1;
    me.ce -= costOf(me, MOVES.speech.cost);
    me.speechCd = TUNE.speechCd; me.speechFresh = true;
    if (brainOn(op, me, 'speech', {})) return;
    const M = MOVES.speech;
    const e = { t: 'act', a: me.id, d: op.id, mv: 'speech', v: rint(0, 99), dmg: 0 };
    const raw = atkMult(me, roll(M.min, M.max), e, op);
    gapRoll(me, e);
    let dmg = land(me, op, M, 'speech', raw, e);
    if (!e.blocked && !e.evaded && guard(op, dmg, e)) dmg = e.dmg; else hurt(op, dmg);
    e.dmg = dmg;
    if (!e.blocked && !e.evaded && op.hp > 0 && !e.sub && rng() < TUNE.speechBind && bindOn(op, TUNE.speechTurns)) e.bound = TUNE.speechTurns;
    e.selfDmg = Math.min(me.hp - 5, TUNE.speechSelf);
    me.hp -= e.selfDmg;
    ko(op, me, 'speech');
    push(e);
    gutsCheck();
  }

  // 와류: 나나미 brings the building down on every enemy
  function collapse(me) {
    const M = MOVES.collapse;
    me.ce -= costOf(me, M.cost);
    me.collapseCd = TUNE.collapseCd; me.collapseFresh = true;
    const e = { t: 'aoe', a: me.id, mv: 'collapse', v: rint(0, 99), hits: [] };
    if (me.burnout > 0) e.burnt = true;
    const foes = enemiesOf(me), sk = splitOf(foes.length);
    if (sk < 1) e.split = sk;
    for (const op of foes) {
      const h = { d: op.id };
      let dmg = r5(roll(M.min, M.max) * sk);
      dmg = atkMult(me, dmg, h, op);
      dmg = land(me, op, M, 'collapse', dmg, h);
      const gd = !h.blocked && !h.evaded && guard(op, dmg, h);
      if (!gd) {
        hurt(op, dmg);
        h.dmg = dmg;
        if (!h.blocked && !h.evaded) recoil(me, op, dmg, h, true);
        if (!h.blocked && !h.evaded && op.hp > 0 && rng() < TUNE.collapseStun * sk * (sk < 1 ? TUNE.aoeStunK : 1) && stopOn(op, 1, 'collapse')) h.stunned = true; // 광역 분산 thins the stop too
      }
      e.hits.push(h);
      ko(op, me, 'collapse');
      if (op.summons.length) splash(e, op, () => atkMult(me, r5(roll(M.min, M.max) * sk), {}, op), gd);
    }
    push(e);
    gutsCheck();
    noteTech(me, 'collapse');
  }

  // (V66) 드레스 회오리 (야동): every enemy at once; each may be stopped a turn
  function twirl(me) {
    const M = MOVES.twirl;
    me.ce -= costOf(me, M.cost);
    me.twirlCd = TUNE.twirlCd; me.twirlFresh = true;
    const e = { t: 'aoe', a: me.id, mv: 'twirl', v: rint(0, 99), hits: [] };
    if (me.burnout > 0) e.burnt = true;
    const foes = enemiesOf(me), sk = splitOf(foes.length);
    if (sk < 1) e.split = sk;
    for (const op of foes) {
      const h = { d: op.id };
      let dmg = r5(roll(M.min, M.max) * sk);
      dmg = atkMult(me, dmg, h, op);
      dmg = land(me, op, M, 'twirl', dmg, h);
      const gd = !h.blocked && !h.evaded && guard(op, dmg, h);
      if (!gd) {
        hurt(op, dmg); h.dmg = dmg;
        if (!h.blocked && !h.evaded) recoil(me, op, dmg, h, true);
        if (!h.blocked && !h.evaded && op.hp > 0 && rng() < TUNE.twirlStun * (sk < 1 ? sk : 1) && stopOn(op, 1, 'twirl')) h.stunned = true;
      }
      e.hits.push(h);
      ko(op, me, 'twirl');
      if (op.summons.length) splash(e, op, () => atkMult(me, r5(roll(M.min, M.max) * sk), {}, op), gd);
    }
    push(e);
    gutsCheck();
    noteTech(me, 'twirl');
  }
  // 전자파 (카시모, 환수호박) and 주령 떼 (동연): every enemy at once, like 와류 but nobody is stopped
  function sweep(me, mv) {
    const M = MOVES[mv];
    me.ce -= costOf(me, M.cost);
    if (mv === 'wave') { me.waveCd = TUNE.waveCd; me.waveFresh = true; }
    if (mv === 'horde') { me.spirits = Math.max(0, me.spirits - 2); me.hordeCd = TUNE.hordeCd; me.hordeFresh = true; me.out = Math.min(TUNE.outMax, me.out + 2); me.outT = TUNE.outTurns; me.outFresh = true; }
    const e = { t: 'aoe', a: me.id, mv, v: rint(0, 99), hits: [] };
    if (mv === 'horde') { e.left = me.spirits; e.out = me.out; }
    const foes = enemiesOf(me), sk = splitOf(foes.length);
    if (sk < 1) e.split = sk;
    for (const op of foes) {
      const h = { d: op.id };
      let dmg = r5(roll(M.min, M.max) * sk);
      dmg = atkMult(me, dmg, h, op);
      dmg = land(me, op, M, mv, dmg, h);
      const gd = !h.blocked && !h.evaded && guard(op, dmg, h);
      if (!gd) {
        hurt(op, dmg); h.dmg = dmg;
        if (!h.blocked && !h.evaded) recoil(me, op, dmg, h, true);
        if (mv === 'wave' && !h.blocked && !h.evaded && op.hp > 0 && op.charge < TUNE.chargeMax) { op.charge++; h.charge = op.charge; }
      }
      e.hits.push(h);
      ko(op, me, mv);
      if (op.summons.length) splash(e, op, () => atkMult(me, r5(roll(M.min, M.max) * sk), {}, op), gd);
    }
    push(e);
    gutsCheck();
    noteTech(me, mv);
  }

  // 「비녀」: every nail 노바라 left in every enemy goes off at once. The nails are already inside, so 무하한 can't
  // block them (its 35% cut, 육안 and defence still apply)
  function hairpin(me) {
    const M = MOVES.hairpin;
    me.ce -= costOf(me, M.cost);
    stats.hairpin++;
    const e = { t: 'aoe', a: me.id, mv: 'hairpin', v: rint(0, 99), hits: [] };
    for (const op of enemiesOf(me)) {
      if (op.nails) {
        const h = { d: op.id, n: op.nails };
        let dmg = 0;
        for (let i = 0; i < op.nails; i++) dmg += roll(M.min, M.max);
        op.nails = 0; dmg = capOf(me, dmg);
        dmg = atkMult(me, dmg, h, op);
        dmg = land(me, op, M, 'hairpin', dmg, h);
        if (!(!h.blocked && !h.evaded && guard(op, dmg, h))) { hurt(op, dmg); h.dmg = dmg; }
        e.hits.push(h);
        ko(op, me, 'hairpin');
      }
      // the nails in 대하율 go off too
      for (const x of op.summons.slice()) {
        if (!x.nails || !op.summons.includes(x)) continue;
        let d = 0;
        for (let i = 0; i < x.nails; i++) d += roll(M.min, M.max);
        const n = x.nails; x.nails = 0;
        const r = shikiHurt(op, x, atkMult(me, d, {}, op));
        (e.sh || (e.sh = [])).push({ o: op.id, k: x.k, dmg: r.dmg, hp: r.hp, n, broke: r.broke || undefined, soul: r.soul || undefined });
      }
    }
    push(e);
    gutsCheck();
  }

  function rct(me, target) {
    target = target || me;
    me.ce -= rctCostOf(me); me.rct++;
    const range = me.id === 'yuta' ? TUNE.yutaHeal : TUNE.rctHeal;
    const healed = Math.min(target.maxHp - target.hp, roll(range[0], range[1]));
    target.hp += healed;
    push({ t: 'rct', a: me.id, d: target.id, heal: healed, v: rint(0, 99) });
  }

  // domains hit every living enemy of the owner
  // 간이영역: anyone answers an enemy domain on the spot if they have the 주력 and are free to act (not stopped, burned out, bound or amplifying)
  function raiseSimple(L, W) {
    L.ce -= costOf(L, TUNE.simpleCost); L.simpleVs = W.id; stats.simple++;
    push({ t: 'simple', a: L.id, vs: W.id });
  }
  // (V87) the AI's own fighters only: a player's fighter is never spent for (its answer is asked when a domain opens)
  function simpleCounter(W, skip) {
    for (const L of enemiesOf(W)) if (L !== skip && !isPlayer(L) && canSimple(L) && wantSimple(L, W)) raiseSimple(L, W);
  }

  // a domain's hits on one target, kept under its owner's grade cap (the last hits give way)
  function capHits(W, list) {
    let tot = list.reduce((s, h) => s + h, 0);
    const cap = GRADE_N[W.id] ? DOM_CAP : 0;
    for (let i = list.length - 1; cap && tot > cap && i >= 0; i--) { const cut = Math.min(list[i], tot - cap); list[i] -= cut; tot -= cut; }
    return tot;
  }
  // (V66) a domain's first blow: on every enemy it can find (천여주박 can't be found), 간이영역 takes 75% off it. Pushed at once.
  const DOMAIN_HIT = { void: () => [1, TUNE.voidDmg], swords: () => [TUNE.swordHits, TUNE.swordDmg], garden: () => [TUNE.gardenHits, TUNE.gardenDmg],
    toilet: () => [1, TUNE.toiletDmg], hell: () => [TUNE.hellHits, TUNE.hellDmg], social: () => [TUNE.socialHits, TUNE.socialDmg] };
  function domainBlow(W) {
    const kind = CHAR[W.id].domain, [n, range] = DOMAIN_HIT[kind]();
    const targets = enemiesOf(W), ignored = []; // (V77) nothing slips a domain (천여주박 too)
    const sk = splitOf(targets.length), split = sk < 1 ? sk : undefined;
    // (V78) every attack increase counts on a domain's blow too (우유, 여장, AURA…), 한길's 최강 included
    const upK = (1 + atkBonus(W)) * (1 + strongest(W)) * (W.peeA > 0 ? Math.max(0.1, 1 - TUNE.peeAtk * W.peeA) : 1);
    const boost = h => Math.round(h * TUNE.domDmgK * upK * W.atkK * sk);
    const hits = [], took = new Set();
    for (const L of targets) {
      const list = [];
      const sim = L.simpleVs === W.id; // (V66) raised against this domain just now (it is not open yet)
      for (let i = 0; i < n; i++) { let h = boost(roll(range[0], range[1])); if (sim) h = Math.round(h * TUNE.simpleDmg); list.push(r5(h)); }
      const tot = capHits(W, list);
      const hh = { d: L.id, simple: sim || undefined };
      if (n > 1) hh.hits = list;
      // (V77) no stand-in: 대하율 (최홍림) takes its own share below
      hurt(L, tot); hh.dmg = tot;
      hits.push(hh);
      ko(L, W, kind);
    }
    const ev = { t: kind, a: W.id, hits, ignored: ignored.length ? ignored : undefined, split };
    for (const L of targets) if (L.hp > 0 && L.summons.length) splash(ev, L, () => { let t = 0; for (let i = 0; i < n; i++) t += boost(roll(range[0], range[1])); return t; }, took.has(L.id));
    push(ev);
    gutsCheck();
    return ev;
  }
  // (V66) and then its effect, for as long as it stays open: everything but 모루 지옥's stop is read while it is open (foeDomain, pee)
  function domainEffect(W, ev, turns) {
    if (W.hp <= 0) return;
    W.dom = turns; W.domFresh = W === cur;
    ev.turns = turns;
    domainFx(W, ev, turns);
  }
  // (V87) what a domain does to its enemies once it works (at once, or when it wins a clash)
  function domainFx(W, ev, turns) {
    if (CHAR[W.id].domain === 'void') {
      const st = Math.min(turns, TUNE.voidStun); ev.stun = st;
      for (const h of ev.hits) { const L = F[h.d]; if (!L || L.hp <= 0) { h.stun = 0; continue; } L.stun = Math.max(L.stun, st); L.stunBy = 'void'; pcOn(L); h.stun = L.stun; } // (V77) no immunity stops it
    }
    if (CHAR[W.id].domain === 'garden') for (const L of enemiesOf(W)) { L.ceX = TUNE.gardenCost; L.ceXBy = W.id; } // (V68) 밤샘 피시방: 주력 costs double
    if (CHAR[W.id].domain === 'social') for (const L of enemiesOf(W)) L.socialBy = W.id; // (V5.7) 사회주의: every increase of theirs is gone
  }
  // (V66) a domain closes (its time, a lost clash): its effect and every 간이영역 raised against it go with it
  function closeDomain(W, why) {
    W.dom = 0; W.domFresh = false;
    const freed = all.filter(f => f.simpleVs === W.id).map(f => f.id);
    for (const f of all) if (f.simpleVs === W.id) f.simpleVs = null;
    dropDomainFx(W);
    push({ t: 'domEnd', a: W.id, simple: freed.length ? freed : undefined, why });
  }
  function dropDomainFx(W) {
    const kind = CHAR[W.id].domain;
    if (kind === 'void') for (const f of teams[1 - W.team]) if (f.stunBy === 'void' && f.stun > 0) f.stun = 0;
    for (const f of all) if (f.peeBy === W.id) { f.pee = null; f.peeBy = null; f.peeA = 0; f.peeD = 0; }
    for (const f of all) if (f.ceXBy === W.id) { f.ceX = 1; f.ceXBy = null; }
    for (const f of all) if (f.socialBy === W.id) f.socialBy = null;
  }
  // (V66) 오줌받아라: before each blow of hers while her domain is open, 야동 pees on the target — one of three, chosen afresh, never two at once
  function pee(me, t) {
    if (!t || t.hp <= 0) return;
    // (V77) 젖음: a stack every blow of hers (peeMax), −12% attack and −12% defence each, and no healing, until the domain closes
    if (t.peeBy !== me.id) { t.peeA = 0; t.peeD = 0; }
    t.peeBy = me.id; t.pee = 'both';
    t.peeA = Math.min(TUNE.peeMax, t.peeA + 1); t.peeD = t.peeA;
    push({ t: 'pee', a: me.id, d: t.id, k: 'both', atk: t.peeA, def: t.peeD });
  }

  const domStr = f => CHAR[f.id].domStr;
  // an enemy domain user free to open its own on the spot (it pays the full price)
  const canAnswer = o => !O.noDomain && !!CHAR[o.id].domain && turn >= TUNE.domFrom && domWait(o) === 0 && o.dom === 0 && !o.trance && !o.burnout && !o.bind && !o.amp && o.stun === 0 && o.ce >= domCostOf(o);
  // (V89) 영역 대결 = 즉시 판정: a's odds against b — the domains' strength, and the 주력 each has left (paid already: lessA, lessB)
  const clashOdds = (a, b, lessA, lessB) => Math.max(TUNE.clashP[0], Math.min(TUNE.clashP[1],
    domStr(a) / (domStr(a) + domStr(b)) + TUNE.clashCe * ((a.ce - (lessA || 0)) - (b.ce - (lessB || 0)))));
  // (V87) the answer to an enemy domain: a player's fighter is asked (the page re-runs with the answer added), the AI decides for its own
  function replyOf(L, W, canD, canS) {
    if (isPlayer(L)) {
      if (pi < ctl.picks.length) { const r = ctl.picks[pi++].mv; return r === 'domain' && canD ? 'domain' : r === 'simple' && canS ? 'simple' : 'ignore'; }
      if (!ctl.auto) {
        const opts = [];
        if (CHAR[L.id].domain) opts.push({ mv: 'domain', cost: domCostOf(L), on: canD, p: Math.round(100 * clashOdds(L, W, domCostOf(L))), why: canD ? undefined : domWait(L) > 0 ? domWait(L) + '턴 후' : turn < TUNE.domFrom ? TUNE.domFrom + '턴부터' : L.ce < domCostOf(L) ? '주력 부족' : '지금은 못 써요' });
        opts.push({ mv: 'simple', cost: costOf(L, TUNE.simpleCost), on: canS, why: canS ? undefined : L.ce < costOf(L, TUNE.simpleCost) ? '주력 부족' : '지금은 못 써요' });
        opts.push({ mv: 'ignore', cost: 0, on: true });
        pending = { who: L.id, team: L.team, reply: W.id, opts, foes: [W.id], turn };
        throw PEND;
      }
    }
    const D = domNominal(W, L, splitOf(enemiesOf(W).length)), saved = canS && D >= L.hp && D * TUNE.simpleDmg < L.hp; // (V87) a lost clash takes the full first blow: 간이영역 when only it keeps me standing
    if (canD && !saved && clashOdds(L, W, domCostOf(L)) >= TUNE.clashMinP && rng() < TUNE.clashAnswer) return 'domain';
    if (canS && wantSimple(L, W)) return 'simple';
    return 'ignore';
  }
  function domain(me) {
    me.ce -= domCostOf(me); stats.domains++;
    me.domCd = domCdOf(me); // counted from the moment it closes (the countdown waits while it is open)
    // every enemy that can do something answers: open its own (one at most: the strongest domain asks first), raise 간이영역, or let it be
    let op = null; const shields = [];
    for (const L of enemiesOf(me).slice().sort((a, b) => domStr(b) - domStr(a))) {
      const canD = !op && canAnswer(L), canS = canSimple(L);
      if (!canD && !canS) continue;
      const r = replyOf(L, me, canD, canS);
      if (r === 'domain') op = L; else if (r === 'simple') shields.push(L);
    }
    let W = me;
    if (op) {
      // (V89) 영역 대결 = 즉시 판정: both pay, the odds decide at once; the winner's domain opens as if alone, the loser's breaks unopened
      op.ce -= domCostOf(op); op.domCd = domCdOf(op); stats.clash++;
      const pa = clashOdds(me, op); W = rng() < pa ? me : op;
      const Lz = W === me ? op : me;
      push({ t: 'clash', a: me.id, b: op.id, p: Math.round(pa * 100), w: W.id }); // (V5.2) the winner too, for the page's wheel
      push({ t: 'clashWin', w: W.id, l: Lz.id, p: Math.round(100 * (W === me ? pa : 1 - pa)) });
      if (W === op) simpleCounter(op, me);
    } else push({ t: 'domain', a: me.id });
    if (W === me) for (const L of shields) raiseSimple(L, me);
    const ev = domainBlow(W);
    domainEffect(W, ev, enemiesOf(W).some(o => o.simpleVs === W.id) ? TUNE.simpleTurns : TUNE.domTurns);
  }

  const anyDomain = () => all.some(f => alive(f) && f.dom > 0);
  // (V5.3) opening my own: the enemy most likely to answer (the strongest domain first, as domain() asks) and my odds if it does
  const domRisk = me => {
    if (!canDomain(me)) return null;
    const L = enemiesOf(me).filter(canAnswer).sort((a, b) => domStr(b) - domStr(a))[0];
    return L ? { p: Math.round(100 * clashOdds(me, L, domCostOf(me), domCostOf(L))), vs: L.id } : null;
  };
  const canDomain = me => !O.noDomain && !!CHAR[me.id].domain && turn >= TUNE.domFrom && me.ce >= domCostOf(me) && domWait(me) === 0 && !anyDomain() && enemiesOf(me).length > 0;
  const can = (me, mv) => !MOVES[mv].off && me.ce >= costOf(me, MOVES[mv].cost); // off: the balance report switches a move off to see what it was worth
  const minHeal = me => (me.id === 'yuta' ? TUNE.yutaHeal[0] : TUNE.rctHeal[0]);
  const canHeal = (me, t) => me.rct < me.rctMax && me.ce >= rctCostOf(me) && t.maxHp - t.hp >= minHeal(me) && !wet(t);
  // 유타's milk reaches his allies: it goes to whoever is worst off
  const healTarget = me => (me.id === 'yuta' ? [me].concat(alliesOf(me)).filter(a => canHeal(me, a)).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0] : canHeal(me, me) ? me : null);
  const canHealAny = me => !!healTarget(me);
  // 자연회복: anyone can sit a turn out and heal next turn; those with 반전술식 only once it's used up
  const canRest = me => !O.noRest && !me.noRest && !me.resting && me.restCd === 0 && !wet(me) && me.rct >= me.rctMax && me.hp < me.maxHp * 0.9 && !me.summons.some(x => x.k === 'mahoraga');
  const canPurple = me => me.purpleCd === 0 && can(me, 'purple');

  // 영역전연: how much of a basic strike reaches op (1 = all) with defences at strength k (1 plain, 0.1 amplified):
  // 무하한's block and cut and 육안's read (which can't read an amplified strike), or defence.
  const strikeThrough = (me, op, k) => {
    const tw = me.id === 'jogo' ? TUNE.jogoDefK : 1;
    let through = 1;
    if (infinityUp(op)) through *= (1 - (MOVES[basicOf(me)].block || 0) * k) * (1 - Math.min(0.9, ((1 - TUNE.infinityGuard) + (op.sixEyes ? TUNE.sixEyesCut : 0)) * k * tw));
    through *= 1 - Math.min(0.9, (defOf(op) + op.fewDef + (op.pcroom > 0 ? TUNE.pcroomCut : 0)) * tw) * k;
    return through * (op.hr ? 1 - evadeOf(op) : 1); // 도둑 체질 slips as often amplified or not
  };
  const ampGain = (me, op) => strikeThrough(me, op, 1 - TUNE.ampCut) / Math.max(0.05, strikeThrough(me, op, 1));
  const AMP_MIN = 1.15; // a strike gains 15%+ from ignoring defence

  // what a fighter can reach for right now (the player's buttons and the AI read the same rules)
  const canGaslight = me => !me.gaslightUsed && !me.summons.length && me.hp <= TUNE.gaslightAt && can(me, 'gaslight');
  const canPcbang = me => me.pcbangCd === 0 && can(me, 'pcbang');
  const canDrum = me => me.gorilla > 0 && me.drumCd === 0 && can(me, 'drum');
  const canGorilla = me => me.gorilla === 0 && me.gorillaCd === 0 && can(me, 'gorilla');
  const canBelly = me => me.bellyCd === 0 && can(me, 'belly');
  const canThunder = me => me.amber > 0 && me.thunderCd === 0 && can(me, 'thunder');
  const canWave = me => me.amber > 0 && me.waveCd === 0 && can(me, 'wave');
  const canCurse = me => me.spirits > 0 && can(me, 'curse');
  const canHorde = me => me.spirits >= 2 && me.hordeCd === 0 && can(me, 'horde');
  const canUzu = me => me.spirits + me.out >= TUNE.uzuMin && me.uzumakiCd === 0 && can(me, 'uzumaki');
  const canMeteor = me => me.meteorCd === 0 && can(me, 'meteor');
  const canExam = me => me.examCd === 0 && can(me, 'exam');
  const canDunk = me => me.dunkCd === 0 && can(me, 'dunk');
  const canMirror = me => me.mirror === 0 && me.mirrorCd === 0 && can(me, 'mirror');
  const canShot = me => me.shotCd === 0 && can(me, 'shot');
  const canProdigy = me => me.prodigyCd === 0 && can(me, 'prodigy');

  /* ---------- AI: every option is weighed in HP points, the way a player would weigh it — what it does to this target right now,
     through whatever that target has up, what its side effects are worth, and what its 주력 could have bought instead ---------- */
  const PIERCE = new Set(['rope', 'resonance', 'world']);
  const KIT_HITS = {
    gojo: ['strike', 'blue', 'red', 'purple', 'selfPurple'], sukuna: ['claw'], yuta: ['slash', 'rika', 'beam'], nanami: ['blunt', 'heel', 'kiss', 'monster'],
    nobara: ['butt', 'poke', 'drill', 'rise', 'missile'], toji: ['fist', 'soul', 'cloud', 'spear'], megumi: ['mstrike', 'nocare', 'pcbang'], panda: ['paw', 'belly', 'drum'], kashimo: ['rod', 'bolt', 'thunder', 'wave'],
    geto: ['gfist', 'curse', 'uzumaki'], jogo: ['jfist', 'insects', 'erupt', 'meteor'], hyungjin: ['pen', 'quiz', 'book', 'exam'], hochang: ['dribble', 'cross', 'three', 'dunk'], hongchan: ['stick', 'flash', 'shot'], chaeho: ['tap', 'copycat', 'first', 'prodigy'],
    koyun: ['jab', 'poison', 'seize', 'lefthook'], jaegyu: ['liftG', 'passG', 'dribG', 'shootG'], jaegyuJ: ['liftJ', 'passJ', 'dribJ', 'shootJ'], jahom: ['hairWhip', 'sauce', 'ramja', 'zerotwo']
  };
  const kitOf = f => KIT_HITS[f.id];
  const CD_OF = { purple: 'purple', selfPurple: 'purple', fuga: 'fuga', world: 'world', beam: 'beam', collapse: 'collapse', resonance: 'resonance', cloud: 'cloud', soul: 'soul', spear: 'spear', pcbang: 'pcbang', drum: 'drum', belly: 'belly', thunder: 'thunder', wave: 'wave', uzumaki: 'uzumaki', meteor: 'meteor', exam: 'exam', dunk: 'dunk', shot: 'shot', prodigy: 'prodigy', nocare: 'nocare', twirl: 'twirl', monster: 'monster', missile: 'missile', kiss: 'kiss', lefthook: 'hook', shootJ: 'shoot', zerotwo: 'zerotwo' };
  const ready = (f, mv) => can(f, mv) && !(CD_OF[mv] && f[CD_OF[mv] + 'Cd'] > 0) && (mv !== 'beam' || f.rika > 0) && (mv !== 'drum' || f.gorilla > 0) && ((mv !== 'thunder' && mv !== 'wave') || f.amber > 0) && (mv !== 'world' || f.worldLeft > 0) && (mv !== 'uzumaki' || f.spirits + f.out >= TUNE.uzuMin) && (mv !== 'curse' || f.spirits > 0) && (mv !== 'monster' || f.dress >= TUNE.monsterAt) && !f[mv + 'Lost'];
  const avgMv = mv => (MOVES[mv].min + MOVES[mv].max) / 2;
  const nextOf = team => { const T = teams[team], R = rot[team]; for (let i = 0; i < R.length; i++) { const f = T[R[(ptr[team] + i) % R.length]]; if (alive(f)) return f; } return null; };
  // what atkMult would multiply by, without rolling anything
  function attackK(me, t) {
    if (me.socialBy) return me.fewAtk * me.atkK * Math.min(1, duoAtk(me)) * (me.peeA > 0 ? Math.max(0.1, 1 - TUNE.peeAtk * me.peeA) : 1); // (V5.7) 「사회주의」: decreases only
    let k = me.fewAtk * me.atkK;
    if (me.evo > 0) k *= 1 + TUNE.evoAtk * me.evo;
    if (me.rika > 0) k *= TUNE.rikaDmg;
    if (me.overtime) k *= TUNE.overtimeDmg;
    if (me.study > 0) k *= 1 + TUNE.studyAtk * me.study;
    if (me.gorilla > 0) k *= TUNE.gorillaDmg;
    if (me.groove > 0 && TUNE.grooveAtk) k *= 1 + TUNE.grooveAtk * me.groove; // (V5.7) 자홈
    if (me.id === 'jogo') k *= 1 + TUNE.jogoPower;
    if (me.dress > 0) k *= 1 + TUNE.dressAtk * me.dress;
    if (domOn(me)) k *= TUNE.domBuffDmg * (me.id === 'yuta' ? 1 + TUNE.swordSelfAtk : 1);
    if (me.peeA > 0) k *= Math.max(0.1, 1 - TUNE.peeAtk * me.peeA);
    k *= duoAtk(me) * (1 + strongest(me));
    if (me.id === 'koyun' && LEFT_FOES.has(t.id)) k *= 1 + TUNE.leftAtk; // (V5.7) 좌익
    return k;
  }
  // the blow's expected damage on this target, through everything the target has up
  function expHit(me, t, mv, ampOn) {
    if (me.id === 'sukuna' && mv === 'claw') return MOVES.claw.min; // 하율: always exactly this
    const M = MOVES[mv], sure = sureOn(me, t);
    let d = avgMv(mv) * (t.peeD > 0 ? 1 + TUNE.peeDef * t.peeD : 1) * (t.wound > 0 ? 1 + TUNE.drillCut : 1);
    if (mv === 'resonance') d = capOf(me, d + TUNE.resNail * t.nails);
    else if (mv === 'bolt') d = capOf(me, d + TUNE.boltPer * t.charge);
    else if (mv === 'uzumaki') d = capOf(me, d + TUNE.uzuPer * (me.spirits + me.out));
    else if (mv === 'hairpin') d = capOf(me, d * t.nails);
    else if (mv === 'lefthook') d = capOf(me, d * (1 + TUNE.hookPer * t.poison));
    else if (mv === 'zerotwo') d = capOf(me, d * (1 + TUNE.grooveK * me.groove)); // (V5.7) 자홈's 흥
    if (M.bf) d *= 1 + (me.id === 'nanami' ? (me.zone > 0 ? TUNE.nanamiBfZone : TUNE.nanamiBf) : TUNE.bfBase) * (TUNE.bfMult - 1);
    if (mv === 'ratio') d *= 1 + TUNE.ratioCrit * (TUNE.ratioMult - 1);
    if (mv === 'three') d *= 1 + (domOn(me) ? 1 : TUNE.threeCrit) * (TUNE.threeMult - 1);
    if (me.id === 'chaeho') d *= 1 + talentOf(me) * (TUNE.talentMult - 1);
    if (mv === 'copycat' && me.sawTech) d *= TUNE.copycatMult;
    if (mv === 'purple' && t.stun === 0 && !sure) d *= 1 - TUNE.purpleGraze * 0.5;
    d *= attackK(me, t);
    if (PIERCE.has(mv)) return d;
    const k = ampOn ? 1 - TUNE.ampCut : 1, weapon = TOJI_WEAPONS.has(mv), thru = (mv === 'drum' && t.id !== 'koyun') || mv === 'monster', tw = me.id === 'jogo' ? TUNE.jogoDefK : 1, eq = !!t.socialBy;
    let chance = 1;
    if (t.hr && !sure && !(TUNE.examSure && mv === 'exam')) chance *= 1 - evadeOf(t);
    if (infinityUp(t) && !weapon && me.breach !== t.id) {
      if (M.block && !sure) chance *= 1 - M.block * k;
      let cut = thru || eq ? 0 : (1 - TUNE.infinityGuard) * k * tw;
      if (t.sixEyes && !t.burnout && !thru && !eq) cut += TUNE.sixEyesCut * k * tw;
      d *= 1 - Math.min(0.9, cut);
    }
    if (!weapon && !thru) d *= 1 - Math.min(0.9, ((mv === 'poke' || mv === 'dribJ' ? 0 : defOf(t) + (t.id === 'koyun' && LEFT_FOES.has(me.id) ? TUNE.leftDef : 0)) * (mv === 'bite' && t.id === 'hyungjin' ? TUNE.biteStudy : 1) + (eq ? Math.min(0, t.fewDef) : t.fewDef) + (t.pcroom > 0 && !eq ? TUNE.pcroomCut : 0)) * tw) * k;
    if (!sure) {
      if (t.id === 'geto' && t.spirits > 0) d *= 1 - TUNE.getoShield * Math.min(0.9, TUNE.getoCut * (me.id === 'jogo' ? TUNE.getoJogo : 1));
      if (t.id === 'hochang') d *= 1 - swatOf(t) * (mv === 'bite' ? TUNE.biteSwat : mv === 'flash' || mv === 'shot' ? TUNE.photoSwat : 1) * TUNE.swatCut;
      if (t.id === 'chaeho' && !(TUNE.toolPierce && weapon)) d *= 1 - TUNE.talentDefP * (t.awake ? 2 : 1) * TUNE.talentDefCut;
    }
    return d * chance;
  }
  // the hardest thing f could do to t on its next action
  function threat(f, t) {
    if (f.stun > 0 || f.hp <= 0) return 0;
    if (f.trance) return mahoOf(f) ? expHit(f, t, 'mahoraga') : 0;
    if (f.burnout > 0 || f.bind > 0) return expHit(f, t, basicOf(f));
    let best = 0;
    for (const mv of kitOf(f)) if (ready(f, mv)) best = Math.max(best, expHit(f, t, mv));
    return best;
  }
  // what a point of 주력 is worth to this fighter right now: dear when the bar is low, or when its domain is coming up and needs the 주력
  const cePrice = me => {
    if (!me.maxCe) return 0;
    const keep = CHAR[me.id].domain && domWait(me) <= 2 && me.dom === 0 && turn >= TUNE.domFrom - 4 ? domCostOf(me) : 0; // (V65: domains open from game turn 20)
    const room = Math.max(1, me.maxCe - keep), frac = Math.max(0, Math.min(1, (me.ce - keep) / room));
    return AI[me.id].ce * (2.2 - 2 * frac);
  };
  // a domain's expected damage on one target, before any answer
  function domNominal(W, L, sk) {
    const [hits, r] = DOMAIN_HIT[CHAR[W.id].domain]();
    let d = hits * (r[0] + r[1]) / 2 * sk * W.fewAtk * TUNE.domDmgK;
    if (W.dress > 0) d *= 1 + TUNE.dressAtk * W.dress;
    if (W.rika > 0) d *= TUNE.rikaDmg;
    return capOf(W, d);
  }
  const canSimple = L => !(L.trance || L.stun > 0 || L.burnout > 0 || L.bind > 0 || L.amp || L.ce < costOf(L, TUNE.simpleCost));
  // 간이영역 goes up when what it saves is worth its 주력, or when it is the difference between standing and falling
  function wantSimple(L, W) {
    const D = domNominal(W, L, splitOf(enemiesOf(W).length));
    if (D >= L.hp && D * TUNE.simpleDmg < L.hp) return true;
    return (D * (1 - TUNE.simpleDmg) + 60) * AI[L.id].simple >= cePrice(L) * costOf(L, TUNE.simpleCost); // (V66: and the domain closes a turn sooner)
  }
  const toChoice = (me, o, t) => {
    const c = { mv: o.mv, op: t };
    if (o.mv === 'copy') { c.op = F[me.copyable.by]; c.src = me.copyable.mv; }
    if (o.mv === 'rct') { const w = healTarget(me); if (w && w !== me) c.ally = w; }
    return c;
  };
  function ampTurn(me, op) {
    const keep = me.burnout === 0 && me.bind === 0 && ampGain(me, op) >= AMP_MIN && !(canHeal(me, me) && me.hp / me.maxHp < 0.35) && rng() < AI[me.id].ampKeep;
    return { mv: keep ? 'amp' : 'ampOff', op };
  }
  function chooseAI(me) {
    const foes = enemiesOf(me), aims = targetsOf(me), opts = legal(me).filter(o => o.on);
    // 쉬움: now and then a careless button
    if (O.aiErr && O.aiErr.team === me.team && rng() < O.aiErr.p) return toChoice(me, opts[Math.floor(rng() * opts.length)], aims[Math.floor(rng() * aims.length)]);
    if (me.amp) return ampTurn(me, pickTarget(me));
    const A = AI[me.id], cp = cePrice(me), noise = O.aiSharp === me.team ? 0 : A.noise, room = me.maxCe - me.ce;
    const thr = {}; let maxThr = 1, sumThr = 0;
    for (const f of foes) { thr[f.id] = threat(f, me); maxThr = Math.max(maxThr, thr[f.id]); sumThr += thr[f.id]; }
    const nf = TUNE.teamTurns ? nextOf(1 - me.team) : null, danger = TUNE.teamTurns ? (nf && thr[nf.id] !== undefined ? thr[nf.id] : 0) : maxThr;
    const wait = teams[me.team].filter(alive).length, reach = TUNE.teamTurns ? danger * wait : sumThr; // what can land before my next action (V77: every foe moves once before it)
    const focus = t => (foes.length === 1 ? 1 : 0.7 + 0.45 * thr[t.id] / maxThr + 0.35 * (1 - t.hp / t.maxHp));
    // 팀전: an enemy that has taken fewer of this side's single blows comes first
    const least = Math.min(...aims.map(t => aimedAt(me, t))), spreadK = t => (aims.length > 1 && aimedAt(me, t) > least ? 0.55 : 1);
    const hpBar = t => { const m = mahoOf(t); return m ? m.hp : t.hp; };
    const finish = (d, t) => (d >= hpBar(t) && !mahoOf(t) && !t.guts && !t.spare ? A.kill * (foes.length === 1 ? 1 : 0.6) : 0);
    // side effects, in HP points
    const stopV = t => (t.stun > 0 || t.trance || ccFree(t) || (TUNE.teamTurns && foes.length > 1 && nf !== t) ? 0 : thr[t.id] * A.stop);
    const burnV = t => (t.burnout > 0 || t.hr || t.trance || ccFree(t) ? 0 : A.burn * (Math.max(0, thr[t.id] - expHit(t, me, basicOf(t))) + (t.id === 'gojo' && infinityUp(t) ? 60 : 0)));
    const scaldV = (t, turns) => Math.max(0, turns - t.scald) * TUNE.scaldDmg * (A.scald || 1);
    const nailV = (t, n) => Math.min(n, TUNE.nailMax - t.nails) * avgMv('hairpin') * 0.7 * (A.nail || 1);
    const chargeV = t => (t.charge < TUNE.chargeMax ? TUNE.boltPer * 0.8 * (A.charge || 1) : 0);
    const studyV = () => (me.study < TUNE.studyMax ? 2 * (A.study || 0) : 0);
    const biteOn = t => expHit(me, t, 'bite') * (A.bite || 1);
    const hitV = (mv, t) => {
      const d = expHit(me, t, mv);
      let v = Math.min(d, hpBar(t)) + finish(d, t);
      if (mirrorFor(t) && !PIERCE.has(mv) && !sureOn(me, t) && !(!TUNE.toolMirror && TOJI_WEAPONS.has(mv))) {
        v -= d * (TUNE.mirrorCut * 0.5 + (MOVES[mv].cost > 0 ? TUNE.mirrorBack : TUNE.mirrorBackBasic));
        if (mv === basicOf(me)) v += A.mirrorBreak || 0; // a plain strike is the cheap way to take the mirror down before the real blow
      }
      return v * focus(t) * spreadK(t);
    };
    const extra = (mv, t) => {
      switch (mv) {
        case 'blue': case 'red': case 'purple': return burnV(t) * TUNE.gojoBurn;
        case 'poison': return Math.max(0, Math.min(TUNE.poisonMax, t.poison + TUNE.poisonAdd) - t.poison) * TUNE.poisonDmg * 2.5 * (A.poison || 1);
        case 'seize': return Math.min(t.ce, TUNE.seizeCe) * 1.2 + cp * Math.min(room, TUNE.seizeCe, t.ce) + TUNE.poisonDmg * 1.5;
        case 'passJ': { const g = teams[me.team].find(f => f.id === 'jaegyu' && alive(f)); return g && !g.auraInf ? TUNE.passAura * 0.6 : 0; }
        case 'dribG': return burnV(t) * TUNE.dribGBurn;
        case 'shootJ': return stopV(t) * TUNE.shootStun;
        case 'heel': return stopV(t) * TUNE.heelStun;
        case 'kiss': return Math.min(me.maxHp - me.hp, expHit(me, t, mv) * TUNE.kissDrain) * 0.8;
        case 'drill': return t.wound > 0 ? 0 : TUNE.drillCut * avgMv('poke') * TUNE.drillTurns * 0.5;
        case 'rise': return stopV(t) * TUNE.riseStun;
        case 'selfPurple': return -expHit(me, t, mv) * TUNE.selfHitChance * TUNE.selfHitRatio + burnV(t) * TUNE.gojoBurn;
        case 'dismantle': case 'cleave': return TUNE.worldProc * (avgMv('world') - avgMv(mv));
        case 'slash': return me.rika > 0 ? cp * Math.min(room, TUNE.rikaStrikeCe) : 0;
        case 'hammer': return nailV(t, 1);
        case 'nail': return nailV(t, TUNE.nailHit);
        case 'resonance': return stopV(t) * TUNE.resStun;
        case 'spear': return burnV(t) + (infinityUp(t) ? A.breach : 0) + (t.amp ? 50 : 0);
        case 'nocare': return burnV(t);
        case 'pcbang': return stopV(t);
        case 'belly': return t.id === 'koyun' ? 0 : stopV(t) * TUNE.bellyStun; // (V5.7) 좌익
        case 'rod': case 'thunder': return chargeV(t);
        case 'bolt': return t.charge >= TUNE.boltStunAt ? stopV(t) : 0;
        case 'insects': return scaldV(t, Math.min(TUNE.scaldMax, Math.max(t.scald, 1) + TUNE.insectAdd));
        case 'erupt': return scaldV(t, TUNE.scaldTurns) + stopV(t) * TUNE.eruptStun;
        case 'meteor': return scaldV(t, TUNE.scaldTurns);
        case 'quiz': return burnV(t) * TUNE.quizBurn + studyV();
        case 'book': case 'exam': return studyV();
        case 'dribble': return cp * Math.min(room, TUNE.hochangFast);
        case 'cross': return stopV(t) * TUNE.crossStun;
        case 'flash': return stopV(t) * TUNE.flashStun;
        case 'first': return burnV(t) * TUNE.firstBurn;
        case 'sauce': return burnV(t) * TUNE.sauceBurn; // (V5.7) 자홈
        case 'ramja': return stopV(t) * TUNE.ramjaStun + (me.groove < TUNE.grooveMax ? avgMv('zerotwo') * TUNE.grooveK * 0.6 : 0);
        case 'curse': return (me.out < TUNE.outMax ? biteOn(t) * TUNE.outTurns : biteOn(t) * me.out * Math.max(0, TUNE.outTurns - me.outT) * 0.5) - (A.stock || 0);
        case 'uzumaki': return -biteOn(t) * me.out * me.outT - (A.stock || 0) * me.spirits;
        default: return 0;
      }
    };
    // the whole field at once
    const areaV = (mv, each) => {
      const sk = mv === 'hairpin' ? 1 : splitOf(foes.length);
      let v = 0;
      for (const t of foes) { const d = expHit(me, t, mv) * sk; v += Math.min(d, hpBar(t)) * focus(t) + finish(d, t) + each(t, sk); }
      return v;
    };
    const healV = (target, amount) => {
      const h = Math.min(target.maxHp - target.hp, amount), frac = target.hp / target.maxHp;
      return h * (target.hp <= reach ? 1.5 : frac < 0.35 ? 1.3 : frac < 0.6 ? 1 : 0.55);
    };
    const domV = () => {
      const ts = foes, sk = splitOf(ts.length), T = TUNE.domTurns, kind = CHAR[me.id].domain;
      let v = (TUNE.domBuffDmg - 1) * T * maxThr * 0.8;
      if (kind === 'swords') v += TUNE.swordSelfAtk * T * maxThr * 0.8 + TUNE.swordSelfDef * sumThr * T * 0.8; // (V77) 소인국 guards and strengthens him
      for (const t of ts) {
        const D = domNominal(me, t, sk) * (canSimple(t) ? TUNE.simpleDmg : 1);
        v += Math.min(D, hpBar(t)) * focus(t) + finish(D, t);
        const th = thr[t.id] || 0;
        if (kind === 'void') v += th * T * 0.8 * A.stop;
        else if (kind === 'garden') v += t.maxCe ? th * T * 0.4 : 0; // (V68) its 주력 runs out twice as fast
        else if (kind === 'toilet') v += (TUNE.peeAtk * th + TUNE.peeDef * maxThr) * T * 1.5 + (t.rctMax > t.rct ? 60 : 20); // (V77) 젖음 stacks up, and no healing
        else if (kind === 'hell') v += TUNE.hellBack * th * T;
        else if (kind === 'social') v += (Math.max(0, atkBonus(t)) * th + Math.max(0, defOf(t)) * maxThr) * T * 0.8 + TUNE.socialSelfDef * th * T * 0.5; // (V5.7) 사회주의
      }
      if (me.id === 'megumi' && mahoOf(me)) v += avgMv('mahoraga');
      // it may be answered (V89: on the spot) — a lost clash lets the other's first blow land: hardly worth it if that would fell me
      const ans = foes.filter(canAnswer);
      if (ans.length) v *= ans.some(o => domNominal(o, me, splitOf(enemiesOf(o).length)) >= me.hp) ? 0.3 : 0.9;
      return v * A.dom;
    };
    let best = null, bv = -1e9;
    const consider = (v, c) => { v += (rng() - 0.5) * noise; if (v > bv) { bv = v; best = c; } };
    for (const o of opts) {
      const mv = o.mv, price = cp * (o.cost || 0);
      if (mv === 'domain') consider(domV() - price, { mv });
      else if (mv === 'rct') {
        const amount = (me.id === 'yuta' ? TUNE.yutaHeal[0] + TUNE.yutaHeal[1] : TUNE.rctHeal[0] + TUNE.rctHeal[1]) / 2;
        const who = healTarget(me);
        consider(healV(who, amount) * A.heal * (who === me ? 1 : A.ally || 1) - price, who === me ? { mv } : { mv, ally: who });
      } else if (mv === 'rest') {
        consider(healV(me, (TUNE.restHeal[0] + TUNE.restHeal[1]) / 2) * A.rest * (me.hp <= reach ? 0.4 : 1), { mv });
      } else if (mv === 'amp') {
        for (const t of aims) if (ampGain(me, t) >= AMP_MIN) consider(expHit(me, t, basicOf(me), true) * focus(t) * spreadK(t) - A.ampPen, { mv, op: t });
      } else if (mv === 'amber') {
        const foeHp = foes.reduce((s, f) => s + f.hp + f.summons.reduce((u, x) => u + (x.hp || 0), 0), 0);
        consider(me.hp <= A.amberHp + reach * 0.5 * (wait - 1) || foeHp <= A.amberFin ? 900 : -999, { mv, op: foes.reduce((a, b) => (b.hp < a.hp ? b : a)) });
      } else if (mv === 'gorilla') {
        for (const t of aims) consider(hitV('paw', t) + A.gorilla + (me.ce - o.cost >= costOf(me, MOVES.drum.cost) ? 30 : -40) - price, { mv, op: t });
      } else if (mv === 'gaslight') consider(A.gaslight + (me.maxHp - me.hp) * 0.2 - price, { mv, op: foes[0] });
      else if (mv === 'mirror') { for (const t of aims) consider(A.mirror * danger * (TUNE.mirrorCut + TUNE.mirrorBack) + hitV('stick', t) * TUNE.mirrorPoke - price, { mv, op: t }); }
      else if (mv === 'speech') {
        for (const t of aims) if (t.bind === 0 && !ccFree(t)) consider(hitV(mv, t) + A.bind * TUNE.speechBind * Math.max(0, thr[t.id] - expHit(t, me, basicOf(t))) * TUNE.speechTurns * 0.8 - TUNE.speechSelf * 2 - price, { mv, op: t });
      } else if (mv === 'copy') {
        const t = redirect(me, F[me.copyable.by]), d = Math.min(TUNE.copyMax, expHit(me, t, me.copyable.mv) * TUNE.copyMult);
        consider(Math.min(d, hpBar(t)) + finish(d, t) - price, { mv, op: t, src: me.copyable.mv });
      } else if (mv === 'collapse') consider(areaV(mv, (t, sk) => stopV(t) * TUNE.collapseStun * sk * (sk < 1 ? TUNE.aoeStunK : 1)) - price, { mv });
      else if (mv === 'twirl') consider(areaV(mv, (t, sk) => stopV(t) * TUNE.twirlStun * (sk < 1 ? sk : 1)) - price, { mv });
      else if (mv === 'hairpin') consider(areaV(mv, () => 0) - price, { mv });
      else if (mv === 'wave') consider(areaV(mv, t => chargeV(t) * 0.5) - price, { mv });
      else if (mv === 'horde') {
        const out = Math.min(2, TUNE.outMax - me.out);
        consider(areaV(mv, () => 0) + biteOn(foes[0]) * Math.max(out, 0.5) * TUNE.outTurns - 2 * (A.stock || 0) - price, { mv });
      } else if (mv === 'ampOff') consider(0, { mv, op: foes[0] });
      else for (const t of aims) consider(hitV(mv, t) + extra(mv, t) - price, { mv, op: t });
    }
    return best || { mv: basicOf(me), op: aims[0] };
  }

  // ---- 직접 조작: what a player may pick this turn (same rules the AI obeys), and how a pick becomes an action ----
  // each entry: { mv, k?, cost, on, why? } — off entries are listed so the player sees what is missing
  function legal(me) {
    const L = [];
    const add = (mv, on, why, extra) => L.push(Object.assign({ mv, cost: mv === 'rct' ? rctCostOf(me) : MOVES[mv] ? costOf(me, MOVES[mv].cost) : 0, on: !!on, why: on ? undefined : why }, extra));
    const pay = mv => (can(me, mv) ? '' : '주력 부족');
    const basic = basicOf(me);
    if (me.id === 'sukuna') { add(basic, true); return L; } // (V66) 하율: nothing but his blow
    if (me.amp) { add('amp', true); add('ampOff', true); return L; }
    if (me.burnout > 0) { add(basic, true); return L; }
    add(basic, true);
    if (me.bind > 0) { if (me.rctMax > 0) add('rct', canHealAny(me), me.rct >= me.rctMax ? '횟수 소진' : me.ce < rctCostOf(me) ? '주력 부족' : '체력 가득'); return L; }
    const cd = (n, left) => (left > 0 ? left + '턴 후' : pay(n));
    switch (me.id) {
      case 'gojo':
        add('blue', can(me, 'blue'), pay('blue')); add('red', can(me, 'red'), pay('red'));
        add('purple', canPurple(me), cd('purple', me.purpleCd)); add('selfPurple', me.purpleCd === 0 && can(me, 'selfPurple'), cd('selfPurple', me.purpleCd));
        break;

      case 'yuta': {
        const cp = me.copyable && F[me.copyable.by].hp > 0 && can(me, 'copy') ? me.copyable : null; // (V77) always, with or without 우유
        add('speech', me.speechCd === 0 && can(me, 'speech') && me.hp > 150, me.speechCd > 0 ? cd('speech', me.speechCd) : me.hp <= 150 ? '체력 부족' : pay('speech'));
        add('rika', can(me, 'rika'), pay('rika'));
        add('beam', me.rika > 0 && me.beamCd === 0 && can(me, 'beam'), me.rika === 0 ? '우유 원샷 필요' : cd('beam', me.beamCd));
        add('copy', !!cp, !me.copyable || F[me.copyable.by].hp <= 0 ? '따라 할 기술 없음' : pay('copy'));
        break;
      }
      case 'nanami':
        add('heel', can(me, 'heel'), pay('heel')); add('kiss', me.kissCd === 0 && can(me, 'kiss'), cd('kiss', me.kissCd));
        add('twirl', me.twirlCd === 0 && can(me, 'twirl'), cd('twirl', me.twirlCd));
        add('monster', me.dress >= TUNE.monsterAt && me.monsterCd === 0 && can(me, 'monster'), me.dress < TUNE.monsterAt ? '여장 ' + TUNE.monsterAt + '단계부터' : cd('monster', me.monsterCd));
        break;
      case 'nobara':
        add('poke', can(me, 'poke'), pay('poke')); add('drill', can(me, 'drill'), pay('drill'));
        add('rise', can(me, 'rise'), pay('rise')); add('missile', me.missileCd === 0 && can(me, 'missile'), cd('missile', me.missileCd));
        break;
      case 'toji':
        add('spear', me.spearCd === 0 && !me.spearLost && !MOVES.spear.off, me.spearLost ? '들통남' : cd('spear', me.spearCd)); add('soul', me.soulCd === 0 && !me.soulLost && !MOVES.soul.off, me.soulLost ? '들통남' : cd('soul', me.soulCd));
        add('cloud', me.cloudCd === 0 && !me.cloudLost && !MOVES.cloud.off, me.cloudLost ? '들통남' : cd('cloud', me.cloudCd));
        break;
      case 'panda':
        add('belly', canBelly(me), cd('belly', me.bellyCd));
        add('gorilla', canGorilla(me), me.gorilla > 0 ? '폭식 모드 ' + me.gorilla + '턴' : cd('gorilla', me.gorillaCd));
        add('drum', canDrum(me), me.gorilla === 0 ? '폭식 모드 필요' : cd('drum', me.drumCd));
        break;
      case 'kashimo':
        add('bolt', can(me, 'bolt'), pay('bolt'));
        add('wave', canWave(me), me.amber > 0 ? cd('wave', me.waveCd) : '사춘기 대폭발 중에만'); add('thunder', canThunder(me), me.amber > 0 ? cd('thunder', me.thunderCd) : '사춘기 대폭발 중에만');
        break;
      case 'jogo':
        add('insects', can(me, 'insects'), pay('insects')); add('erupt', can(me, 'erupt'), pay('erupt'));
        add('meteor', canMeteor(me), cd('meteor', me.meteorCd));
        break;
      case 'geto':
        add('curse', canCurse(me), me.spirits <= 0 ? '뱃속 비었음' : pay('curse'));
        add('horde', canHorde(me), me.spirits < 2 ? '덩어리 부족' : cd('horde', me.hordeCd));
        add('uzumaki', canUzu(me), me.spirits + me.out < TUNE.uzuMin ? '덩어리 ' + TUNE.uzuMin + '개 필요' : cd('uzumaki', me.uzumakiCd));
        break;
      case 'megumi':
        add('nocare', me.nocareCd === 0 && can(me, 'nocare'), cd('nocare', me.nocareCd));
        add('pcbang', canPcbang(me), cd('pcbang', me.pcbangCd));
        add('gaslight', canGaslight(me), me.summons.length ? '최홍림이 싸우는 중' : me.gaslightUsed ? '이미 씀' : me.hp > TUNE.gaslightAt ? '체력 ' + TUNE.gaslightAt + ' 이하' : pay('gaslight'));
        break;
      case 'hyungjin':
        add('quiz', can(me, 'quiz'), pay('quiz')); add('book', can(me, 'book'), pay('book'));
        add('exam', canExam(me), cd('exam', me.examCd));
        break;
      case 'hochang':
        add('cross', can(me, 'cross'), pay('cross')); add('three', can(me, 'three'), pay('three'));
        add('dunk', canDunk(me), cd('dunk', me.dunkCd));
        break;
      case 'hongchan':
        add('flash', can(me, 'flash'), pay('flash'));
        add('mirror', canMirror(me), me.mirror > 0 ? '거울 세워 둠' : cd('mirror', me.mirrorCd));
        add('shot', canShot(me), cd('shot', me.shotCd));
        break;
      case 'koyun':
        add('poison', can(me, 'poison'), pay('poison')); add('seize', can(me, 'seize'), pay('seize'));
        add('lefthook', me.hookCd === 0 && can(me, 'lefthook'), cd('lefthook', me.hookCd));
        break;
      case 'jaegyu': // 규언
        add('passG', can(me, 'passG'), pay('passG')); add('dribG', can(me, 'dribG'), pay('dribG')); add('shootG', can(me, 'shootG'), pay('shootG'));
        break;
      case 'jaegyuJ': // 재원
        add('passJ', can(me, 'passJ'), pay('passJ')); add('dribJ', can(me, 'dribJ'), pay('dribJ')); add('shootJ', me.shootCd === 0 && can(me, 'shootJ'), cd('shootJ', me.shootCd));
        break;
      case 'jahom': // (V5.7)
        add('sauce', can(me, 'sauce'), pay('sauce')); add('ramja', can(me, 'ramja'), pay('ramja'));
        add('zerotwo', me.zerotwoCd === 0 && can(me, 'zerotwo'), cd('zerotwo', me.zerotwoCd));
        break;
      case 'chaeho':
        add('copycat', can(me, 'copycat'), pay('copycat')); add('first', can(me, 'first'), pay('first'));
        add('prodigy', canProdigy(me), cd('prodigy', me.prodigyCd));
        break;
    }
    if (CHAR[me.id].domain) add('domain', canDomain(me), me.dom > 0 ? '영역 전개 중' : turn < TUNE.domFrom ? TUNE.domFrom + '턴부터' : domWait(me) > 0 ? domWait(me) + '턴 후' : anyDomain() ? '다른 영역 전개 중' : me.ce < domCostOf(me) ? '주력 부족' : '펼칠 상대 없음', Object.assign({ cost: domCostOf(me) }, domRisk(me)));
    if (me.rctMax > 0) add('rct', canHealAny(me), me.rct >= me.rctMax ? '횟수 소진' : me.ce < rctCostOf(me) ? '주력 부족' : wet(me) ? '젖어서 회복 불가' : '체력 가득');
    add('rest', canRest(me), me.restCd > 0 ? me.restCd + '턴 후' : wet(me) ? '젖어서 회복 불가' : '지금은 쉴 수 없음', { cost: 0 });
    if (TUNE.ampOn && me.id !== 'toji') add('amp', true, '', { cost: 0 });
    return L;
  }
  // a pick {mv, k, op} becomes the action; anything illegal falls back to what the AI would have done
  function resolvePick(me, pk) {
    const o = legal(me).find(x => x.mv === pk.mv && (x.k || null) === (pk.k || null) && x.on);
    if (!o) return chooseAI(me);
    const foes = targetsOf(me);
    const op = foes.find(f => f.id === pk.op) || foes.reduce((a, b) => (b.hp / b.maxHp < a.hp / a.maxHp ? b : a), foes[0]);
    const c = { mv: pk.mv, op };
    if (pk.mv === 'copy') { c.op = F[me.copyable.by]; c.src = me.copyable.mv; }
    if (pk.mv === 'amp' && !me.amp) c.op = op;
    if (pk.mv === 'rct') { const w = healTarget(me); if (w && w !== me) c.ally = w; }
    return c;
  }

  // 흑승: kept for a sure finish or for a target whose defence blunts everything else
  function wantRope(me, op) {
    const top = Math.round(MOVES.rope.max * (me.overtime ? TUNE.overtimeDmg : 1));
    const A = AI.nanami;
    if (op.hp <= top) return rng() < A.ropeFin;
    if (infinityUp(op)) return rng() < A.ropeInf;
    if (defOf(op) >= 0.15) return rng() < A.ropeDef;
    return rng() < A.rope;
  }
  // right after its own attack: 스쿠나's 주구 or 나나미's 흑승 (not on a burned-out or bound turn)
  function followUp(me, op) {
    if (me.hp <= 0) return;
    if (me.id === 'yuta' && me.rika === 0 && op && op.hp > 0) hit(me, op, 'angying');
    if (me.burnout > 0 || me.bind > 0) return;
    if (me.id === 'sukuna' && me.tools > 0 && op && op.hp > 0 && rng() < AI.sukuna.tool) hit(me, op, 'tool');
    if (me.id === 'nanami' && me.ropes > 0) {
      const t = op && op.hp > 0 ? op : enemiesOf(me).length ? pickTarget(me) : null;
      if (t && wantRope(me, t)) hit(me, t, 'rope');
    }
  }

  function passives() {
    for (const f of all) {
      if (f.id === 'gojo' && f.sixEyes && !f.awake && f.hp > 0 && f.hp <= TUNE.eyesLostAt) { f.sixEyes = false; push({ t: 'eyesOff', a: f.id }); }
    }
    // (V77) 사춘기 대폭발 (예성): a passive now — at amberAt of his HP it goes off by itself
    for (const f of all) if (f.id === 'kashimo' && f.hp > 0 && !f.amberUsed && f.hp <= f.maxHp * TUNE.amberAt && enemiesOf(f).length) {
      f.amberUsed = true; f.amber = TUNE.amberTurns; f.amberFresh = f === cur; f.amp = false; stats.amber++;
      f.stun = 0; f.bind = 0; f.burnout = 0;
      const heal = wet(f) ? 0 : Math.min(TUNE.amberHeal, f.maxHp - f.hp); f.hp += heal;
      push({ t: 'amber', a: f.id, turns: TUNE.amberTurns, ce: 0, heal, passive: true });
    }
    // 대하율 is gone (fell, or its time ran out): 익배 steps back in
    for (const f of all) if (f.trance && f.hp > 0 && !f.summons.some(x => x.k === 'mahoraga')) { f.trance = false; push({ t: 'wake', a: f.id }); }
    for (const f of all) if (f.hp <= 0 && !f.dead) {
      if (f.dom > 0) dropDomainFx(f); // (V66) a fallen owner's domain takes its effect with it
      f.dead = true; f.stun = 0; f.dom = 0; f.trance = false;
      const freed = all.filter(o => o.simpleVs === f.id).map(o => o.id); // a fallen owner's domain takes the 간이영역 with it
      for (const o of all) if (o.simpleVs === f.id) o.simpleVs = null;
      if (f.id === 'nobara') for (const o of all) { o.nails = 0; for (const x of o.summons) x.nails = 0; } // nobody left to set her nails off
      if (f.id === 'kashimo') for (const o of all) o.charge = 0; // nobody left to call the 전하 home
      if (f.summons.length) f.summons = []; // a fallen 익배's 대하율 leaves with him
      push({ t: 'ko', a: f.id, simple: freed.length ? freed : undefined });
    }
  }

  // one action: whatever the fighter chose this turn
  function act(me, c) {
    if (c.mv === 'rct') rct(me, c.ally);
    else if (c.mv === 'domain') domain(me);
    else if (c.mv === 'speech') { speech(me, c.op); followUp(me, c.op); }
    else if (c.mv === 'collapse') { collapse(me); followUp(me, null); }
    else if (c.mv === 'twirl') twirl(me);
    else if (c.mv === 'hairpin') hairpin(me);
    else if (c.mv === 'copy') copyTech(me, c.op, c.src);
    else if (c.mv === 'gaslight') gaslight(me);
    else if (c.mv === 'mirror') {
      // 거울 셀카: he props the mirror up and takes his selfie; it waits for the next blow
      me.ce -= costOf(me, MOVES.mirror.cost); me.mirror = TUNE.mirrorTurns; me.mirrorNew = true; me.mirrorCd = TUNE.mirrorCd; me.mirrorFresh = true;
      push({ t: 'mirror', a: me.id, turns: TUNE.mirrorTurns, v: rint(0, 99) });
      if (c.op && c.op.hp > 0) { hit(me, c.op, 'stick', { k: TUNE.mirrorPoke }); followUp(me, c.op); } // the selfie stick still swings
    }
    else if (c.mv === 'rest') { me.resting = true; me.restCd = TUNE.restCd; me.restFresh = true; push({ t: 'rest', a: me.id, v: rint(0, 99) }); }
    else if (c.mv === 'amp') { const on = !me.amp; me.amp = true; me.ampUsed++; stats.amp++; hit(me, c.op, basicOf(me), { amp: true, on }); followUp(me, c.op); }
    else if (c.mv === 'gorilla') {
      // 고릴라 핵: the switch is half the move — the gorilla's first punch lands on the same turn
      me.ce -= costOf(me, MOVES.gorilla.cost);
      me.gorilla = TUNE.gorillaTurns; me.gorillaFresh = true;
      push({ t: 'core', a: me.id, turns: TUNE.gorillaTurns });
      hit(me, c.op, 'paw'); followUp(me, c.op);
    }
    else if (c.mv === 'ampOff') { me.amp = false; hit(me, c.op, basicOf(me), { off: true }); followUp(me, c.op); }
    else if (c.mv === 'amber') {
      // 환수호박: the body turns into lightning — 주력 surges back and the first blow lands on the same turn
      me.amberUsed = true; me.amber = TUNE.amberTurns; me.amberFresh = true; me.amp = false; stats.amber++;
      me.stun = 0; me.bind = 0; me.burnout = 0;
      const g = 0; // V49: no more 주력 무제한 — techniques cost amberRate of their price while it lasts (costOf)
      const heal = Math.min(TUNE.amberHeal, me.maxHp - me.hp); me.hp += heal; // the body is remade out of lightning
      push({ t: 'amber', a: me.id, turns: TUNE.amberTurns, ce: g, heal });
      if (c.op && c.op.hp > 0) hit(me, c.op, canThunder(me) ? 'thunder' : 'rod');
    }
    else if (c.mv === 'wave' || c.mv === 'horde') sweep(me, c.mv);
    else { hit(me, c.op, c.mv); followUp(me, c.op); }
  }

  const ctl = O.ctl || null; let pi = 0, pending = null;
  const PEND = {}; // (V87) thrown when a player's fighter has to answer an enemy domain
  const isPlayer = L => !!(ctl && ctl.teams.includes(L.team));
  const turnCap = O.turnCap || 45 * all.length;
  /* ---------- one turn: what happens before the move (even a stopped one), the move, what follows it, the countdowns ---------- */
  function turnStart(me) {
    for (const f of all) if (f.id === 'yuta') f.gap = TUNE.gapAt.filter(t => turn >= t).length;
    fillCe();
    // (V66) 여장: 야동 goes a stage further every dressEvery game turns (a full 여장괴물 at dressMax)
    for (const f of all) if (f.id === 'nanami' && alive(f)) { const lv = Math.min(TUNE.dressMax, Math.floor(turn * 2 / all.length / TUNE.dressEvery)); /* (V71) team fights: at her own pace (2:2 every 10 turns, 3:3 every 15) */ if (lv > f.dress) { f.dress = lv; push({ t: 'dress', a: f.id, lvl: lv }); } }
    // a full 여장괴물 knits back every turn of hers (even a stopped one)
    if (me.id === 'nanami' && me.dress >= TUNE.dressMax && TUNE.dressHeal && me.hp < me.maxHp && alive(me) && !wet(me)) { const heal = Math.min(TUNE.dressHeal, me.maxHp - me.hp); me.hp += heal; push({ t: 'regen', a: me.id, heal, why: 'monster' }); }
    if (me.id === 'sukuna' && me.evo >= TUNE.evoRegenAt && me.hp < me.maxHp && alive(me)) { // 진화 5단계: regeneration, even on a paralysed turn
      const heal = Math.min(TUNE.evoRegen, me.maxHp - me.hp);
      me.hp += heal;
      push({ t: 'regen', a: me.id, heal });
    }
    // 리카 완전현현: no HP condition — 유타 calls her the moment she is ready (not while he is stopped); free, he still acts
    if (me.id === 'yuta' && me.rika === 0 && me.rikaCd === 0 && me.stun === 0 && turn > TUNE.rikaFrom) {
      me.rika = TUNE.rikaTurns; me.copyLeft = TUNE.copyPer; me.giants++; // fresh 따라 하기 with every 우유 원샷
      me.ce = Math.min(me.maxCe, me.ce + TUNE.rikaCe);
      push({ t: 'rika', a: me.id });
    }
    // 체력 바닥 (대도): from game turn tiredAt each of his turns costs him tiredDmg HP (even a stopped one)
    if (me.hr && alive(me) && TUNE.tiredDmg > 0 && turn >= TUNE.tiredAt) {
      if (!me.tired) { me.tired = true; push({ t: 'tired', a: me.id }); }
      const d = Math.min(me.hp, TUNE.tiredDmg);
      me.hp -= d;
      push({ t: 'bleed', a: me.id, dmg: d });
      if (me.hp <= 0) { finisher = 'bleed'; finBy = null; }
    }
    // 화상: 정죠고's fire burns at the start of each of the target's turns (even a stopped one)
    if (me.scald > 0 && alive(me)) {
      me.scald--;
      const d = TUNE.scaldDmg;
      hurt(me, d);
      push({ t: 'scald', a: me.id, dmg: d, left: me.scald });
      gutsCheck();
      if (me.hp <= 0) { finisher = 'scald'; finBy = 'jogo'; }
    }
    // (V77) 독 (코윤): poisonDmg a stack at the start of each of its turns (even a stopped one), and a stack fades
    if (me.poison > 0 && alive(me)) {
      const d = TUNE.poisonDmg * me.poison; me.poison--; stats.poison += d;
      hurt(me, d);
      push({ t: 'poison', a: me.id, dmg: d, left: me.poison });
      gutsCheck();
      if (me.hp <= 0) { finisher = 'poison'; finBy = 'koyun'; }
    }
    // (V77) AURA on 규언's turns, 신남 on 재원's (V5.7: two fighters)
    if ((me.id === 'jaegyu' || me.id === 'jaegyuJ') && alive(me)) {
      if (me.id === 'jaegyu' && !me.auraInf) { const up = rng() < TUNE.auraUpP, n = 5 * rint(0, TUNE.auraStep / 5); auraUp(me, up ? n : -n); stats.aura++; push({ t: 'aura', a: me.id, n: up ? n : -n, aura: me.aura }); gutsCheck(); }
      if (me.id === 'jaegyuJ' && me.hype === 0 && rng() < TUNE.hypeP) { me.hype = TUNE.hypeTurns; push({ t: 'hype', a: me.id, turns: me.hype }); }
    }
    // 자연회복: the turn after resting, the body knits (even if stopped)
    if (me.resting && alive(me)) {
      me.resting = false;
      const heal = wet(me) ? 0 : Math.min(me.maxHp - me.hp, r5(roll(TUNE.restHeal[0], TUNE.restHeal[1])));
      me.hp += heal;
      push({ t: 'restHeal', a: me.id, heal, wet: wet(me) || undefined });
    }
    // In a pair, paralysis runs on the side's clock: a stopped teammate's count also drops while the side takes its turn.
    if (TUNE.teamTurns) for (const m of teams[me.team]) if (m !== me && alive(m) && m.stun > 0) m.stun--;
  }
  // returns whether me got to act; a player's move still to come leaves pending set
  function takeTurn(me) {
    let acted = false;
    if (!alive(me)) {
      // bled out before he could move
    } else if (me.trance) {
      // 가스라이팅: 익배 has stepped back — no action, no 주력 spent or gained; 대하율 alone fights
      me.stun = 0; acted = true;
      push({ t: 'trance', a: me.id, v: rint(0, 99) });
      shikiTurn(me);
    } else if (me.stun > 0) {
      me.stun--;
      push({ t: 'stun', a: me.id, left: me.stun, by: me.stunBy, v: rint(0, 99) });
    } else {
      let ch; acted = true;
      if (ctl && ctl.teams.includes(me.team)) {
        if (pi < ctl.picks.length) ch = resolvePick(me, ctl.picks[pi++]);
        else if (ctl.auto) ch = chooseAI(me); // 「결과로」: the AI plays out the rest
        else { pending = { who: me.id, team: me.team, opts: legal(me), foes: targetsOf(me).map(f => f.id), turn }; return acted; } // the player's move: stop here, the page re-runs with the pick added
      } else ch = chooseAI(me);
      // 예성이 리즈시절: some turns his attacks come out twice as hard (the whole turn, a second 대폭발 action too)
      if (me.id === 'kashimo' && ch.mv !== 'rest' && ch.mv !== 'rct' && ch.mv !== 'amber' && rng() < TUNE.lizP) { me.liz = true; push({ t: 'liz', a: me.id, d: ch.op ? ch.op.id : undefined }); }
      // (V66) 오줌받아라: before a blow of hers while her domain is open
      if (me.id === 'nanami' && domOn(me) && ch.mv !== 'rest' && ch.mv !== 'rct' && ch.mv !== 'domain' && enemiesOf(me).length) pee(me, ch.op && ch.op.hp > 0 ? ch.op : pickTarget(me));
      act(me, ch);
      // 환수호박: a body of lightning moves twice in a turn (not on the turn it lights up, nor after a rest)
      if (me.amber > 0 && alive(me) && ch.mv !== 'amber' && ch.mv !== 'rest' && TUNE.amberActs > 1) {
        passives();
        if (enemiesOf(me).length) {
          push({ t: 'again', a: me.id, left: me.amber }); // shown before the second pick is asked for
          let ch2;
          me.noRest = true;
          if (ctl && ctl.teams.includes(me.team)) {
            if (pi < ctl.picks.length) ch2 = resolvePick(me, ctl.picks[pi++]);
            else if (ctl.auto) ch2 = chooseAI(me);
            else { me.noRest = false; pending = { who: me.id, team: me.team, opts: legal(me), foes: targetsOf(me).map(f => f.id), turn, again: true }; return acted; }
          } else ch2 = chooseAI(me);
          act(me, ch2); me.noRest = false;
        }
      }
      // 천여주박 연타: 25% of the time the same blow lands again on the same target
      if (me.hr && alive(me) && ch.op && MOVES[ch.mv] && ch.op.hp > 0 && rng() < TUNE.hrCombo) {
        passives();
        if (alive(ch.op)) { push({ t: 'combo', a: me.id, mv: ch.mv }); hit(me, ch.op, ch.mv); }
      }
      // 럭키 (노바라): after an attack, 50% for one more; it can go off again in the same turn, 10%p less likely each time
      if (me.id === 'nobara') {
        for (let p = TUNE.luckyBase; p > 0.001; p -= TUNE.luckyStep) {
          passives(); // a target that just fell is out before the next swing
          if (!alive(me) || !enemiesOf(me).length || rng() >= p) break;
          stats.lucky++;
          me.ce = Math.min(me.maxCe, me.ce + TUNE.luckyCe);
          push({ t: 'lucky', a: me.id, p: Math.round(p * 100), ce: TUNE.luckyCe });
          me.noRest = true; act(me, chooseAI(me)); me.noRest = false; // a lucky swing is a swing, never a rest
        }
      }
      // 주령조술: every released curse bites after 동연's action
      if (me.id === 'geto') for (let i = 0; i < me.out; i++) { passives(); if (!alive(me) || !enemiesOf(me).length) break; hit(me, pickTarget(me), 'bite', { minion: true }); }
      // 가스라이팅: 대하율 strikes after 익배 (on the turn he calls it, too)
      if (me.id === 'megumi' && alive(me)) shikiTurn(me);
      if (!me.trance) me.ce = Math.min(me.maxCe, me.ce + (turn >= TUNE.lateAt ? TUNE.lateRegen : GRADE_N[me.id] === 0 ? TUNE.regen : TUNE.regenLow) + (me.overtime ? TUNE.overtimeRegen : 0) + (me.evo >= TUNE.evoRegenAt ? TUNE.evoCeRegen : 0) + (me.id === 'hyungjin' ? TUNE.studyRegen : 0)); // stepped back: no 주력 comes back
    }
    return acted;
  }
  function afterAction(me) {
    // 환수호박 runs out: the body that became lightning comes apart (not in the lab's 극단적인 능력)
    if (me.amber > 0 && alive(me)) {
      if (me.amberFresh) me.amberFresh = false;
      else if (!me.awake && --me.amber === 0 && enemiesOf(me).length) { me.hp = 0; ko(me, me, 'amber'); push({ t: 'amberEnd', a: me.id }); } // a fight already won ends first
    }
    // 주령조술: another curse is caught and swallowed every few of his turns; the released ones go back when their time is up
    if (me.id === 'geto' && alive(me)) {
      const cap = me.awake ? TUNE.getoMax + 4 : TUNE.getoMax;
      if (me.out > 0) { if (me.outFresh) me.outFresh = false; else if (--me.outT <= 0) { me.spirits = Math.min(cap, me.spirits + me.out); me.out = 0; push({ t: 'outEnd', a: me.id, stock: me.spirits }); } } // their time up, he swallows them back
      me.gt++;
      if (me.gt % TUNE.getoEvery === 0 && me.spirits < cap) { // 소화: what he swallows feeds him a little
        me.spirits++; const heal = wet(me) ? 0 : Math.min(TUNE.getoFeed, me.maxHp - me.hp); me.hp += heal;
        push({ t: 'spirit', a: me.id, stock: me.spirits, heal });
      }
    }
  }
  function turnEnd(me, acted, burned, bindTurn) {
    if (me.wound > 0) me.wound--; // (V66) 광대 드릴's wound closes
    if (burned) me.burnout--;
    if (bindTurn) me.bind--;
    me.liz = false;
    if (me.pcroom > 0) { if (me.pcroomFresh) me.pcroomFresh = false; else me.pcroom--; }
    if (me.zone > 0) me.zone--;
    if (me.domCd > 0 && me.dom === 0) me.domCd--; // (V65) a domain's cooldown starts when it closes
    for (const [cd, fr] of CD_KEYS) if (me[cd] > 0) { if (me[fr]) me[fr] = false; else me[cd]--; }
    // 고릴라 핵: the switch turn plus 4 more of his own, then back to 판다 핵 and a cooldown
    if (me.id === 'panda' && alive(me)) {
      if (me.gorilla > 0) {
        if (me.gorillaFresh) me.gorillaFresh = false;
        else if (!me.awake && --me.gorilla === 0) { me.gorillaCd = TUNE.gorillaCd; push({ t: 'coreBack', a: me.id, cd: me.gorillaCd }); }
      } else if (me.gorillaCd > 0) me.gorillaCd--;
    }
    if (me.id === 'yuta') me.copyable = null; // 카피 only takes what was "just" used
    if (me.id === 'chaeho') me.sawTech = false;
    if (me.rika > 0 && alive(me)) { if (!me.awake) me.rika--; if (me.rika === 0) { me.rikaCd = TUNE.rikaCd; push({ t: 'rikaEnd', a: me.id, cd: me.rikaCd }); } }
    else if (me.rikaCd > 0) me.rikaCd--;
    // 거울 셀카: it stands for mirrorTurns of his turns if nothing comes at it
    if (me.mirror > 0 && alive(me) && !me.awake) { if (me.mirrorNew) me.mirrorNew = false; else if (--me.mirror === 0) push({ t: 'mirrorEnd', a: me.id }); }
    if (me.dom > 0) { if (me.domFresh) me.domFresh = false; else if (--me.dom === 0) closeDomain(me, 'time'); }
    // (V77) 브레인 악셀 counts every enemy action; 신남 wears off
    if (acted && alive(me)) for (const k of enemiesOf(me)) if (k.id === 'koyun') k.brain = Math.min(TUNE.brainEvery, k.brain + (k.awake ? TUNE.brainEvery : 1));
    if (me.id === 'jaegyuJ' && me.hype > 0) me.hype--;
  }
  while (turn < turnCap) {
    turn++;
    const me = cur;
    turnStart(me);
    const burned = me.burnout > 0 && me.stun === 0; // burnout is served on a turn the fighter actually acts
    const bindTurn = me.bind > 0 && me.stun === 0;  // so is 주언's bind
    let acted = false;
    try { acted = takeTurn(me); } catch (x) { if (x !== PEND) throw x; } // (V87) an answer to an enemy domain is the player's
    if (pending) break; // the player's move: stop here, the page re-runs with the pick
    afterAction(me);
    passives();
    const up0 = teams[0].some(alive), up1 = teams[1].some(alive);
    if (!up0 || !up1) { winner = up0 ? 0 : up1 ? 1 : me.team; if (!up0 && !up1) { finisher = 'decision'; finBy = null; } break; } // (V66) everyone down at once (two domains' first blows): 판정, for whoever threw it
    turnEnd(me, acted, burned, bindTurn);
    cur = nextActor();
  }
  if (pending) return { ev, pending, winner: null, turns: turn, stats, lineup };
  if (winner === null) {
    const frac = t => teams[t].reduce((s, f) => s + f.hp, 0) / teams[t].reduce((s, f) => s + f.maxHp, 0);
    winner = frac(0) >= frac(1) ? 0 : 1; finisher = 'decision'; finBy = null;
  }
  push({ t: 'end', w: winner, turns: turn, fin: finisher, by: finBy, bf: stats.bf });
  return { ev, winner, turns: turn, fin: finisher, by: finBy, stats, lineup };
}

if (typeof module !== 'undefined') module.exports = { simulate, duoAtk, atkBonus, MOVES, TUNE, MAXHP, CHAR, CHAR_IDS, UNRELEASED, SHIKI, AI, DIFF, GRADE_N, GRADE_67, SLOTS, SLOTS_ALT, handSlot, SLOT_CAP, GRADE_CAP, DOM_CAP, BASIC };
