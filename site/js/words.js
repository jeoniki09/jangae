/* ---------- fighters, names and Korean particles ---------- */
const IDS = CHAR_IDS.slice(); // sorted strongest first once the balance data has loaded (core.js)
// (V77) 관리자 모드: the unreleased fighters stay locked until the code is entered; it is never saved, so it lasts until the page closes
let ADMIN = false;
const LOCKED = id => !ADMIN && UNRELEASED.includes(id);
const PLAY = () => IDS.filter(id => !LOCKED(id));             // who can be picked right now
// presentation per fighter: colors (main / highlight / deep), a hanja epithet and a win quote
const FX = {
  gojo:   { name: '한길', col: '#4d7bff', hi: '#aac1ff', ink: '#2343c4', jp: '마크왕', quoteKr: '“블록 하나면 충분해.”', face: '50% 50%' },
  sukuna: { name: '하율', col: '#8fa31e', hi: '#d4e27a', ink: '#4d5a0a', jp: '악취', quoteKr: '“씻는 건 약한 놈들이나 하는 거야.”', face: '50% 30%' },
  yuta:   { name: '홍림', col: '#a66cff', hi: '#d8c4ff', ink: '#5b2bb8', jp: '163', quoteKr: '“키는 실력이랑 상관없어.”', face: '50% 8%' },
  nanami: { name: '야동', col: '#f5c518', hi: '#ffe27a', ink: '#8a6a00', jp: '화장', quoteKr: '“오늘 화장 잘 먹었네.”', face: '50% 6%' },
  nobara: { name: '제웅', col: '#ff7a2f', hi: '#ffb98a', ink: '#a8410a', jp: '광대뼈', quoteKr: '“내 광대는 아무도 못 막아.”', face: '50% 22%' },
  toji:   { name: '대도', col: '#35c46a', hi: '#a4efbf', ink: '#17703a', jp: '대도둑', quoteKr: '“네 거, 이제 내 거.”', face: '50% 7%' },
  megumi: { name: '익배', col: '#19b8c4', hi: '#9be8ee', ink: '#0b6b73', jp: '세뇌', quoteKr: '“네가 진 건 네 탓이야. 알지?”', face: '50% 6%' },
  panda:  { name: '조바오', col: '#ff5fa2', hi: '#ffb3d1', ink: '#b0245f', jp: '비만', quoteKr: '“배부르니까 졸리다.”', face: '50% 67%' },
  kashimo: { name: '예성', col: '#e8484f', hi: '#ffaaa8', ink: '#8f1a1f', jp: '사춘기', quoteKr: '“짜지 마. 내가 짤 거야.”', face: '50% 45%' },
  geto:   { name: '동연', col: '#c27a32', hi: '#ecb886', ink: '#6e3c10', jp: '상위호환', quoteKr: '“조바오보다 내가 위지.”', face: '50% 24%' },
  jogo:   { name: '주환', col: '#ff6a1f', hi: '#ffc06a', ink: '#7a2a08', jp: '근육', quoteKr: '“프로틴 마실 시간이다.”', face: '50% 6%' },
  hyungjin: { name: '형진', col: '#4f9dde', hi: '#b4d8f5', ink: '#1d4f7a', jp: '공부', quoteKr: '“오늘 공부한 게 시험에 나왔네.”', face: '50% 6%' },
  hochang: { name: '호창', col: '#7ac943', hi: '#c4eb9f', ink: '#3a6a14', jp: '농구', quoteKr: '“림이 너무 낮은데?”', face: '50% 6%' },
  hongchan: { name: '홍찬', col: '#e05ad8', hi: '#f5b3f0', ink: '#7a1a74', jp: '셀카', quoteKr: '“잠깐, 이 각도 좋다. 한 장만.”', face: '50% 7%' },
  chaeho: { name: '채호', col: '#1fbf9f', hi: '#a0ecdc', ink: '#0b6a56', jp: '재능', quoteKr: '“이거 어려워? 난 처음 해 봤는데.”', face: '50% 11%' },
  koyun: { name: '코윤', col: '#c2185b', hi: '#f48fb1', ink: '#6a0f33', jp: '좌파', quoteKr: '“네 기술, 이미 읽었어.”', face: '50% 100%' },
  jaegyu: { name: '규언', col: '#2457d6', hi: '#a8c0ff', ink: '#0e2a73', jp: 'AURA', quoteKr: '“AURA 느껴져?”', face: '50% 42%' },
  jaegyuJ: { name: '재원', col: '#2457d6', hi: '#a8c0ff', ink: '#0e2a73', jp: '축구', quoteKr: '“그냥 차니까 들어가던데.”', face: '50% 40%' }, // (V5.7) 재규 split in two
  jahom: { name: '자홈', col: '#b8742a', hi: '#ecc890', ink: '#5a3410', jp: '짜파게티', quoteKr: '“람자홈자홈자홈~”', face: '50% 70%' } // (V5.7)
};
// (V77–V5.6) 재규's two halves; (V5.7) two fighters, jaegyu (규언) and jaegyuJ (재원)
const DUO_NAME = { g: '규언', j: '재원' };
// 가스라이팅: who fights in 익배's place (engine id mahoraga)
const SH_NAME = { mahoraga: { kr: '최홍림', full: '홍씨 가문의 최홍림', jp: '' } }; // (V77) was 대하율
const shName = k => SH_NAME[k].kr;
const NAME_KEY = 'glasses-battle:names6', LINEUP_KEY = 'glasses-battle:lineup';
const names = {};
for (const id of IDS) names[id] = FX[id].name;
try {
  const saved = JSON.parse(localStorage.getItem(NAME_KEY) || 'null');
  if (saved) for (const id of IDS) if (typeof saved[id] === 'string' && saved[id].trim()) names[id] = saved[id].trim().slice(0, 10);
} catch (err) { /* storage unavailable */ }

// lineup: [[team 0 ids], [team 1 ids]], 1–3 per team (TEAM_MAX)
const TEAM_MAX = 3;
let lineup = [['gojo'], ['yuta']];
const validLineup = L => Array.isArray(L) && L.length === 2 && L.every(t => Array.isArray(t) && t.length >= 1 && t.length <= TEAM_MAX && t.every(id => IDS.includes(id) && !LOCKED(id))) &&
  new Set(L[0].concat(L[1])).size === L[0].length + L[1].length;
try {
  const saved = JSON.parse(localStorage.getItem(LINEUP_KEY) || 'null');
  if (validLineup(saved)) lineup = saved;
} catch (err) { /* storage unavailable */ }
const teamName = t => lineup[t].map(id => names[id]).join(' · ');
const nameOf = k => (k === 'T0' ? teamName(0) : k === 'T1' ? teamName(1) : names[k] || '');

function batchim(word) {
  const s = String(word).trim();
  if (!s) return false;
  const ch = s[s.length - 1], c = ch.charCodeAt(0);
  if (c >= 0xAC00 && c <= 0xD7A3) return (c - 0xAC00) % 28 !== 0;
  if (/[0-9]/.test(ch)) return '013678'.includes(ch);
  if (/[a-z]/i.test(ch)) return /[lmn]/i.test(ch);
  return false;
}
const JOSA = { '이': ['이', '가'], '은': ['은', '는'], '을': ['을', '를'], '와': ['과', '와'], '의': ['의', '의'], '으로': ['으로', '로'] };
function fmt(tpl, ctx) {
  return tpl.replace(/\{([ADWLB])(이|은|을|와|의)?\}/g, (_, k, j) => {
    const w = nameOf(ctx[k]);
    if (!j) return w;
    const pair = JOSA[j];
    return w + (batchim(w) ? pair[0] : pair[1]);
  });
}
const listNames = ids => ids.map(id => names[id]).join(', ');
const jo = (w, j) => w + (batchim(w) ? JOSA[j][0] : JOSA[j][1]);
// what 반전술식 is called for each fighter
const RCT_NAME = { gojo: '황금 사과', yuta: '우유 한 잔', jogo: '프로틴 원샷', chaeho: '이게 왜 되지?', nanami: '화장 고치기', panda: '치킨 한 마리', koyun: '해독제' }; // (V5.6) 야동·조바오·코윤 // (V66: 하율 has none)
const rctName = id => RCT_NAME[id] || '반전술식';

