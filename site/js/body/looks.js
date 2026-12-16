'use strict';
/* ---------- who looks like what (from each fighter's photo and concept) ---------- */
const SPEC = {
  // 한길 (블록 게임; V77 photo): a black stretch headband over his hair, thin round black glasses, a black tee, a block of pixels for a backpack
  gojo: { stance: 'stanceG', win: 'winG', skin: 0xf0ceb8, hair: 0x1c1a1e, hairStyle: 'headband', band: 0x1a1e2c, glasses: 'round', frame: 0x2a2a2e,
    eye: 0x7fe6ff, iris: '#4fc3ff', irisDark: '#1a5fb0', lids: 0.32, mouth: 'smirk',
    top: 'tshirt', coat: 0x1c1c21, coat2: 0x131316, trim: 0x1c1c21, pants: 0x2a2d36, shoe: 0x16171c, blockPack: true },
  // 하율 (냄새·더러움): long unbrushed hair, a pale hoodie covered in stains, black nails
  sukuna: { stance: 'stanceS', win: 'winS', skin: 0xe8bf9f, hair: 0x2b1f1a, hairStyle: 'shaggy', glasses: 'round', frame: 0x9a9aa6,
    eye: 0xff2c3c, iris: '#ff4256', irisDark: '#7a0a1a', lids: 0.18, mouth: 'grin', marks: 'dirt',
    top: 'hoodie', coat: 0xdcd6e6, coat2: 0xc6bfd4, trim: 0xf2f0f6, pants: 0x3a3a44, shoe: 0x2e2a24, claws: true, arms4: true,
    stain: 0x4f4a22, stains: [['c', 0.085, 0.2, 0.036], ['c', -0.1, 0.12, 0.028], ['s', 0.05, 0.11, 0.04], ['s', -0.075, 0.2, 0.022], ['c', -0.025, 0.28, 0.02], ['s', 0.1, 0.24, 0.018]] },
  // 홍림 (작은 키, 우유): the school polo with the checked collar, a backpack with milk in the side pocket
  yuta: { stance: 'stanceY', win: 'winY', skin: 0xf1d2bc, hair: 0x17141e, hairStyle: 'messy', glasses: 'round', frame: 0x3a3640,
    eye: 0xc49bff, iris: '#8a66e0', irisDark: '#2b1d55', lids: 0.22, mouth: 'smile',
    top: 'polo', coat: 0xf4f4f2, coat2: 0x1e2440, trim: 0xdedee8, pants: 0x18181e, shoe: 0x0e0e12, pack: 0x1b1b20, milk: true,
    build: { h: 0.86 } }, // 홍림 is the small one (우유 원샷 makes him a giant for a while)
  // 야동 (화장): an open white jacket over a black tee, round glasses, one strand of hair sticking up, a lipstick in hand;
  // 풀메이크업 변신 adds a long wig, a dress and blush (makeover: built hidden, Fighter.setMakeover)
  nanami: { stance: 'stanceN', win: 'winN', skin: 0xecc7a8, hair: 0x141418, hairStyle: 'neat', ahoge: true, glasses: 'round', frame: 0xb8a070,
    eye: 0xffe27a, iris: '#6a5644', irisDark: '#221810', lids: 0.38, mouth: 'flat', brows: 'stern',
    top: 'jacket', coat: 0xf4f4f2, coat2: 0x17171b, trim: 0x17171b, pants: 0x17171b, shoe: 0x111114, prop: 'lipstick',
    makeover: { wig: 0x8a5a3a, dress: 0xe0508a, dress2: 0xf7a8c8, ribbon: 0xffffff, blush: 0xff8aa8 } },
  // 제웅 (광대뼈): a black tee, and cheekbones that stick out
  nobara: { stance: 'stanceB', win: 'winB', skin: 0xf3d4c0, hair: 0x141416, hairStyle: 'messy', glasses: null,
    eye: 0x9fe8ff, iris: '#7a4a26', irisDark: '#2a160a', lids: 0.26, mouth: 'smile', marks: 'cheek', cheekbones: true,
    top: 'tshirt', coat: 0x1e1e23, coat2: 0x141418, trim: 0x2a2a30, pants: 0x34343c, shoe: 0x1a1a1e,
    build: { h: 0.96 } },
  // 대도 (대장도둑): a black zip-up jacket as in his photo, light trousers, a loot sack over his shoulder
  toji: { stance: 'stanceT', win: 'winT', skin: 0xe4bb9a, hair: 0x101013, hairStyle: 'crop', glasses: null,
    eye: 0xa4efbf, iris: '#4d5a4d', irisDark: '#141a14', lids: 0.34, mouth: 'smirk',
    top: 'hoodie', zip: true, coat: 0x17181c, coat2: 0x101114, trim: 0x2c2e34, pants: 0xe4ddcc, shoe: 0x1a1a1e, sack: 0x9b7a4c,
    build: { h: 1.04, sh: 1.17, arm: 1.32, leg: 1.14 } },
  // 익배 (가스라이팅): the navy school tee with his name tag, straight bangs, a spiral medallion
  megumi: { stance: 'stanceM', win: 'winM', skin: 0xf0cdb4, hair: 0x111116, hairStyle: 'bowl', hairLen: 1, glasses: 'round', frame: 0x2a2a30,
    eye: 0x9be8ee, iris: '#46607a', irisDark: '#141c26', lids: 0.28, mouth: 'smile',
    top: 'tshirt', coat: 0x1d2238, coat2: 0x151a2c, trim: 0xe8e8ee, pants: 0x1a1f33, shoe: 0x0e0e12, nameTag: '익배', pendant: true },
  // 조바오 (뚱뚱함, 푸바오): the friend's own head on a round panda suit (black limbs, white belly, sky-blue cuffs, a yellow armband)
  panda: { stance: 'stanceP', win: 'winP', skin: 0xf6e0cc, hair: 0x141416, hairStyle: 'buzz', glasses: 'round', frame: 0xc9a65a,
    eye: 0xffb3d1, iris: '#4a3a30', irisDark: '#1a120c', lids: 0.5, mouth: 'grin', body: 'panda',
    fur: 0x1e1f26, fur2: 0x15161b, belly: 0xf1efe9, belly2: 0xd8d5ce, cuff: 0x6fd0f5, band: 0xf2c230, claw: 0x0c0c10,
    build: { h: 1.0, sh: 1.28, arm: 1.5, leg: 1.45 } },
  // 예성 (여드름, 사춘기; V77 photo): big wavy brown-black hair, thin round metal glasses, a gaming headset, the white school polo
  kashimo: { stance: 'stanceK', win: 'winK', skin: 0xf2cfc0, hair: 0x2e1f1c, hairStyle: 'gojo', glasses: 'round', frame: 0xb0a898, headset: true,
    eye: 0x7fe8ff, iris: '#3c3a40', irisDark: '#141418', lids: 0.42, mouth: 'flat', brows: 'stern', marks: 'acne',
    top: 'polo', coat: 0xf2f2f0, coat2: 0x23263a, trim: 0xdedee8, pants: 0x2c3448, shoe: 0xe6e6ea },
  // 동연 (조바오 상위 호환): the school polo, a backpack, a mushroom cut, a round belly, and a little crown
  geto: { stance: 'stanceGe', win: 'winGe', skin: 0xe0af96, hair: 0x141216, hairStyle: 'bowl', glasses: null,
    eye: 0xffa65a, iris: '#3a2a20', irisDark: '#120c08', lids: 0.36, mouth: 'flat',
    top: 'polo', coat: 0xf4f4f2, coat2: 0x1e2440, trim: 0xdedee8, pants: 0x1c1c22, shoe: 0x111114, pack: 0x18181c, crown: true,
    fat: true, // 동연: a big round belly
    build: { h: 1.04, sh: 1.3, arm: 1.3, leg: 1.22 } },
  // 주환 (근육맨): a tight black tee, joggers, a lifting belt and wristbands
  jogo: { stance: 'stanceJ', win: 'winJ', skin: 0xd9a77e, hair: 0x111114, hairStyle: 'messy', glasses: 'round', frame: 0x2a2a2e,
    eye: 0xff6a1f, iris: '#3a2a20', irisDark: '#120c08', lids: 0.3, mouth: 'grin',
    top: 'tshirt', coat: 0x18181c, coat2: 0x101013, trim: 0x18181c, pants: 0x4a4b53, shoe: 0xe6e6ea, baggy: true, liftBelt: 0x6e4424, wristbands: 0xf2f2f2,
    build: { h: 1.06, sh: 1.36, arm: 1.6, leg: 1.22 } }, // 주환: 근육맨
  // 형진 (공부): a black zip-up with white stripes down the sleeves as in his photo, round glasses, straight bangs, a school backpack
  hyungjin: { stance: 'stanceHj', win: 'winHj', skin: 0xeccab0, hair: 0x121216, hairStyle: 'bowl', glasses: 'round', frame: 0xc8ccd4,
    eye: 0x4f9dde, iris: '#3a2c24', irisDark: '#120c08', lids: 0.3, mouth: 'smile',
    top: 'hoodie', zip: true, coat: 0x18181c, coat2: 0x111114, trim: 0xf2f2f2, stripes: 0xf2f2f2, pants: 0x2a2d36, shoe: 0x111114, pack: 0x2c3a5a, prop: 'pencil' },
  // 호창 (농구): a black sleeveless top as in his photo (no logo), basketball shorts and high-tops, a ball in hand
  hochang: { stance: 'stanceHc', win: 'winHc', skin: 0xe2b896, hair: 0x101013, hairStyle: 'messy', glasses: null,
    eye: 0x7ac943, iris: '#3a2a20', irisDark: '#120c08', lids: 0.32, mouth: 'smirk',
    top: 'tshirt', sleeveless: true, coat: 0x17171b, coat2: 0x101013, trim: 0x17171b, pants: 0x1e2230, shoe: 0xf2f2f2, shorts: true, prop: 'ball',
    build: { h: 1.08, sh: 1.08, arm: 1.05, leg: 1.12 } },
  // 홍찬 (거울 셀카): an open black short-sleeved shirt over a white tee, light jeans, a mushroom cut over his eyes, a selfie stick
  hongchan: { stance: 'stanceHn', win: 'winHn', skin: 0xeccab0, hair: 0x0e0e12, hairStyle: 'bowl', hairLen: 1, glasses: null,
    eye: 0xe05ad8, iris: '#2a2024', irisDark: '#0e0a0c', lids: 0.4, mouth: 'flat',
    top: 'jacket', coat: 0x1c1d22, coat2: 0xf4f4f2, trim: 0x2a2c34, pants: 0x9cb4d4, shoe: 0xf2f2f2, prop: 'selfie' },
  // 채호 (재능충): a grey zip hoodie over a checked school shirt, round glasses, a big fluffy mushroom cut
  chaeho: { stance: 'stanceC', win: 'winC', skin: 0xeccab0, hair: 0x121214, hairStyle: 'bowl', hairBig: true, glasses: 'round', frame: 0x3a3a40,
    eye: 0x1fbf9f, iris: '#2a2024', irisDark: '#0e0a0c', lids: 0.36, mouth: 'smirk',
    top: 'hoodie', zip: true, coat: 0xa6a8ae, coat2: 0x8e9098, trim: 0xb8bac0, pants: 0x1c1c22, shoe: 0x141418 },
  // (V77) 코윤 (좌파·왼손·재산몰수·독; V5.7: his photo face): a red beret, an olive field jacket, a red band on the left arm, a poison-purple left glove
  koyun: { stance: 'stanceN', win: 'winKy', skin: 0xeccab0, hair: 0x15131a, hairStyle: 'neat', glasses: null, beret: 0xc2185b,
    eye: 0xc2185b, iris: '#3a2430', irisDark: '#120a0e', lids: 0.4, mouth: 'smirk', brows: 'stern',
    top: 'jacket', coat: 0x55603f, coat2: 0x18181c, trim: 0x3e4630, pants: 0x2a2c26, shoe: 0x141416, armband: 0xd0263a, leftGlove: 0x7b2fbf },
  // (V77) 재규 (축구): 규언 (glasses, a straight fringe) in front at the start; 재원 (SPEC.jaegyuJ) is his other half. The school polo with the checked collar
  jaegyu: { stance: 'stanceHc', win: 'auraFeel', skin: 0xeccab0, hair: 0x111116, hairStyle: 'bowl', glasses: 'round', frame: 0x16161a,
    eye: 0x2457d6, iris: '#2a2024', irisDark: '#0e0a0c', lids: 0.34, mouth: 'smile',
    top: 'polo', coat: 0xf4f4f2, coat2: 0x23263a, trim: 0xdedee8, pants: 0x1c1c22, shoe: 0xf2f2f2, prop: 'soccer' },
  // (V5.7) 자홈 (짜파게티 머리·람자홈자홈자홈·제로투): a heap of curly noodle-brown hair, a cream fleece jacket over the white school shirt
  jahom: { stance: 'stanceHc', win: 'zeroTwoL', skin: 0xeccab0, hair: 0x2a1a10, hairStyle: 'noodle', noodle: 0x6b4423, glasses: null,
    eye: 0xb8742a, iris: '#2a2024', irisDark: '#0e0a0c', lids: 0.36, mouth: 'smile',
    top: 'hoodie', coat: 0xe9edf3, coat2: 0xc9ced8, trim: 0xf7f8fa, pants: 0x1c1c22, shoe: 0x141418 },
  // 리카 (unused now): this game's own design
  rika: { kind: 'spirit', stance: 'stanceRika', skin: 0xe2d8fa, eye: 0xff5ce0, build: { h: 1.32, sh: 1.5, arm: 1.6, leg: 1 } }
};
// (V77) 홍씨 가문의 최홍림 (익배's 가스라이팅; engine id mahoraga, was 대하율): 홍림 at half his size, 홍림's face
SPEC.maho = Object.assign({}, SPEC.yuta, { faceId: 'yuta', milk: false, build: { h: SPEC.yuta.build.h * 0.5 } });
// (V77) 재원, 재규's other half: no glasses, a messier fringe, the same polo
SPEC.jaegyuJ = Object.assign({}, SPEC.jaegyu, { hairStyle: 'messy', glasses: null, win: 'coldCeleb', mouth: 'grin', eye: 0x6f9bff });