/* ---------- words ---------- */
const META = {
  strike: { kr: '곡괭이질', jp: '', ko: '곡괭이질' },
  claw: { kr: '겨드랑이 펀치', jp: '', ko: '겨드랑이 펀치' },
  blackflash: { kr: '크리티컬', jp: '', ko: '크리티컬' },
  blue: { kr: '용암 양동이', jp: '', ko: '용암 양동이' },
  red: { kr: '피스톤 펀치', jp: '', ko: '피스톤 펀치' },
  purple: { kr: '다이아 검', jp: '', ko: '다이아 검' },
  selfPurple: { kr: '폭탄 블록', jp: '', ko: '폭탄 블록' },
  dismantle: { kr: '방귀', jp: '', ko: '방귀' },
  cleave: { kr: '발냄새', jp: '', ko: '발냄새' },
  fuga: { kr: '양말 투척', jp: '', ko: '양말 투척' },
  world: { kr: '한 달 안 씻은 몸', jp: '', ko: '한 달 안 씻은 몸' },
  tool: { kr: '코딱지 튕기기', jp: '', ko: '코딱지' },
  angying: { kr: '큰 놈 사냥 · 앙잉', jp: '', ko: '앙잉' },
  slash: { kr: '정강이 차기', jp: '', ko: '정강이 차기' },
  speech: { kr: '「내려다보지 마」', jp: '', ko: '내려다보지 마' },
  rika: { kr: '점프 어퍼컷', jp: '', ko: '점프 어퍼컷' },
  beam: { kr: '163의 분노', jp: '', ko: '163의 분노' },
  blunt: { kr: '립스틱 바르기', jp: '', ko: '립스틱 바르기' },
  ratio: { kr: '여장하기', jp: '', ko: '여장하기' },
  collapse: { kr: '러시아형 부르기', jp: '', ko: '러시아형 부르기' },
  rope: { kr: '손키스', jp: '', ko: '손키스' },
  copy: { kr: '따라 하기', jp: '', ko: '따라 하기' },
  amp: { kr: '영역전연', jp: '', ko: '영역전연' },
  hammer: { kr: '광대뼈 치기', jp: '', ko: '광대뼈 치기' },
  nail: { kr: '광대 연타', jp: '', ko: '광대 연타' },
  hairpin: { kr: '광대 폭발', jp: '', ko: '광대 폭발' },
  resonance: { kr: '광대 승천', jp: '', ko: '광대 승천' },
  // (V66) 야동: 여장 → 여장괴물
  bag: { kr: '핸드백 후리기', jp: '', ko: '핸드백 후리기' },
  heel: { kr: '하이힐 찍기', jp: '', ko: '하이힐 찍기' },
  kiss: { kr: '뽀뽀 세례', jp: '', ko: '뽀뽀 세례' },
  twirl: { kr: '드레스 회오리', jp: '', ko: '드레스 회오리' },
  monster: { kr: '여장괴물 강림', jp: '', ko: '여장괴물 강림' },
  // (V66) 제웅: 뾰족한 광대
  butt: { kr: '광대 박치기', jp: '', ko: '광대 박치기' },
  poke: { kr: '뾰족 광대 찌르기', jp: '', ko: '뾰족 광대 찌르기' },
  drill: { kr: '광대 드릴', jp: '', ko: '광대 드릴' },
  rise: { kr: '광대 승천', jp: '', ko: '광대 승천' },
  missile: { kr: '광대 미사일', jp: '', ko: '광대 미사일' },
  fist: { kr: '돌진', jp: '', ko: '돌진' },
  cloud: { kr: '학폭 보내기', jp: '', ko: '학폭 보내기' },
  soul: { kr: '돈 훔치기', jp: '', ko: '돈 훔치기' },
  spear: { kr: '이어폰 훔치기', jp: '', ko: '이어폰 훔치기' },
  mstrike: { kr: '아으', jp: '', ko: '아으' },
  nocare: { kr: '안궁금해', jp: '', ko: '안궁금해' },
  pcbang: { kr: '스카ㄱㄱ', jp: '', ko: '스카ㄱㄱ' },
  gaslight: { kr: '가스라이팅', jp: '', ko: '가스라이팅' },
  mahoraga: { kr: '최홍림 「앙잉」', jp: '', ko: '앙잉' },
  paw: { kr: '드럼통 던지기', jp: '', ko: '드럼통 던지기' },
  belly: { kr: '드럼통 가두기', jp: '', ko: '드럼통 가두기' },
  drum: { kr: '드럼통 폭탄', jp: '', ko: '드럼통 폭탄' },
  gorilla: { kr: '폭식 모드', jp: '', ko: '폭식 모드' },
  rod: { kr: '기름 손 펀치', jp: '', ko: '기름 손 펀치' },
  bolt: { kr: '여드름 짜기', jp: '', ko: '여드름 짜기' },
  amber: { kr: '사춘기 대폭발', jp: '', ko: '사춘기 대폭발' },
  thunder: { kr: '고름 레이저', jp: '', ko: '고름 레이저' },
  wave: { kr: '피지 폭풍', jp: '', ko: '피지 폭풍' },
  gfist: { kr: '뱃살 펀치', jp: '', ko: '뱃살 펀치' },
  curse: { kr: '토해 내기', jp: '', ko: '토해 내기' },
  bite: { kr: '덩어리의 공격', jp: '', ko: '덩어리' },
  horde: { kr: '폭풍 구토', jp: '', ko: '폭풍 구토' },
  uzumaki: { kr: '「역류」', jp: '', ko: '역류' },
  jfist: { kr: '근육 펀치', jp: '', ko: '근육 펀치' },
  insects: { kr: '드롭킥', jp: '', ko: '드롭킥' },
  erupt: { kr: '바닥 내려찍기', jp: '', ko: '바닥 내려찍기' },
  meteor: { kr: '바벨 낙하', jp: '', ko: '바벨 낙하' },
  pen: { kr: '샤프 찌르기', jp: '', ko: '샤프 찌르기' },
  quiz: { kr: '쪽지 시험', jp: '', ko: '쪽지 시험' },
  book: { kr: '문제집 내려치기', jp: '', ko: '문제집 내려치기' },
  exam: { kr: '수능 한 방', jp: '', ko: '수능 한 방' },
  dribble: { kr: '드리블 돌파', jp: '', ko: '드리블 돌파' },
  cross: { kr: '크로스오버', jp: '', ko: '크로스오버' },
  three: { kr: '3점슛', jp: '', ko: '3점슛' },
  dunk: { kr: '덩크', jp: '', ko: '덩크' },
  stick: { kr: '셀카봉 휘두르기', jp: '', ko: '셀카봉' },
  flash: { kr: '플래시 셀카', jp: '', ko: '플래시 셀카' },
  mirror: { kr: '거울 셀카', jp: '', ko: '거울 셀카' },
  shot: { kr: '인생샷', jp: '', ko: '인생샷' },
  tap: { kr: '대충 툭', jp: '', ko: '대충 툭' },
  copycat: { kr: '한 번 보고 따라 하기', jp: '', ko: '따라 하기' },
  // (V5.7) 자홈
  hairWhip: { kr: '짜파게티 채찍', jp: '', ko: '짜파게티 채찍' },
  sauce: { kr: '짜장 범벅', jp: '', ko: '짜장 범벅' },
  ramja: { kr: '람자홈자홈자홈', jp: '', ko: '람자홈자홈자홈' },
  zerotwo: { kr: '제로투', jp: '', ko: '제로투' },
  first: { kr: '공부 안 해도 1등', jp: '', ko: '공부 안 해도 1등' },
  prodigy: { kr: '재능 폭발', jp: '', ko: '재능 폭발' },
  // (V77) 코윤
  jab: { kr: '왼손 잽', jp: '', ko: '왼손 잽' },
  poison: { kr: '독 바르기', jp: '', ko: '독 바르기' },
  seize: { kr: '재산몰수', jp: '', ko: '재산몰수' },
  lefthook: { kr: '좌파 레프트', jp: '', ko: '좌파 레프트' },
  counter: { kr: '브레인 악셀 · 왼손 반격', jp: '', ko: '왼손 반격' },
  // (V77) 규언 (G) / 재원 (J); (V5.7) two fighters
  liftG: { kr: '리프팅 0~5개', jp: '', ko: '리프팅' },
  liftJ: { kr: '리프팅 10~100개', jp: '', ko: '리프팅' },
  passG: { kr: '패스 · 삑사리', jp: '', ko: '삑사리 패스' },
  passJ: { kr: '패스 · 완벽', jp: '', ko: '완벽한 패스' },
  dribG: { kr: '드리블 · 어어?', jp: '', ko: '어어? 드리블' },
  dribJ: { kr: '드리블 · 슈슈슉', jp: '', ko: '슈슈슉 드리블' },
  shootG: { kr: '소녀 슛', jp: '', ko: '소녀 슛' },
  shootJ: { kr: '콜파머 슛', jp: '', ko: '콜파머 슛' }
};
const LINES = {
  blackflash: ['타격과 주력이 한순간에 겹쳤다. 정확히 급소에 꽂힌다!', '제대로 들어갔다. {A의} 크리티컬 적중!'],
  // 한길
  strike: ['{A}, 곡괭이로 {D의} 머리를 캔다.', '{A의} 곡괭이가 {D의} 어깨에 꽂힌다. 블록 캐듯 한 번 더.', '{A}, 곡괭이를 고쳐 쥐고 연타한다.', '퍽! 곡괭이 손잡이가 {D의} 턱을 올려친다.'],
  blue: ['{A}, 용암 양동이를 {D} 발밑에 쏟는다. 바닥이 순식간에 시뻘겋게 끓는다.', '“앗 뜨거!” 쏟아진 용암에 {D이} 펄쩍 뛴다.'],
  red: ['피스톤이 튀어나와 {D을} 그대로 밀어 날린다.', '철컥! 블록에서 튀어나온 피스톤이 {D을} 날려 보낸다.'],
  purple: ['다이아몬드로 만든 검이 번쩍인다. 한 번 휘두르자 {D의} 몸이 블록처럼 쪼개질 듯 흔들린다.', '{A}, 인벤토리에서 다이아 검을 꺼낸다. 푸른 칼날이 {D을} 베고 지나간다.'],
  selfPurple: ['{A}, {D} 코앞에 폭탄 블록을 놓고 불을 붙인다. 치익… 피할 틈은 없다.', '“같이 터지자.” 폭탄 블록이 사방을 날려 버린다.'],
  // 하율
  claw: ['{A}, 팔을 번쩍 들어 겨드랑이째로 {D을} 친다. 냄새가 먼저 닿았다.', '{A의} 겨드랑이 펀치가 {D의} 얼굴에 꽂힌다. 숨이 턱 막힌다.', '씻지 않은 주먹이 {D의} 복부를 파고든다.'],
  dismantle: ['소리 없는 방귀가 {D}에게 퍼진다. 보이지 않아서 더 무섭다.', '{A}, 엉덩이를 살짝 든다. {D의} 눈에 눈물이 고인다.'],
  cleave: ['{A}, 신발을 벗어 발을 {D의} 코앞에 들이민다.', '일주일 신은 양말 속 발냄새가 {D을} 정확히 겨눈다.'],
  fuga: ['{A}, 벗어 둔 양말에 불을 붙여 던진다. 불붙은 냄새가 {D을} 덮친다!', '돌돌 만 양말이 화살처럼 날아가 {D의} 얼굴에 철썩 붙는다.'],
  world: ['한 달 동안 씻지 않은 몸. 냄새는 막을 수도, 피할 수도 없다.'],
  worldProc: ['가볍게 뀐 방귀가 한 달 묵은 냄새로 터진다! 코를 막아도 소용없다.', '방귀 하나에 한 달 치 냄새가 실렸다. 방패도 소용없다!'],
  tool: ['공격이 끝나기가 무섭게 {A}, 코를 파서 튕긴다!', '튕겨 낸 코딱지가 {D의} 입에 들어갔다. 쉴 틈 없는 연격!'],
  angying: ['“앙잉..” {A}, 발끝으로 서서 {D의} 정강이를 한 번 더 걷어찬다.', '“앙잉..” 분이 덜 풀린 {A}, {D}에게 한 대 더 꽂는다.'],
  // 홍림
  slash: ['{A}, 키가 닿는 곳은 거기뿐이라는 듯 {D의} 정강이를 걷어찬다.', '빠악! {A의} 발끝이 {D의} 정강이에 꽂힌다.', '{A}, 낮게 파고들어 정강이를 연달아 찬다.'],
  speech: ['“내려다보지 마!” {A의} 고함이 쩌렁쩌렁 울린다.', '“키 얘기 하지 마!” 기세에 눌린 {D의} 몸이 굳는다.'],
  rika: ['{A}, 바닥을 박차고 뛰어올라 {D의} 턱에 어퍼컷을 꽂는다.', '작은 몸이 용수철처럼 튀어 오른다. {A의} 어퍼컷이 {D을} 띄운다.'],
  beam: ['“163이 어때서!” 거인이 된 {A}, 쌓인 분노를 실어 땅을 밟는다. 충격파가 {D을} 집어삼킨다.', '한 맺힌 163cm의 분노. 거대한 발이 {D} 위로 떨어진다. 방패도 버티지 못한다.'],
  copy: ['거인이 된 {A}, 방금 {D이} 쓴 기술을 두 배 크기로 따라 한다.', '“그거, 나도 할 수 있어. 이제 키도 크거든.” {A}, 방금 본 기술을 그대로 되돌려준다.'],
  // 야동
  blunt: ['{A}, 립스틱을 쓱 바르고 “음파” 한 번. 그 손으로 {D의} 뺨을 철썩 친다.', '{A}, 거울도 안 보고 립스틱을 바른다. 남은 손이 {D의} 옆구리에 꽂힌다.', '“색 예쁘지?” {A}, 립스틱 뚜껑을 닫으며 {D을} 후려친다.'],
  ratio: ['{A}, 순식간에 원피스로 갈아입고 윙크한다. 넋이 나간 {D의} 급소가 그대로 열렸다.', '“어때, 잘 어울려?” 여장한 {A}의 등장에 {D}, 할 말을 잃고 무방비로 맞는다.'],
  collapse: ['“형, 와 줘!” {A의} 부름에 덩치 큰 러시아 형이 나타나 적 모두를 들어 메친다!', '{A}, 휴대폰으로 러시아 형을 부른다. 문을 부수고 들어온 형이 적을 한꺼번에 쓸어 버린다.'],
  rope: ['{A}, 손끝에 입을 맞추고 휙 날린다. 날아간 손키스가 어떤 방어도 무시하고 {D}에게 꽂힌다.', '“쪽.” {A의} 손키스가 하트를 그리며 날아간다. 막을 방법이 없다.'],
  // 제웅
  hammer: ['{A}, 고개를 홱 돌려 튀어나온 광대뼈로 {D의} 어깨를 후려친다. 광대 자국이 남는다.', '“어딜 봐?” 불룩 솟은 {A의} 광대뼈가 {D의} 옆구리에 꽂힌다.', '{A의} 날카로운 광대뼈가 {D의} 이마를 직접 찍는다.'],
  nail: ['{A}, 고개를 좌우로 휘두르며 광대뼈로 세 번 후려친다. {D의} 몸에 광대 자국이 줄줄이 찍힌다.', '쾅, 쾅, 쾅! 왼쪽, 오른쪽, 다시 왼쪽. 광대뼈 연타가 {D}에게 쏟아진다.'],
  hairpin: ['{A}, 손가락을 튕긴다. 찍혀 있던 광대 자국이 한꺼번에 터진다!', '“터져라.” 남겨 둔 광대 자국이 일제히 폭발한다.'],
  resonance: ['{A}, 활짝 웃는다. 커다랗게 부푼 광대뼈를 앞세워 날아올라 자국 난 {D을} 그대로 올려친다.', '“내 광대는 영혼까지 닿거든.” 웃음과 함께 솟은 광대뼈가 {D}에게 꽂힌다.'],
  // (V66) 야동
  bag: ['{A}, 어깨에 멘 핸드백을 휘둘러 {D의} 얼굴을 후려친다.', '“어머, 미안~” {A의} 핸드백이 {D의} 옆통수에 꽂힌다.', '반짝이는 핸드백이 원을 그리며 {D을} 강타한다.'],
  heel: ['{A}, 하이힐 굽으로 {D의} 발등을 콱 찍는다.', '뾰족한 하이힐 굽이 {D}에게 내리꽂힌다. 비명이 터진다.'],
  kiss: ['“쪽, 쪽, 쪽!” {A의} 뽀뽀 세례가 {D}에게 쏟아진다. 빨아들인 기운만큼 {A의} 상처가 아문다.', '{A}, 입술을 쭉 내밀고 {D}에게 달려든다. 뽀뽀를 당할 때마다 기운이 빠져나간다.'],
  twirl: ['{A}, 드레스 자락을 펄럭이며 빙글빙글 돈다. 회오리가 적 모두를 휘감는다.', '“빙글빙글~” 드레스 회오리에 휘말린 적들이 사방으로 날아간다.'],
  monster: ['더 이상 사람이 아니다. 거대해진 여장괴물 {A}, {D}에게 덮쳐 온다! 어떤 피해 감소도 통하지 않는다.', '“나 예뻐?” 여장괴물이 된 {A}, 뿔 달린 머리를 숙이고 {D}에게 돌진한다!'],
  stunHeel: ['하이힐에 찍힌 발이 너무 아파서 {A은} 한 턴을 놓친다.', '{A}, 발을 부여잡고 깡충깡충 뛴다. 움직이지 못한다.'],
  stunTwirl: ['드레스 회오리에 어지러워진 {A}, 눈이 핑핑 돈다. 한 턴을 놓친다.', '{A은} 아직 빙글빙글 도는 중이다.'],
  // (V66) 제웅
  butt: ['{A}, 고개를 홱 돌려 뾰족한 광대뼈로 {D을} 들이받는다.', '“어딜 봐?” 뾰족하게 솟은 {A의} 광대뼈가 {D의} 옆구리에 꽂힌다.', '쾅! {A의} 광대 박치기에 {D이} 휘청인다.'],
  poke: ['{A}, 바늘처럼 뾰족해진 광대뼈로 {D을} 쿡 찌른다. 방어 틈으로 그대로 들어간다.', '뾰족한 광대가 {D의} 방어를 비집고 찔러 들어간다.'],
  drill: ['{A}, 고개를 미친 듯이 돌린다. 드릴처럼 회전하는 광대가 {D을} 파고든다!', '위이이잉! 광대 드릴이 {D}에게 박힌다. 상처가 쉽게 아물지 않는다.'],
  rise: ['{A}, 활짝 웃는다. 커다랗게 부푼 광대뼈를 앞세워 날아올라 {D을} 그대로 올려친다.', '“내 광대는 하늘까지 닿거든.” 웃음과 함께 솟은 광대뼈가 {D}에게 꽂힌다.'],
  missile: ['“광대 미사일, 발사!” {A의} 광대뼈에서 뾰족한 광대들이 미사일처럼 쏟아져 {D}에게 꽂힌다!', '{A}, 광대에 힘을 모은다. 날아간 광대 미사일들이 {D} 주변을 연달아 터뜨린다!'],
  stunShoot: ['콜파머 슛을 정통으로 맞은 {A}, 정신을 못 차리고 한 턴을 놓친다.', '{A}, 아직 공에 맞은 자리를 문지르고 있다.'],
  stunRise: ['광대에 얻어맞은 충격이 남아 {A은} 한 턴을 놓친다.', '{A은} 아직 하늘을 보고 누워 있다.'],
  // 대도
  fist: ['{A}, 눈에 보이지 않는 속도로 돌진해 {D을} 들이받는다.', '자루를 멘 {A}, 단숨에 거리를 좁혀 몸통 박치기!', '{A}, 맨몸 하나로 {D을} 밀어붙인다.'],
  cloud: ['「학폭 보내기」 {A}, 휘파람을 분다. 어디선가 일진들이 몰려와 {D을} 둘러싼다. 퍽, 퍽, 퍽!', '“얘들아, 저기야.” {A의} 손짓 한 번에 일진 무리가 {D을} 덮친다. 방패도 소용없다.'],
  soul: ['「돈 훔치기」 {A}, 스치듯 지나가며 {D의} 주머니를 턴다. 아무리 단단해도 주머니는 털린다.', '“이건 수수료.” {A의} 손이 {D의} 주머니를 훑고 지나간다. 동전이 우수수 쏟아진다.'],
  spear: ['「이어폰 훔치기」 {A}, {D의} 귀에서 이어폰을 쏙 빼 간다! 노래가 끊긴 {D은} 집중이 깨졌다.', '눈 깜짝할 새 {A}, {D의} 이어폰을 낚아채 자루에 넣는다. 노래가 끊기자 기술이 꼬였다.'],
  amp: ['엷게 편 영역을 두른 일격. 닿는 순간 {D의} 방어가 녹아내린다.', '{A}, 영역전연을 두르고 파고든다. 기술째로 중화하는 맨몸의 일격.'],
  dodge: ['크리에이티브 모드로 미리 봤다. {D}, 종이 한 장 차이로 피한다.', '{A의} 공격이 허공을 가른다. {D}에게는 다 보였다.'],
  block: ['캉! {D} 앞에 방패가 튀어나와 공격을 막았다.', '{D와} {A} 사이에 방패가 있다.', '들어 올린 방패에 막혀 닿지 않는다.'],
  rct: ['음의 에너지를 곱해 양으로 바꾼다. 상처가 빠르게 아문다.', '{A}, 반전술식으로 상처를 메운다.'],
  stun: ['모루에 깔린 {A은} 손가락 하나 움직이지 못한다.', '{A은} 아직 모루 밑에 납작하게 깔려 있다.'],
  stunTool: ['코딱지를 맞은 {A}, 너무 더러워서 얼어붙었다.', '충격이 가시지 않아 {A은} 한 턴을 놓친다.'],
  stunSpeech: ['「내려다보지 마」 그 기세에 눌린 {A은} 손가락 하나 까딱할 수 없다.', '고함에 놀란 {A의} 몸이 아직 굳어 있다.'],
  stunBf: ['크리티컬의 충격이 남아 {A은} 한 턴을 놓친다.', '급소를 얻어맞은 {A}, 아직 정신을 차리지 못했다.'],
  stunCollapse: ['러시아 형에게 메쳐진 {A은} 한 턴을 놓친다.', '바닥에 대자로 뻗은 {A}, 아직 일어나지 못했다.'],
  stunCross: ['발목이 꺾인 {A}, 바닥에 주저앉아 한 턴을 놓친다.', '크로스오버에 넘어진 {A은} 아직 일어나지 못했다.'],
  stunFlash: ['플래시에 눈이 먼 {A}, 앞이 안 보여 한 턴을 놓친다.', '{A}, 아직 눈앞이 하얗다.'],
  stunBolt: ['여드름이 한꺼번에 터진 {A}, 너무 아파서 한 턴을 놓친다.', '{A}, 터진 여드름을 부여잡고 한 턴을 놓친다.'],
  stunErupt: ['바닥이 터지며 공중에 뜬 {A}, 내려오느라 한 턴을 놓친다.', '{A}, 아직 공중에서 허우적거린다.'],
  stunRes: ['광대에 얻어맞은 충격이 남아 {A은} 한 턴을 놓친다.', '{A은} 아직 하늘을 보고 있다.'],
  // 익배
  mstrike: ['“아으.” {A}, 귀찮다는 듯 {D의} 뒤통수를 찰싹 때린다.', '“아으, 진짜.” 한숨과 함께 {A의} 손바닥이 {D}에게 날아간다.', '{A}, “아으” 소리를 내며 {D을} 툭 친다.'],
  nocare: ['“안궁금해.” {A}, 고개를 돌린 채 손바닥을 내민다. 날아간 한마디가 {D의} 얼굴을 때린다.', '“어, 그래. 안궁금해.” {A의} 한마디에 {D}, 김이 확 샌다.'],
  pcbang: ['“스카 ㄱㄱ.” {A}, {D을} 스터디카페로 데려간다. 그런데 간판을 돌려 보니 PC방이다!', '“공부하러 가자.” {A}, {D의} 손을 끌고 간다. 도착한 곳은 24시 PC방. “한 판만 하고 가자.”'],
  mahoraga: ['{A의} 말만 믿은 홍씨 가문의 최홍림, “앙잉!” 하며 {D의} 정강이를 걷어찬다.', '“앙잉..” 홍림의 반만 한 최홍림이 발끝으로 서서 {D}에게 주먹을 꽂는다. 작아도 아프다.'],
  stunPcbang: ['PC방에 들어간 {A}, “한 판만 더”를 외치느라 한 턴을 날린다.', '{A}, 아직 PC방이다. 모니터 앞에서 일어날 생각이 없다.'],
  trance: ['{A}, 뒤로 빠져서 폰을 본다. 싸우는 건 최홍림뿐.', '“열심히 해~” {A}은 뒤에서 구경만 한다. 최홍림이 대신 싸운다.'],
  wake: ['{A}, 폰을 집어넣고 다시 앞으로 나선다. “수고했어~”'],
  gaslightEnd: ['최홍림, 머리를 긁적인다. “앙잉… 근데 내가 왜 싸우고 있지?” 제정신이 든 최홍림이 집에 간다.'],
  // 조바오
  paw: ['{A}, 어디선가 드럼통을 꺼내 {D}에게 던진다. 쾅! 생각보다 훨씬 묵직하다.', '{A}, 웃는 얼굴 그대로 드럼통을 집어 던진다.', '날아온 드럼통이 {D의} 옆구리에 꽂힌다.'],
  pawG: ['폭식 모드의 힘으로 던진 드럼통이 {D을} 짓뭉갠다.', '{A}, 입가를 닦고는 드럼통을 힘껏 내던진다.'],
  belly: ['{A}, 드럼통을 번쩍 들어 {D}에게 위에서 씌운다. 꼼짝 마!', '“들어가 있어.” 떨어진 드럼통이 {D을} 통째로 덮어 버린다.'],
  drum: ['폭식 모드 「드럼통 폭탄」 불붙은 드럼통이 {D} 앞에서 터진다! 폭발이 방어를 그대로 통과한다.', '치익… 쾅! {A의} 드럼통 폭탄이 {D의} 가드 너머에서 터진다.'],
  drumK: ['폭식 모드 「드럼통 폭탄」 불붙은 드럼통이 {D} 앞에서 터진다! 하지만 좌익 앞에서는 방어를 뚫지 못한다.', '치익… 쾅! {A의} 드럼통 폭탄이 터졌지만, {D의} 방어는 뚫지 못했다.'],
  stunBelly: ['드럼통에 갇힌 {A은} 아직 빠져나오지 못했다. 한 턴을 놓친다.', '드럼통 속에서 버둥대던 {A}, 겨우 빠져나오느라 한 턴을 놓친다.'],
  // 예성
  rod: ['{A의} 기름진 손이 {D의} 얼굴을 친다. 맞은 자리에 여드름이 옮는다.', '번들거리는 손바닥이 {D의} 턱을 올려친다.', '{A}, 기름 손으로 {D의} 볼을 문지른다. 여드름이 하나 생겼다.'],
  bolt: ['{A}, {D의} 여드름을 꾹 짠다. 「여드름 짜기」', '{A의} 손가락이 여드름을 쫓아가 하나씩 터뜨린다.'],
  thunder: ['빛과 같은 속도. 짜낸 고름이 레이저처럼 날아가 {D을} 꿰뚫는다.', '얼굴에서 뿜어진 고름 레이저가 {D}에게 떨어진다.'],
  wave: ['{A의} 온몸에서 피지가 폭풍처럼 터져 나와 적 모두를 덮친다.', '{A}, 몸속 피지를 한꺼번에 뿜어낸다. 끈적한 파도가 사방을 덮친다.'],
  // 주환
  jfist: ['펌핑된 {A의} 주먹이 {D의} 복부에 꽂힌다.', '{A}, 이를 드러내고 웃으며 근육 펀치로 몰아붙인다.', '{A의} 팔뚝이 터질 듯 부풀더니 {D을} 날려 보낸다.'],
  insects: ['{A}, 도움닫기 후 날아올라 두 발로 {D을} 걷어찬다. 「드롭킥」', '공중에서 날아든 {A의} 드롭킥이 {D의} 가슴에 꽂힌다!'],
  erupt: ['{A}, 주먹으로 바닥을 내려찍는다. {D}의 발밑이 갈라지며 튀어 오른다.', '“하체 운동이다.” {A}의 발구르기에 {D}의 발밑이 터진다!'],
  meteor: ['“바벨 낙하.” 하늘에서 거대한 바벨이 {D} 위로 떨어진다!', '{A}, 바벨을 머리 위로 들어 올렸다가 그대로 {D}에게 내던진다!'],
  // 동연
  gfist: ['{A의} 뱃살 펀치가 {D의} 복부에 꽂힌다. 조바오보다 한 수 위다.', '{A}, 배를 앞세워 {D을} 몰아붙인다.', '{A의} 묵직한 주먹이 {D의} 옆머리를 노린다.'],
  curse: ['{A}, 먹어 둔 덩어리 하나를 토해 낸다. 끈적한 덩어리가 {D}에게 달려든다.', '“우웩.” {A}의 입에서 튀어나온 덩어리가 {D을} 덮친다.'],
  bite: ['뱉어 낸 덩어리가 {D}에게 철썩 달라붙는다.', '{A의} 덩어리가 {D}에게 덤벼든다.'],
  horde: ['{A}, 뱃속의 덩어리를 한꺼번에 토해 낸다. 적 모두가 휩쓸린다.', '폭풍 같은 구토가 쏟아져 적에게 달려든다.'],
  uzumaki: ['“「역류」.” 뱃속의 모든 걸 하나로 뭉쳐 {D}에게 뿜어낸다.', '{A}, 먹은 걸 전부 역류시킨다. 소용돌이치는 덩어리가 {D을} 삼킨다.'],
  sum_mahoraga: ['“기억 안 나? 네가 대신 싸워 준다며.” {A의} 말에 하늘에서 홍씨 가문의 최홍림이 톡 떨어진다. “앙잉… 그랬나?” {A은} 뒤로 빠진다.'],
  // 형진
  pen: ['{A}, 샤프심을 딸깍딸깍 빼서 {D을} 콕콕 찌른다.', '공부하던 손 그대로 {A의} 샤프가 {D의} 옆구리를 찌른다.', '“잠깐, 이것만 풀고.” {A}, 문제를 풀면서 {D을} 찌른다.'],
  quiz: ['“쪽지 시험 본다.” {A}, {D} 앞에 시험지를 철썩 붙인다.', '{A}, 갑자기 쪽지 시험지를 날린다. 하나도 모르는 {D}, 머리가 하얘진다.'],
  book: ['{A}, 두꺼운 문제집을 머리 위로 들었다가 {D}에게 그대로 내려친다.', '몇 년 치 기출문제가 담긴 문제집이 {D의} 정수리에 떨어진다.'],
  exam: ['“수능 한 방.” {A}, 그동안 공부한 모든 걸 한 번에 쏟아낸다. 답안지가 폭풍처럼 {D을} 덮친다!', '{A}, OMR 카드를 꺼내 들고 단숨에 마킹한다. 만점짜리 한 방이 {D}에게 꽂힌다!'],
  // 호창
  dribble: ['{A}, 낮게 드리블하며 파고들어 어깨로 {D을} 밀친다.', '퉁, 퉁, 퉁. {A의} 드리블이 {D을} 지나치며 팔꿈치가 들어간다.', '{A}, 공을 다리 사이로 넣으며 {D을} 돌파한다.'],
  cross: ['{A}, 왼쪽, 오른쪽, 다시 왼쪽. 크로스오버 한 번에 {D의} 발목이 돌아간다.', '“어디 봐?” {A의} 크로스오버에 {D}, 중심을 잃는다.'],
  three: ['{A}, 멀리서 3점슛을 던진다. 공이 높게 날아가 {D}에게 떨어진다.', '깨끗한 포물선. {A의} 3점슛이 {D의} 머리를 맞히고 튕겨 나간다.'],
  dunk: ['{A}, 하늘 높이 뛰어올라 {D을} 골대 삼아 덩크를 꽂는다!', '“림 대신 너다.” {A의} 덩크가 {D을} 바닥에 처박는다!'],
  // 홍찬
  stick: ['{A}, 셀카봉을 쭉 늘려 {D}에게 휘두른다.', '찰칵. 셀카를 찍으면서 {A의} 셀카봉이 {D의} 뺨을 때린다.', '{A}, 셀카봉을 접었다 펴며 {D을} 연달아 친다.'],
  flash: ['{A}, 플래시를 켜고 {D}의 눈앞에서 셀카를 찍는다. 펑!', '“하나, 둘, 셋.” 터진 플래시에 {D}, 눈앞이 하얘진다.'],
  shot: ['{A}, 최고의 각도를 찾았다. 인생샷 한 장이 {D을} 날려 버린다!', '“이게 바로 인생샷이지.” {A}, 셔터를 누르는 순간 {D}에게 거대한 섬광이 쏟아진다!'],
  // 채호
  tap: ['{A}, 하품하며 대충 손을 뻗는다. 그런데 {D이} 날아간다.', '{A의} 대충 친 한 방이 {D의} 명치에 꽂힌다.', '{A}, 별 생각 없이 툭 친다. 이상하게 아프다.'],
  hairWhip: ['{A}, 고개를 휙 돌린다. 짜파게티 같은 머리카락이 {D의} 얼굴을 철썩 때린다.', '{A의} 꼬불꼬불한 머리가 채찍처럼 {D을} 후려친다.'],
  sauce: ['{A}, 짜장 소스를 한 국자 퍼서 {D}에게 끼얹는다.', '“짜장 먹을래?” {A}, 소스 범벅이 된 손으로 {D의} 얼굴을 친다.'],
  ramja: ['“람자홈자홈자홈~” {A의} 노래가 {D의} 귀에 파고든다.', '{A}, 주먹을 마이크 삼아 람자홈자홈자홈을 부른다. {D}, 머리가 울린다.'],
  zerotwo: ['{A}, 갑자기 제로투를 춘다. 좌우로 흔들흔들, 그 흐름 그대로 {D}에게 꽂힌다.', '음악이 바뀐다. {A의} 제로투가 시작되고, {D}는 피할 틈이 없다.'],
  stunRamja: ['람자홈자홈자홈이 머리에서 떠나지 않는다. {A}, 한 턴 동안 멍하니 따라 부른다.', '{A}, 노래가 귀에 박혀 아무것도 못 한다.'],
  copycat: ['{A}, 방금 본 동작을 그대로 따라 한다. 처음 해 보는데 완벽하다.', '“이렇게 하는 거야?” {A}, 한 번 보고 따라 한 기술로 {D을} 친다.'],
  first: ['“나 공부 하나도 안 했는데 1등이네.” {A의} 한마디에 {D}, 멘탈이 무너진다.', '{A}, 1등 성적표를 {D} 얼굴에 들이민다. 밤새 공부한 {D}, 할 말을 잃는다.'],
  // (V77) 코윤
  jab: ['{A}, 왼손 잽을 툭 날린다. 오른손은 주머니에 넣은 채다.', '“왼손으로 충분해.” {A의} 왼손 잽이 {D의} 턱을 친다.', '{A}, 왼손으로만 {D을} 콕콕 찌른다.'],
  poison: ['{A}, 왼손 손톱에 독을 발라 {D을} 할퀸다. 상처가 보랏빛으로 물든다.', '“천천히 퍼질 거야.” {A의} 독 묻은 왼손이 {D}에게 닿는다.'],
  seize: ['“이건 이제 다 같이 나눠 쓰는 거야.” {A}, {D의} 주머니를 뒤져 재산을 몰수한다!', '{A}, 서류 한 장을 내민다. 「재산몰수」. {D의} 주력이 빠져나간다.'],
  lefthook: ['{A}, 몸을 크게 비틀어 왼손 훅을 꽂는다. 「좌파 레프트」!', '“왼쪽으로 기울어라.” {A의} 레프트가 {D의} 옆구리를 파고든다!'],
  counter: ['읽어 둔 그대로다. {A의} 왼손이 빈틈으로 바로 꽂힌다.', '“거기로 올 줄 알았어.” {A}, 왼손으로 받아친다.'],
  // (V77) 규언 · 재원
  liftG: ['규언, 공을 차올린다. 툭… 바로 떨어진다. 떨어진 공이 {D}에게 굴러가 부딪힌다.', '“봐, 리프팅.” 규언, 몇 개 못 하고 놓친 공을 {D}에게 걷어찬다.'],
  liftJ: ['재원, 공을 발등에 올려 툭툭 튕긴다. 끝없이 이어지는 리프팅 끝에 공이 {D}에게 꽂힌다.', '재원의 리프팅은 멈출 줄 모른다. 마지막 한 번을 {D}에게 차 넣는다.'],
  passG: ['규언, 패스를 한다. 삑! 공이 엉뚱하게 날아가 {D}에게 맞는다.', '“받아!” 규언의 패스가 빗나간다. 다행히 빗나간 곳에 {D이} 있었다.'],
  passJ: ['재원의 완벽한 패스가 자로 잰 듯 {D}에게 꽂힌다.', '“지금!” 재원, 한 번에 {D을} 꿰뚫는 패스를 찔러 넣는다.'],
  dribG: ['“어어?” 규언, 드리블하다 공이 발에 걸린다. 같이 넘어지며 {D을} 덮친다.', '규언의 드리블이 꼬인다. “어어?” 당황한 {D}도 같이 허둥댄다.'],
  dribJ: ['슈슈슉! 재원, 공을 좌우로 굴리며 {D을} 순식간에 제친다. 지나가며 어깨로 친다.', '재원의 발재간에 {D의} 다리가 꼬인다. 슈슈슉!'],
  shootG: ['규언, 있는 힘껏 슛을 찬다. 소녀 슛이다. 공이 데굴데굴 {D}에게 굴러간다.', '“슛!” 규언의 소녀 슛이 생각보다 아프게 {D}에게 맞는다.'],
  shootJ: ['재원, 표정 하나 안 바꾸고 감아 찬다. 콜파머 슛이 {D}에게 꽂힌다!', '침착하게 한 번 보고, 감아 찬다. 재원의 콜파머 슛!'],
  prodigy: ['{A}의 재능이 폭발한다. 노력 없이 터진 한 방이 {D을} 집어삼킨다!', '“이게 그렇게 어려워?” {A}, 아무렇지 않게 최고의 한 방을 날린다!']
};
// domains: card text, narration, arena mood
const DOM = {
  gojo:   { jp: '', kr: '영역전개 「모루 지옥」', short: '모루 지옥', open: '하늘이 모루로 뒤덮인다. 떨어지는 모루가 적을 깔아뭉갠다.', end: '모루들이 땅속으로 가라앉는다.', mood: 'void', frame: 'neg' },
  sukuna: { jp: '', kr: '영역전개 「쓰레기장」', short: '쓰레기장', open: '산더미 같은 쓰레기가 사방을 덮는다. 숨 쉬는 것만으로 괴롭다.', end: '쓰레기 냄새가 조금씩 빠진다.', mood: 'shrine', frame: 'red' },
  yuta:   { jp: '', kr: '영역전개 「소인국」', short: '소인국', open: '모든 게 작아진 나라. 여기서는 홍림이 제일 크다.', end: '소인국이 원래 크기로 돌아간다.', mood: 'swords', frame: 'neg' },
  jogo:   { jp: '', kr: '영역전개 「헬스장」', short: '헬스장', open: '쇳소리가 울리는 헬스장. 사방에서 아령과 원판이 날아든다.', end: '헬스장 불이 꺼진다. 오늘 운동 끝.', mood: 'volcano', frame: 'red' },
  megumi: { jp: '', kr: '영역전개 「밤샘 피시방」', short: '밤샘 피시방', open: '“오늘 밤샘 ㄱㄱ.” 사방이 24시 PC방으로 바뀐다. 끌려 들어온 적은 밤을 새우고 비틀거린다.', end: 'PC방 불이 켜진다. 아침이다.', mood: 'garden', frame: 'neg' },
  hochang: { jp: '', kr: '영역전개 「농구 코트」', short: '농구 코트', open: '바닥에 코트 라인이 그어지고 사방에 골대가 솟는다. 여기서는 호창이 에이스다.', end: '버저가 울린다. 경기 끝.', mood: 'court', frame: 'neg' },
  nanami: { jp: '', kr: '영역전개 「오줌받아라」', short: '오줌받아라', open: '사방이 공중화장실로 바뀐다. 지린내가 진동한다. “오줌받아라~”', end: '물 내리는 소리와 함께 화장실이 사라진다.', mood: 'toilet', frame: 'neg' },
  koyun:  { jp: '', kr: '영역전개 「사회주의」', short: '사회주의', open: '사방에 붉은 깃발이 오른다. “모두 평등하다.” 적의 힘이 모두 몰수된다. 코윤만 조금 더 평등하다.', end: '깃발이 내려간다. 몰수했던 것들이 주인에게 돌아간다.', mood: 'social', frame: 'red' },
  nobara: { jp: '', kr: '영역전개 「광대지옥」', short: '광대지옥', open: '바닥이 갈라지고 거대한 광대뼈들이 가시처럼 솟아오른다. 여기서 때리면 자기 몸이 찔린다.', end: '광대뼈들이 땅속으로 가라앉는다.', mood: 'hell', frame: 'red' }
};
const FIN = { strike: '곡괭이질', claw: '겨드랑이 펀치', blackflash: '크리티컬', blue: '용암 양동이', red: '피스톤 펀치', purple: '다이아 검', selfPurple: '폭탄 블록', dismantle: '방귀', cleave: '발냄새', fuga: '양말 투척', world: '한 달 안 씻은 몸', shrine: '쓰레기장', void: '모루 지옥', swords: '소인국', tool: '코딱지', rope: '손키스', amp: '영역전연', copy: '따라 하기', slash: '정강이 차기', speech: '「내려다보지 마」', rika: '점프 어퍼컷', beam: '163의 분노', blunt: '립스틱 바르기', ratio: '여장하기', collapse: '러시아형 부르기', hammer: '광대뼈 치기', nail: '광대 연타', hairpin: '광대 폭발', resonance: '광대 승천', fist: '돌진', cloud: '학폭 보내기', soul: '돈 훔치기', spear: '이어폰 훔치기', bleed: '출혈', mstrike: '아으', nocare: '안궁금해', pcbang: '스카ㄱㄱ', mahoraga: '대하율', garden: '밤샘 피시방', paw: '드럼통 던지기', belly: '드럼통 가두기', drum: '드럼통 폭탄', gorilla: '폭식 모드', decision: '판정', rod: '기름 손 펀치', bolt: '여드름 짜기', thunder: '고름 레이저', wave: '피지 폭풍', amber: '사춘기 대폭발의 대가', gfist: '뱃살 펀치', curse: '토해 내기', bite: '덩어리의 공격', horde: '폭풍 구토', uzumaki: '「역류」', jfist: '근육 펀치', insects: '드롭킥', erupt: '바닥 내려찍기', meteor: '바벨 낙하', volcano: '헬스장', scald: '근육통',
  angying: '앙잉 추가타', pen: '샤프 찌르기', quiz: '쪽지 시험', book: '문제집 내려치기', exam: '수능 한 방', dribble: '드리블 돌파', cross: '크로스오버', three: '3점슛', dunk: '덩크', court: '농구 코트',
  stick: '셀카봉', flash: '플래시 셀카', shot: '인생샷', mirror: '거울에 반사된 자기 공격', tap: '대충 툭', copycat: '한 번 보고 따라 하기', first: '공부 안 해도 1등', prodigy: '재능 폭발', hairWhip: '짜파게티 채찍', sauce: '짜장 범벅', ramja: '람자홈자홈자홈', zerotwo: '제로투',
  bag: '핸드백 후리기', heel: '하이힐 찍기', kiss: '뽀뽀 세례', twirl: '드레스 회오리', monster: '여장괴물 강림', toilet: '오줌받아라',
  butt: '광대 박치기', poke: '뾰족 광대 찌르기', drill: '광대 드릴', rise: '광대 승천', missile: '광대 미사일', hell: '광대지옥',
  jab: '왼손 잽', poison: '독 바르기', seize: '재산몰수', lefthook: '좌파 레프트', counter: '브레인 악셀 반격', poisonTick: '독',
  liftG: '규언의 리프팅', liftJ: '재원의 리프팅', passG: '삑사리 패스', passJ: '완벽한 패스', dribG: '어어? 드리블', dribJ: '슈슈슉 드리블', shootG: '소녀 슛', shootJ: '콜파머 슛' };
const line = (key, v, ctx) => { const arr = LINES[key]; return fmt(arr[v % arr.length], ctx); };

// who a hit landed on: 대하율 takes everything aimed at 익배 while it is out
const hitName = h => (h.sub ? shName(h.sub) : names[h.d]);
// 대하율 caught by an area attack or a domain: ' (대하율 −40 · 쓰러짐)'
function shNote(sh) {
  if (!sh || !sh.length) return '';
  return ' (' + sh.map(h => shName(h.k) + (h.n ? ' 자국 ' + h.n + '개' : '') + ' −' + h.dmg + (h.broke ? ' · 쓰러짐' : '')).join(', ') + ')';
}
// 광역 분산: an area attack or a domain spread over several enemies
const splitNote = e => (e.split ? ' (광역 분산: 한 명당 ' + Math.round(e.split * 100) + '%)' : '');
// what made a hit bigger or smaller: ' (공격 숙성 +18% · 특급 +12% / 방어 방패 +40%)'
const boostPct = v => Math.round(Math.abs(v) * 100) + '%';
function boostNote(e) {
  const parts = [];
  if (e.up && e.up.length) parts.push('공격력 ' + e.up.map(([n, v]) => n + ' ' + (v >= 0 ? '+' : '−') + boostPct(v)).join(' · '));
  if (e.dn && e.dn.length) parts.push('방어력 ' + e.dn.map(([n, v]) => n + ' +' + boostPct(v)).join(' · '));
  return parts.length ? ' (' + parts.join(' / ') + ')' : '';
}
// (V66) the owner's +15% while it is open, and how long it stays open
const domNote = (e, ctx) => (e.turns ? fmt('{A}, 영역이 열린 ' + e.turns + '턴 동안 피해 +' + Math.round((TUNE.domBuffDmg - 1) * 100) + '%.', ctx) : fmt('하지만 {A}도 쓰러져 영역은 열리지 않았다.', ctx));
function describe(e) {
  const ctx = { A: e.a, D: e.d, B: e.b, W: typeof e.w === 'number' ? 'T' + e.w : e.w };
  switch (e.t) {
    case 'intro':
      return { who: e.a, title: '결전 개시', line: fmt('선공은 {A}.', ctx) + (e.cut ? ' 첫 공격 피해 −' + e.cut + '%.' : '') + (e.ce ? ' 후공 ' + listNames(e.second) + '에게 주력 +' + e.ce + '.' : '') };
    case 'act': {
      const key = e.crit ? 'blackflash' : e.amp ? 'amp' : e.mv;
      let text;
      if (e.mv === 'speech') {
        const fell = e.s && e.s[e.d] && e.s[e.d].hp <= 0;
        text = line('speech', e.v, ctx) + (e.blocked ? fmt(' 하지만 고함은 {D의} 방패에 막혔다.', ctx) : e.evaded ? fmt(' 하지만 {D은} 귀를 막고 빠져나갔다.', ctx) : e.bound ? fmt(' {D}, ' + e.bound + '턴 동안 기본 공격과 반전술식만 쓸 수 있다!', ctx) : fell ? fmt(' {D}, 고함에 그대로 쓰러졌다!', ctx) : e.sub ? ' 대하율이 대신 맞았다.' : fmt(' 하지만 {D은} 버텨 냈다.', ctx));
        if (e.gap) text += ' 미세한 틈새를 찔러 방어·방패·회피를 모두 무시했다.';
        if (e.selfDmg) text += fmt(' 너무 크게 소리쳐서 {A}도 목이 상해 ' + e.selfDmg + '의 피해를 입었다.', ctx);
        return { who: e.a, title: META.speech.kr, line: text + boostNote(e), amt: e.blocked ? '무효' : e.evaded ? '회피' : '−' + e.dmg, amtKind: e.blocked || e.evaded ? 'block' : '' };
      }
      if (e.evaded) {
        text = fmt('{A의} 공격이 허공을 가른다. {D}, 도둑의 빠른 발로 빠져나갔다.', ctx);
      } else if (e.blocked) {
        text = line('block', e.v, ctx);
      } else {
        const k2 = key === 'paw' && e.s && e.s[e.a] && e.s[e.a].gorilla > 0 ? 'pawG' : key === 'drum' && e.d === 'koyun' && !e.sub ? 'drumK' : key; // (V5.7) 좌익: the bomb doesn't pass 코윤's defence
        text = e.proc ? line('worldProc', e.v, ctx) + ' (' + META[e.proc].kr + '에서 터짐 · 재사용 대기 없음)' : e.crit && e.mv === 'rope' ? line('rope', e.v, ctx) + ' 손키스에서 크리티컬이 터졌다!' : line(k2, e.v, ctx);
        if (e.weak) text += ' 급소 적중!';
        if (e.swish) text += ' 링도 안 건드린 클린슛! (×' + TUNE.threeMult + ')';
        if (e.talent) text += ' 재능 발휘! (×' + TUNE.talentMult + ')';
        if (e.swat) text += fmt(' 하지만 {D의} 블록슛에 걸려 피해가 ' + Math.round(TUNE.swatCut * 100) + '% 줄었다.', ctx);
        if (e.natural) text += fmt(' {D}, 대충 막았는데 막아졌다. 피해 ' + Math.round(TUNE.talentDefCut * 100) + '% 감소.', ctx);
        if (e.mirror) text += fmt(' 하지만 ' + (e.mirrorBy ? jo(names[e.mirrorBy], '의') + ' 거울이 대신 받아' : '{D의} 거울에 비쳐') + ' 피해가 ' + Math.round(TUNE.mirrorCut * (e.mirrorK || 1) * 100) + '% 줄고, ' + (e.mirrorSub ? '대하율' : '{A}') + '에게 ' + e.mirror + '의 피해가 되돌아갔다!' + (e.mirrorCe ? ' {D}, 인생 각을 건졌다. (주력 +' + e.mirrorCe + ')' : '') + (e.mirrorKo ? ' {A}, 자기 공격에 쓰러졌다!' : ''), ctx);
        if (e.copied) text += ' 방금 본 기술이라 더 잘 나왔다! (×' + TUNE.copycatMult + ')';
        if (e.study) text += ' (공부 +' + e.study + ')';
        if (e.drain) text += e.a === 'panda' ? fmt(' 먹방! {D의} 체력 ' + Math.round(TUNE.pandaEat * 100) + '%만큼 먹어 치워 {A}의 체력 +' + e.drain + '.', ctx) : e.mv === 'kiss' ? fmt(' 뽀뽀로 빨아들인 기운에 {A}의 체력 +' + e.drain + '.', ctx) : fmt(' 털어 온 간식으로 {A}의 체력 +' + e.drain + '.', ctx);
        if (e.wound) text += fmt(' {D}, 광대 드릴 상처: ' + e.wound + '턴 동안 받는 피해 +' + Math.round(TUNE.drillCut * 100) + '%.', ctx);
        if (e.mv === 'poke') text += ' (상대의 방어 무시)';
        if (e.mv === 'monster') text += ' (모든 피해 감소 무시)';
        if (e.twice) text += ' (힘힘힘: 상대 방어가 2배로 막았다)';
        if (e.ceGain) text += ' (속공 · 주력 +' + e.ceGain + ')';
        if (e.grazed) text += fmt(' {D이} 몸을 비틀어 직격만은 피했다!', ctx);
        if (e.selfDmg) text += fmt(' 폭발에 휘말려 {A}도 ' + e.selfDmg + '의 피해를 입었다!', ctx);
        if (e.sure && e.a !== 'gojo') text += ' 영역 안이라 반드시 맞는다.';
        if (e.mv === 'liftG' || e.mv === 'liftJ') text += ' (리프팅 ' + (e.mv === 'liftG' ? e.v % 6 : 10 + e.v % 91) + '개)';
        if (e.hook) text += fmt(' {D}에게 쌓인 독 ' + e.hook + '겹을 노렸다! (공격력 +' + Math.round(TUNE.hookPer * e.hook * 100) + '%)', ctx);
        if (e.poison) text += fmt(' {D}, 독 ' + e.poison + '겹. (자기 턴마다 독 1겹당 −' + TUNE.poisonDmg + ')', ctx);
        if (e.seize) text += fmt(' 재산몰수! {D의} 주력 −' + e.seize + ', 그만큼 {A이} 가져갔다.', ctx);
        if (e.aura !== undefined) text += ' 완벽한 패스를 받은 규언, AURA +' + TUNE.passAura + '. (지금 AURA ' + e.aura + ')';
        if (e.defCap) text += ' (방어력은 최대 ' + Math.round(TUNE.defCap * 100) + '%까지만 통한다)';
        if (e.crit) text += ' (크리티컬 · 방어 무시 · 주력 +' + TUNE.bfCe + ')';
        if (e.burn) text += fmt(e.mv === 'dribG' ? ' 같이 넘어진 {D}, 다음 행동은 기본 공격뿐이다!' : e.mv === 'nocare' ? ' 김이 샌 {D}, 다음 행동은 기본 공격뿐이다!' : e.mv === 'quiz' ? ' 머리가 하얘진 {D}, 다음 행동은 기본 공격뿐이다!' : e.mv === 'first' ? ' 멘탈이 나간 {D}, 다음 행동은 기본 공격뿐이다!' : ' 허둥대는 {D}, 다음 행동은 기본 공격뿐이다!', ctx);
        if (e.amp) text += e.crit ? ' 영역전연째로 꽂혀 방어를 ' + Math.round(TUNE.ampCut * 100) + '% 깎았다.' : ' (방어 −' + Math.round(TUNE.ampCut * 100) + '%)';
      }
      if (!e.blocked && !e.evaded) text += boostNote(e);
      if (e.fixed) text = fmt('{A}, 겨드랑이째로 {D을} 친다. 고정 ' + e.dmg + ' — 막기도, 피하기도, 대신 맞기도, 어떤 방어도 통하지 않는다.', ctx);
      if (e.back) text += fmt(e.d === 'nobara' && !e.sub ? ' 하지만 뾰족한 광대에 찔려 {A}도 ' + e.back + '의 피해를 입었다.' : ' 하지만 광대지옥 안이라 {A}도 ' + e.back + '의 피해를 입었다.', ctx);
      if (e.ampOn) text = '영역전연을 펼쳤다! ' + text;
      if (e.ampOff) text += ' 영역전연을 거두느라 피해는 절반. 다음 턴부터 기술을 쓸 수 있다.';
      if (e.mv === 'rope' && !e.broke) text += ' (남은 손키스 ' + e.left + ')';
      if (e.nailAdd) text += e.sub ? ' (' + shName(e.sub) + '에 광대 자국 +' + e.nailAdd + ' · 자국 ' + e.nailed + '개)' : ' (광대 자국 +' + e.nailAdd + ' · 자국 ' + e.nailed + '개)';
      if (e.mv === 'resonance') text += ' (광대 자국 ' + e.used + '개 · 방어 무시)';
      if (e.mv === 'drum' && e.pierceDef && !e.blocked && !e.evaded) text += ' (방패·방어 관통)';
      if (e.mv === 'world') text += ' (방어·회피 무시)';
      if (e.gap && !e.blocked && !e.evaded) text += ' 미세한 틈새를 찔렀다! (방어·방패·회피 무시)';
      if (e.mv === 'bolt' && !e.blocked) text += e.used ? ' (여드름 ' + e.used + '개 짜기 · +' + TUNE.boltPer * e.used + ')' : ' (짤 여드름 없음)';
      if (e.charge) text += fmt(' {D}에게 여드름 ' + e.charge + '개.', ctx);
      if (e.scald) text += fmt(' {D}에게 근육통 ' + e.scald + '턴 (매 턴 −' + TUNE.scaldDmg + ').', ctx);
      if (e.mv === 'curse') text += ' (뱃속 ' + e.left + ' · 뱉은 덩어리 ' + e.out + ')';
      if (e.mv === 'uzumaki') text += ' (덩어리 ' + e.used + '개 · +' + TUNE.uzuPer * e.used + ')';
      if (e.shield !== undefined) text += fmt(' 하지만 {D의} 뱃속 덩어리 하나가 튀어나와 막아 피해가 ' + Math.round(TUNE.getoCut * 100) + '% 줄었다. (뱃속 ' + e.shield + ')', ctx);
      if (e.unInf === 'spear' && !e.evaded) text += fmt(' {D의} 방패까지 훔쳐 갔다.', ctx);
      else if (e.unInf === 'breach' && !e.evaded) text += ' 방패를 훔쳐 간 빈자리로 파고든다.';
      if (e.ampBroken) text += fmt(' {D의} 영역전연도 찢겨 나갔다.', ctx);
      if (e.mv === 'copy') text += ' (' + META[e.src].kr + ' ×' + TUNE.copyMult + (e.capped ? ' · 최대 ' + TUNE.copyMax : '') + ')';
      if (e.counter) text = '브레인 악셀! ' + text;
      if (e.burnt) text = '허둥대느라 맨손으로 싸운다. ' + text;
      else if (e.bindAct) text = '고함에 눌려 기술을 쓸 수 없다. ' + text;
      if (e.stunned) text += fmt(e.mv === 'pcbang' ? ' {D}, PC방에 붙잡혀 다음 턴을 날린다!' : ' {D}, 1턴 정지!', ctx);
      if (e.rikaCe) text += ' (우유 기운 · 주력 +' + e.rikaCe + ')';
      if (e.mv === 'world' && !e.proc && e.left !== undefined) text += ' (남은 횟수 ' + e.left + ')';
      if (e.sub) {
        const nm = shName(e.sub);
        text += ' 익배 대신 ' + jo(nm, '이') + ' 맞았다.';
        text += e.subBroke ? ' ' + jo(nm, '이') + ' 쓰러졌다! 익배가 다시 앞으로 나선다. (가스라이팅은 이번 판에 다시 못 쓴다)' : ' (' + nm + ' 남은 체력 ' + e.subHp + ')';
      }
      if (e.mv === 'tool' && !e.broke) text += ' (남은 코딱지 ' + e.left + ')';
      if (e.broke) text += ' ' + jo(META[e.mv].ko, '은') + ' 이번 판에서는 더 쓸 수 없다.';
      if (e.shk && !e.crit) return { who: e.a, title: META.mahoraga.kr, line: text, amt: e.blocked ? '무효' : e.evaded ? '회피' : '−' + e.dmg, amtKind: e.blocked || e.evaded ? 'block' : '' };
      if (e.sub) return { who: e.a, title: META[key].kr + ' → ' + shName(e.sub), line: text, amt: '−' + e.dmg, amtKind: e.subBroke ? 'crit' : '' };
      return { who: e.a, title: e.amp && e.crit ? '크리티컬 · 영역전연' : e.crit && e.mv === 'rope' ? '크리티컬 · 손키스' : e.mv === 'copy' ? '따라 하기 · ' + META[e.src].kr : META[key].kr, line: text, amt: e.blocked ? '무효' : e.evaded ? '회피' : '−' + e.dmg, amtKind: e.blocked || e.evaded ? 'block' : '' };
    }
    case 'aoe': {
      const tot = e.hits.reduce((s, h) => s + h.dmg, 0), back = e.hits.reduce((s, h) => s + (h.back || 0), 0);
      const parts = e.hits.map(h => hitName(h) + (h.n ? ' 자국 ' + h.n + '개' : '') + (h.blocked ? ' 방패에 막힘' : h.evaded ? ' 회피' : ' −' + h.dmg + (h.stunned ? ' · 정지' : ''))).join(', ');
      return { who: e.a, title: (e.crit ? '크리티컬 · ' : '') + META[e.mv].kr, line: line(e.mv, e.v, ctx) + (e.crit ? ' 크리티컬이 터졌다!' : '') + ' (' + parts + ')' + (back ? fmt(' 광대지옥 안이라 {A}도 ' + back + '의 피해를 입었다.', ctx) : '') + (e.mv === 'horde' ? ' (뱃속 ' + e.left + ' · 뱉은 덩어리 ' + e.out + ')' : '') + splitNote(e) + (e.crit ? ' (크리티컬 존 진입)' : '') + shNote(e.sh) + (e.hits.some(h => h.sub) ? ' 익배를 노린 공격은 모두 대하율이 받아 냈다.' : ''), amt: '−' + tot, amtKind: e.crit ? 'crit' : '' };
    }
    case 'rct': {
      const nm = rctName(e.a);
      if (e.d && e.d !== e.a) return { who: e.a, title: nm, line: fmt('{A}, ' + jo(nm, '으로') + ' {D의} 상처를 메워 준다.', ctx), amt: '+' + e.heal, amtKind: 'heal' };
      const RCT_LINE = { nanami: '{A}, 콤팩트를 꺼내 화장을 고친다. 무너진 얼굴이 되살아난다.', panda: '{A}, 치킨 한 마리를 뼈째 먹어 치운다. 살이 차오른다.', koyun: '{A}, 왼손으로 해독제를 들이켠다. 독기가 빠지며 상처가 아문다.', jogo: '{A}, 프로틴을 원샷한다. 찢어진 근육이 더 크게 붙는다.', yuta: '{A}, 우유를 벌컥벌컥 마신다. 상처가 빠르게 아문다.', gojo: '{A}, 황금 사과를 와작 베어 문다. 체력이 차오른다.', sukuna: '{A}, 음식물 쓰레기를 맛있게 먹어 치운다. 이상하게 상처가 아문다.', chaeho: '“이게 왜 되지?” {A}, 대충 문질렀을 뿐인데 상처가 나았다.' };
      return { who: e.a, title: nm, line: RCT_LINE[e.a] ? fmt(RCT_LINE[e.a], ctx) : line('rct', e.v, ctx), amt: '+' + e.heal, amtKind: 'heal' };
    }
    case 'stun':
      return { who: e.a, title: '행동 불가', line: line(e.by === 'void' ? 'stun' : e.by === 'speech' ? 'stunSpeech' : e.by === 'collapse' ? 'stunCollapse' : e.by === 'blackflash' ? 'stunBf' : e.by === 'resonance' ? 'stunRes' : e.by === 'pcbang' ? 'stunPcbang' : e.by === 'belly' ? 'stunBelly' : e.by === 'cross' ? 'stunCross' : e.by === 'flash' ? 'stunFlash' : e.by === 'bolt' ? 'stunBolt' : e.by === 'erupt' ? 'stunErupt' : e.by === 'heel' ? 'stunHeel' : e.by === 'twirl' ? 'stunTwirl' : e.by === 'rise' ? 'stunRise' : e.by === 'shootJ' ? 'stunShoot' : e.by === 'ramja' ? 'stunRamja' : 'stunTool', e.v, ctx) };
    case 'summon':
      return { who: e.a, title: '가스라이팅 · ' + SH_NAME.mahoraga.full, line: line('sum_mahoraga', 0, ctx) + (e.turns < 99 ? ' (' + e.turns + '턴 동안 최홍림이 대신 싸운다 · 익배는 공격받지 않는다 · 한 판에 한 번)' : ' (한 판에 한 번)'), amt: 'HP ' + e.hp, amtKind: 'crit' };
    case 'combo':
      return { who: e.a, title: '도둑 체질 · 연타', line: fmt('눈으로 좇을 수 없는 손놀림. {A}, 같은 공격을 한 번 더 꽂는다!', ctx), amt: '연타', amtKind: 'crit' };
    case 'rest':
      return { who: e.a, title: '자연회복 · 휴식', line: fmt('{A}, 공격을 멈추고 숨을 고른다. 다음 턴에 몸이 회복된다.', ctx), amt: '휴식', amtKind: 'block' };
    case 'restHeal':
      return { who: e.a, title: '자연회복', line: fmt('한 턴 쉬어 간 {A의} 상처가 아물었다.', ctx), amt: '+' + e.heal, amtKind: 'heal' };
    case 'trance':
      return { who: e.a, title: '뒤로 빠짐', line: line('trance', e.v, ctx) };
    case 'gaslightEnd':
      return { who: e.a, title: '최홍림 정신 차림', line: line('gaslightEnd', 0, ctx) + ' (가스라이팅은 이번 판에 다시 못 쓴다)' };
    case 'wake':
      return { who: e.a, title: '익배 복귀', line: line('wake', 0, ctx), amt: '복귀', amtKind: 'heal' };
    case 'domain':
      return { who: e.a, title: DOM[e.a].kr, line: DOM[e.a].open };
    case 'clash': // (V66) both domains rise at once; (V89) 즉시 판정 — the odds settle it on the spot (clashWin)
      return { who: e.a, title: '영역 대결', line: fmt('두 영역이 정면으로 부딪친다! {A의} 영역과 받아친 {B의} 영역, 승부는 한순간에 갈린다. (이길 확률 {A} ' + e.p + '% : {B} ' + (100 - e.p) + '%)', ctx) };
    case 'clashWin':
      return { who: e.w, title: '영역 대결 승리', line: fmt('{A의} 영역이 {D의} 영역을 깨부쉈다! {D}, 주력만 쓰고 영역은 열리지 않았다. 이긴 영역만 펼쳐진다.', { A: e.w, D: e.l }), amt: '승리', amtKind: 'crit' };
    case 'void': {
      const tot = e.hits.reduce((s, h) => s + (h.dmg || 0), 0), who = e.hits.filter(h => !h.sub).map(h => names[h.d]).join(', ');
      const simple = e.hits.filter(h => h.simple).map(h => names[h.d]);
      const mg = e.hits.some(h => h.sub) ? ' 최홍림이 익배 대신 깔렸다.' : '';
      return { who: e.a, title: '모루 지옥', line: (who ? '모루가 ' + who + ' 위로 떨어져 납작하게 깔아뭉갠다.' + (e.stun ? ' 행동 불가 ' + e.stun + '턴, 영역 안에서의 공격은 반드시 맞는다.' : '') : '모루가 쏟아져 내린다.') + mg + ' ' + domNote(e, ctx) + (simple.length ? ' ' + jo(simple.join(', '), '은') + ' 간이영역으로 영역 피해를 ' + Math.round((1 - TUNE.simpleDmg) * 100) + '% 줄였다.' : '') + (e.ignored ? ' ' + jo(listNames(e.ignored), '은') + ' 주력이 없어 영역이 찾지 못했다.' : '') + splitNote(e) + shNote(e.sh), amt: '−' + tot };
    }
    case 'shrine': case 'swords': case 'garden': case 'volcano': case 'court': case 'toilet': case 'hell': case 'social': {
      const tot = e.hits.reduce((s, h) => s + (h.dmg || 0), 0), who = e.hits.map(hitName).join(', ');
      const title = { shrine: '쓰레기장', swords: '소인국', volcano: '헬스장', court: '농구 코트', garden: '밤샘 피시방', toilet: '오줌받아라', hell: '광대지옥' }[e.t];
      const lead = { shrine: '쏟아지는 쓰레기가 ', swords: '소인국의 거인 홍림이 ', volcano: '날아드는 아령과 원판이 ', court: '사방의 골대에서 튀어나온 농구공이 ', garden: '날아드는 키보드와 컵라면이 ', toilet: '하늘에서 쏟아지는 오줌이 ', hell: '바닥에서 솟은 거대한 광대뼈가 ' }[e.t];
      let extra = {
        swords: ' 영역이 열린 동안 홍림 방어력 +' + Math.round(TUNE.swordSelfDef * 100) + '%, 공격력 +' + Math.round(TUNE.swordSelfAtk * 100) + '%.',
        garden: ' 영역이 열린 동안 밤을 새운 적은 주력이 ' + TUNE.gardenCost + '배로 든다.',
        toilet: fmt(' 영역이 열린 동안 {A}, 공격하기 전마다 오줌을 발사한다. 맞을 때마다 공격력 −' + Math.round(TUNE.peeAtk * 100) + '%, 방어력 −' + Math.round(TUNE.peeDef * 100) + '%가 함께 쌓이고 (최대 ' + TUNE.peeMax + '겹), 젖은 동안은 체력을 회복할 수 없다.', ctx),
        hell: ' 영역이 열린 동안 적은 준 피해의 ' + Math.round(TUNE.hellBack * 100) + '%를 자기가 입는다.'
      }[e.t] || '';
      if (!e.turns) extra = '';
      return { who: e.a, title, line: (who ? lead + jo(who, '을') + ' 덮친다.' : '영역이 펼쳐진다.') + extra + ' ' + domNote(e, ctx) + (e.hits.some(h => h.simple) ? ' ' + jo(e.hits.filter(h => h.simple).map(h => names[h.d]).join(', '), '은') + ' 간이영역으로 영역 피해를 ' + Math.round((1 - TUNE.simpleDmg) * 100) + '% 줄였다.' : '') + (e.ignored ? ' ' + jo(listNames(e.ignored), '은') + ' 주력이 없어 영역이 찾지 못했다.' : '') + splitNote(e) + shNote(e.sh), amt: '−' + tot };
    }
    case 'domEnd':
      return { who: e.a, title: '영역 해제', line: fmt('{A의} 영역이 닫혔다. ', ctx) + DOM[e.a].end + (e.simple ? ' ' + jo(listNames(e.simple), '의') + ' 간이영역도 바로 풀렸다.' : '') };
    case 'dress': { // (V66) 야동, a stage further every few turns
      const lv = e.lvl, k = Math.round(TUNE.dressAtk * lv * 100), d = Math.round(TUNE.dressDef * lv * 100);
      const DRESS_LINE = ['', '{A}, 볼에 몰래 블러셔를 칠했다.', '{A}, 긴 가발을 쓰고 리본을 달았다. 거울 속 자기가 마음에 든다.', '{A}, 드레스를 입었다! 이제 누가 봐도 여장이다.', '{A의} 몸이 조금씩 부풀기 시작한다. 드레스가 터질 것 같다.', '{A의} 눈이 번뜩인다. 더 이상 사람 같지 않다.', '머리에 뿔이 돋았다. {A}, 완전한 여장괴물이 됐다!'];
      return { who: e.a, title: lv >= TUNE.dressMax ? '여장괴물 완성' : '여장 ' + lv + '단계', line: fmt(DRESS_LINE[Math.min(lv, 6)] || DRESS_LINE[6], ctx) + ' (공격력 +' + k + '% · 방어력 +' + d + '%' + (lv === TUNE.monsterAt ? ' · 여장괴물 강림 사용 가능' : '') + (lv >= TUNE.dressMax && TUNE.dressHeal ? ' · 매 턴 체력 +' + TUNE.dressHeal : '') + ')', amt: '여장', amtKind: lv >= TUNE.dressMax ? 'crit' : 'heal' };
    }
    case 'pee': { // (V66) 오줌받아라: before each blow of hers while her domain is open
      const k = e.k === 'both' ? '공격력 −' + Math.round(TUNE.peeAtk * 100) + '% · 방어력 −' + Math.round(TUNE.peeDef * 100) + '% 한 겹 더 (젖은 동안 회복 불가)' : (e.k === 'atk' ? '공격력' : '방어력') + ' −' + Math.round((e.k === 'atk' ? TUNE.peeAtk : TUNE.peeDef) * 100) + '% 한 겹 더';
      return { who: e.a, title: '오줌받아라', line: fmt('“오줌받아라~” {A}, 공격하기 전에 {D}에게 오줌을 발사한다! {D}, ' + k + '. (지금 ' + (e.atk ? '공격력 −' + Math.round(TUNE.peeAtk * e.atk * 100) + '%' : '') + (e.atk && e.def ? ' · ' : '') + (e.def ? '방어력 −' + Math.round(TUNE.peeDef * e.def * 100) + '%' : '') + ')', ctx), amt: '젖음', amtKind: 'block' };
    }
    case 'evolve': {
      const lv = e.lvl;
      const tail = lv === TUNE.evoWorldAt ? ' 이제 매 턴 체력 +' + TUNE.evoRegen + ', 주력 +' + TUNE.evoCeRegen + '. 「한 달 안 씻은 몸」이 열렸다! (1번)' : lv === TUNE.evoMax ? ' 숙성 완성. 「한 달 안 씻은 몸」 1번 더.' : '';
      return { who: e.a, title: '숙성 ' + lv + '단계', line: fmt('씻지 않은 날이 쌓일수록 {A의} 냄새가 진해진다. 숙성 ' + lv + '/' + TUNE.evoMax + ' — 공격력 +' + Math.round(TUNE.evoAtk * lv * 100) + '%, 방어력 +' + Math.round(TUNE.evoDef * lv * 100) + '%.', ctx) + tail, amt: '숙성', amtKind: 'heal' };
    }
    case 'regen':
      if (e.why === 'monster') return { who: e.a, title: '여장괴물 · 재생', line: fmt('완전한 여장괴물이 된 {A}, 상처가 저절로 아문다.', ctx), amt: '+' + e.heal, amtKind: 'heal' };
      return { who: e.a, title: '숙성 · 재생', line: '숙성된 몸이 저절로 아문다. 세균도 친구다.', amt: '+' + e.heal, amtKind: 'heal' };
    case 'filter':
      return { who: e.a, title: '보정 필터', line: fmt('{A}, 셀카에 보정 필터를 씌운다. 상처가 감쪽같이 사라졌다. (한 판에 한 번)', ctx), amt: '+' + e.heal, amtKind: 'heal' };
    case 'eyesOff':
      return { who: e.a, title: '서바이벌 모드', line: fmt('체력이 ' + TUNE.eyesLostAt + ' 이하로 떨어졌다. {A의} 크리에이티브 모드가 풀려 서바이벌 모드가 된다. 재료가 원래대로 든다.', ctx) };
    case 'rika':
      return { who: e.a, title: '우유 원샷', line: fmt('“키 크는 우유다!” {A}, 우유를 원샷하자 몸이 쑥쑥 자라 거인이 됐다! ' + TUNE.rikaTurns + '턴 동안 공격력 +' + Math.round((TUNE.rikaDmg - 1) * 100) + '%, 방어력 +' + Math.round(TUNE.rikaDef * 100) + '%, 기본 공격마다 주력 +' + TUNE.rikaStrikeCe + '. 163의 분노가 열린다. (주력 +' + (e.ce || TUNE.rikaCe) + ')', ctx) };
    case 'simple':
      return { who: e.a, title: '간이영역', line: fmt('{A}, 발밑에 원을 그어 간이영역을 펼쳤다. {B의} 영역 피해를 줄인다. (주력 −' + TUNE.simpleCost + ' · 영역 피해 −' + Math.round((1 - TUNE.simpleDmg) * 100) + '%)', { A: e.a, B: e.vs }) };
    case 'rikaEnd':
      return { who: e.a, title: '우유 효과 끝', line: '우유 효과가 끝나 원래 키로 돌아왔다. (다시 마실 수 있을 때까지 ' + (e.cd || TUNE.rikaCd) + '턴)' };
    case 'overtime':
      return { who: e.a, title: '풀메이크업 변신', line: fmt((e.early ? '“이 꼴로는 못 끝내.” 궁지에 몰린 {A}, 그 자리에서 ' : '“잠깐만, 화장 좀 고칠게.” {A}, ') + '가발을 쓰고 드레스를 입고 풀메이크업을 끝냈다! (피해 ' + TUNE.overtimeDmg + '배, 받는 피해 −' + Math.round(TUNE.nanamiArmor * 100) + '%, 주력 회복 +' + TUNE.overtimeRegen + ')', ctx) };
    case 'study':
      return { who: e.a, title: '공부 ' + e.lvl + '단계', line: fmt(e.lvl >= TUNE.studyMax ? '{A}, 공부를 끝까지 마쳤다. 이제 모르는 게 없다. (공격력 +' + Math.round(TUNE.studyAtk * e.lvl * 1000) / 10 + '% · 방어력 +' + Math.round(Math.min(0.9, TUNE.studyDef * e.lvl) * 1000) / 10 + '%)' : '{A}, 공부가 쌓일수록 강해진다. 공부 ' + e.lvl + '/' + TUNE.studyMax + ' — 공격력 +' + Math.round(TUNE.studyAtk * e.lvl * 1000) / 10 + '%, 방어력 +' + Math.round(Math.min(0.9, TUNE.studyDef * e.lvl) * 1000) / 10 + '%.', ctx), amt: '공부', amtKind: 'heal' };
    case 'mirror':
      return { who: e.a, title: '거울 셀카', line: fmt('{A}, 거울을 세워 두고 셀카를 찍으며 셀카봉을 휘두른다. 다음에 날아오는 공격은 거울에 비쳐 피해가 ' + Math.round(TUNE.mirrorCut * 100) + '% 줄고, 기술이면 ' + Math.round(TUNE.mirrorBack * 100) + '%, 기본 공격이면 ' + Math.round(TUNE.mirrorBackBasic * 100) + '%가 되돌아간다. (최대 ' + e.turns + '턴)', ctx), amt: '거울', amtKind: 'block' };
    case 'mirrorEnd':
      return { who: e.a, title: '거울 치움', line: fmt('아무도 거울에 비치지 않았다. {A}, 거울을 접는다.', ctx) };
    case 'lucky':
      return { who: e.a, title: '광대 리바운드', line: fmt('튕겨 나온 광대로 {A}, 한 번 더 들이받는다! (이번 발동 확률 ' + e.p + '% · 주력 +' + e.ce + ')', ctx), amt: '+1회', amtKind: 'crit' };
    case 'tired':
      return { who: e.a, title: '체력 바닥', line: fmt(TUNE.tiredAt + '턴이 지났다. 도둑질도 체력이다. {A}, 숨이 차오른다. (이제부터 자기 턴마다 체력 −' + TUNE.tiredDmg + ')', ctx) };
    case 'scald':
      return { who: e.a, title: '근육통', line: fmt('주환에게 맞은 자리가 아직 욱신거린다. {A}, 근육통에 몸을 떤다.' + (e.left ? ' (남은 근육통 ' + e.left + '턴)' : ' 근육통이 가라앉는다.'), ctx), amt: '−' + e.dmg };
    case 'bleed':
      return { who: e.a, title: '체력 바닥', line: fmt('지친 {A}, 다리가 후들거린다. 체력이 빠져나간다.', ctx), amt: '−' + e.dmg };
    case 'guts':
      return { who: e.a, title: '단단한 광대', line: fmt('“내 광대는 안 부러져.” 쓰러질 만큼 맞고도 {A은} 광대로 버텨 냈다. 체력 ' + jo(String(TUNE.gutsHp), '으로') + ' 다시 일어선다. (주력 +' + e.ce + ')', ctx), amt: 'HP ' + TUNE.gutsHp, amtKind: 'heal' };
    case 'core':
      return { who: e.a, title: '폭식 모드', line: fmt('“잠깐 먹고 올게.” {A}, 보이는 걸 다 먹어 치운다. 배가 빵빵해지고 팔뚝이 부풀어 오른다. 폭식 모드! (' + (e.turns + 1) + '턴 동안 주는 피해 ×' + TUNE.gorillaDmg + ', 받는 피해 감소 없음, 드럼통 폭탄 사용 가능)', ctx), amt: '폭식', amtKind: 'crit' };
    case 'coreBack':
      return { who: e.a, title: '소화 완료', line: fmt('{A}, 트림을 하고 원래대로 돌아온다. (폭식 모드 재사용까지 ' + e.cd + '턴)', ctx) };
    case 'spare':
      return { who: e.a, title: '야식 부활', line: fmt('쓰러진 {A}, 숨겨 둔 야식 냄새를 맡고 벌떡 일어난다. 체력 ' + e.hp + '으로 다시 싸운다!' + (e.left ? ' (남은 야식 ' + e.left + ')' : ''), ctx), amt: 'HP ' + e.hp, amtKind: 'heal' };
    case 'amber':
      return { who: e.a, title: '사춘기 대폭발', line: fmt((e.passive ? '체력이 ' + Math.round(TUNE.amberAt * 100) + '% 아래로 떨어지자 참아 온 사춘기가 저절로 터진다! ' : '') + '{A}, 단 한 번뿐인 사춘기를 터뜨린다. 온몸의 여드름이 한꺼번에 폭발한다! (' + e.turns + '턴 동안 한 턴에 ' + TUNE.amberActs + '번 행동, 주력 ' + Math.round((1 - TUNE.amberRate) * 100) + '% 절약, 행동 불가 무시 · 체력 +' + e.heal + ') 끝나면 몸이 버티지 못한다.', ctx), amt: '폭발', amtKind: 'crit' };
    case 'again':
      return { who: e.a, title: '사춘기 대폭발 · 연속 행동', line: fmt('호르몬이 폭주하는 {A의} 몸은 멈출 틈이 없다. 한 번 더 움직인다!', ctx), amt: '×2', amtKind: 'crit' };
    case 'amberEnd':
      return { who: e.a, title: '대폭발 끝', line: fmt('여드름이 다 터졌다. 한계를 넘어선 {A의} 몸이 무너져 내린다.', ctx), amt: '붕괴', amtKind: 'crit' };
    case 'shrug':
      return { who: e.a, title: '사춘기 대폭발', line: fmt('호르몬이 폭주하는 {A의} 몸은 멈추지 않는다. 묶임도 정지도 그대로 털어 낸다.', ctx) };
    case 'liz':
      return { who: e.a, title: '예성이 리즈시절', line: fmt('“내가 왕년에는…” {A}, 리즈시절로 돌아가 상대를 마구 때린다! 이번 턴 공격은 ' + TUNE.lizMult + '배.', ctx), amt: '×' + TUNE.lizMult, amtKind: 'crit' };
    case 'pcroom':
      return { who: e.a, title: 'PC방 도피', line: fmt('정신이 나간 {A}, 그대로 PC방으로 도망쳤다. ' + e.turns + '턴 동안 받는 피해 −' + Math.round(TUNE.pcroomCut * 100) + '%.', ctx), amt: 'PC방', amtKind: 'block' };
    case 'spirit':
      return { who: e.a, title: '꿀꺽', line: fmt('{A}, 주변에 굴러다니는 걸 하나 꿀꺽 삼킨다. (뱃속 ' + e.stock + (e.heal ? ' · 소화 체력 +' + e.heal : '') + ')', ctx), amt: e.heal ? '+' + e.heal : '+1', amtKind: 'heal' };
    case 'outEnd':
      return { who: e.a, title: '덩어리 회수', line: fmt('뱉어 놨던 덩어리를 {A}, 다시 주워 먹는다. (뱃속 ' + e.stock + ')', ctx) };
    case 'brain': // (V77) 코윤 read the technique: it never happens
      return { who: e.a, title: '브레인 악셀', line: fmt('{A}, {D의} 「' + META[e.mv].ko + '」을 미리 읽었다! 기술은 나오지 않고 (주력은 그대로 쓰였다), 코윤의 왼손이 바로 받아친다.', ctx), amt: '읽음', amtKind: 'block' };
    case 'poison':
      return { who: e.a, title: '독', line: fmt('코윤의 독이 {A의} 몸에 퍼진다.' + (e.left ? ' (남은 독 ' + e.left + '겹)' : ' 독이 다 빠졌다.'), ctx), amt: '−' + e.dmg };
    case 'aura': { // (V77) 규언's turn: AURA up or down
      const pct = Math.round(e.aura * TUNE.auraK * 100);
      return { who: e.a, title: 'AURA ' + (e.n >= 0 ? '+' : '−') + Math.abs(e.n), line: (e.n >= 0 ? '규언, 눈을 감고 AURA를 느낀다. 뭔가 차오른다.' : '규언, AURA를 느끼려다 현타가 온다. AURA가 빠져나간다.') + ' (AURA ' + e.aura + ' · 규언의 공격력·방어력 ' + (pct >= 0 ? '+' : '−') + Math.abs(pct) + '%)', amt: (e.n >= 0 ? '+' : '−') + Math.abs(e.n), amtKind: e.n >= 0 ? 'crit' : 'block' };
    }
    case 'auraInf':
      return { who: e.a, title: 'AURA +무한', line: '규언의 AURA가 ' + TUNE.auraInf + '을 넘었다. AURA +무한! 이제부터 규언은 공격력 +' + Math.round(TUNE.auraInfAtk * 100) + '%, 방어력 +' + Math.round(TUNE.auraInfDef * 100) + '%. 더는 AURA가 줄지 않는다.', amt: '∞', amtKind: 'crit' };
    case 'hype':
      return { who: e.a, title: '신남', line: '골 넣는 상상만으로 재원이 신났다! ' + e.turns + '턴 동안 재원의 공격력 +' + Math.round(TUNE.hypeAtk * 100) + '%, 방어력 +' + Math.round(TUNE.hypeDef * 100) + '%.', amt: '↑', amtKind: 'crit' };
    case 'duoDown':
      return { who: e.a, title: DUO_NAME[e.body] + ' 쓰러짐', line: DUO_NAME[e.body] + ', 쓰러졌다. 이제 ' + DUO_NAME[e.body === 'g' ? 'j' : 'g'] + ' 혼자 싸운다. (재규는 둘 다 쓰러져야 진다)', amt: '교체', amtKind: 'crit' };
    case 'swap':
      return e.why === 'down' ? { who: null, title: '', line: '' } : { who: null, title: '', line: '' }; // the swap itself shows on the stage (no caption)
    case 'ko':
      return { who: e.a, title: '전투 불능', line: fmt('{A}, 쓰러졌다.', ctx) + (e.simple ? ' 영역이 사라지면서 ' + jo(listNames(e.simple), '의') + ' 간이영역도 풀렸다.' : '') };
    case 'end': {
      // both sides fell to the same blow (a mirror sending it back, 폭탄 블록's blast, a shout too loud): it counts for whoever threw it
      const both = e.fin !== 'decision' && e.s && !Object.keys(e.s).some(id => e.s[id].team === e.w && e.s[id].hp > 0);
      return {
        who: 'T' + e.w, title: fmt('{W} 승리', ctx),
        line: e.fin === 'decision' ? (e.s && !Object.keys(e.s).some(id => e.s[id].hp > 0) ? '양쪽이 한꺼번에 쓰러져서, 판정으로 마지막에 공격한 쪽의 승리로 쳤다. (' + e.turns + '턴)' : e.turns + '턴 동안 결판이 나지 않아 남은 체력으로 판정했다.') : '결정타는 ' + (e.by ? names[e.by] + '의 ' : '') + FIN[e.fin] + '. ' + e.turns + '턴 만에 끝났다.' + (both ? ' 양쪽이 같은 공격에 함께 쓰러져서, 그 공격을 한 쪽의 승리로 쳤다.' : '')
      };
    }
  }
  return { who: null, title: '', line: '' };
}
