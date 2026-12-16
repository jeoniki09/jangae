'use strict';
/* ---------- 캐릭터 도감: the text, with every {{number}} read from the engine itself, so text and rules never drift ----------
   d(move) damage range · c(move) cost · six(n) cost under 크리에이티브 모드 · t(key) a TUNE value · p(key) a TUNE share in %
   r(key) a TUNE range · ch(id, key) a CHAR value · sk(kind, key) a SHIKI value */
const CODEX_T = `      <article class="fighter-card" id="card-gojo" aria-labelledby="codexName-gojo">
        <p class="eyebrow">마크왕</p>
        <h3 id="codexName-gojo">한길</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>최강</b><span class="ab-meta">막기·회피 불가 · 적의 공격력 증가를 그대로</span></div><p>한길의 공격은 무엇으로도 막거나 피할 수 없어요. 방패·회피·브레인 악셀<span class="ur">·블록슛·대충 막기·덩어리 방패·거울</span>이 모두 안 통해요(방어력은 그대로 적용돼요).</p><p>그리고 적 가운데 공격력 증가가 가장 높은 쪽만큼 한길의 공격력도 올라요. 상대가 공격력 +30%라면 한길도 +30%를 더 얻어요.</p></li>
          <li><div class="ab-head"><b>방패</b><span class="ab-meta">막기 {{BLOCK_BY_SLOT.map(x => round(x * 100)).join('/')}}% · 못 막아도 방어력 +{{100 - p('infinityGuard')}}%</span></div><p>날아오는 공격을 방패로 막아 피해를 0으로 만들어요. 막을 확률은 상대 기술의 칸에 따라 평타 {{round(BLOCK_BY_SLOT[0] * 100)}}%, 능력1 {{round(BLOCK_BY_SLOT[1] * 100)}}%, 능력2 {{round(BLOCK_BY_SLOT[2] * 100)}}%, 능력3 {{round(BLOCK_BY_SLOT[3] * 100)}}%, 능력4 {{round(BLOCK_BY_SLOT[4] * 100)}}%예요. 못 막은 공격에도 방어력 +{{100 - p('infinityGuard')}}%가 적용돼요.</p><ul class="sub"><li>영역의 공격은 막지 못해요.</li><li>기본 공격만 쓸 수 있는 동안에는 방패가 꺼져요.</li></ul></li>
          <li><div class="ab-head"><b>크리에이티브 모드 ◇</b><span class="ab-meta">주력 절반 · 방어력 +{{p('sixEyesCut')}}% · 영역 쿨타임 {{t('sixEyesDomCd')}}턴 · 체력 {{t('eyesLostAt')}} 이하면 꺼짐</span></div><p>재료가 무한이라 기술·영역·황금 사과에 드는 주력이 {{100 - p('sixEyesRate')}}% 줄고, 방어력이 {{p('sixEyesCut')}}% 더 올라요(방패와 합쳐 +{{100 - p('infinityGuard') + p('sixEyesCut')}}%). 영역이 끝난 뒤 다시 펼칠 때까지 기다리는 턴도 {{t('domCdAfter')}}번에서 {{t('sixEyesDomCd')}}번으로 줄어요. 체력이 {{t('eyesLostAt')}} 이하로 떨어지면 서바이벌 모드가 되어 이 효과가 모두 사라져요.</p></li>
          <li><div class="ab-head"><b>허둥지둥</b><span class="ab-meta">기술에 맞으면 {{p('gojoBurn')}}% · 다음 행동은 기본 공격만</span></div><p>한길의 기술(능력1~4)에 맞은 상대는 {{p('gojoBurn')}}% 확률로 허둥대서 다음 행동에 기본 공격만 할 수 있어요. 대도에게는 안 통해요.</p></li>
        </ul>
        <h4>영역전개</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>「모루 지옥」</b><span class="ab-meta">주력 {{t('domCost')}} (크리에이티브 {{six(t('domCost'))}}) · 피해 {{dr('voidDmg')}} · 열린 동안 적 정지</span></div><p>하늘에서 모루가 쏟아져 적 모두를 깔아뭉개요. 영역이 열린 동안({{t('domTurns')}}턴, 간이영역에 막히면 {{t('simpleTurns')}}턴) 맞은 적은 아무것도 못 해요. 조바오·사춘기 대폭발 중인 예성도 멈춰요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>곡괭이질</b><span class="ab-meta">평타 · 피해 {{d('strike')}}</span></div><p>곡괭이로 캐듯이 때려요. 크리티컬이 터질 수 있어요.</p></li>
          <li><div class="ab-head"><b>용암 양동이</b><span class="ab-meta">능력1 · 주력 {{c('blue')}} (크리에이티브 {{six(c('blue'))}}) · 피해 {{d('blue')}}</span></div><p>상대 발밑에 용암을 쏟아요. 가장 싸게 쓸 수 있는 기술이에요.</p></li>
          <li><div class="ab-head"><b>피스톤 펀치</b><span class="ab-meta">능력2 · 주력 {{c('red')}} (크리에이티브 {{six(c('red'))}}) · 피해 {{d('red')}}</span></div><p>블록에서 피스톤이 튀어나와 상대를 밀어 날려요.</p></li>
          <li><div class="ab-head"><b>다이아 검</b><span class="ab-meta">능력3 · 주력 {{c('purple')}} (크리에이티브 {{six(c('purple'))}}) · 피해 {{d('purple')}} · {{t('purpleCd')}}턴 쉼</span></div><p>강력한 한 방. 쓰고 나면 다이아 검과 폭탄 블록 모두 {{t('purpleCd')}}턴 동안 못 써요.</p></li>
          <li><div class="ab-head"><b>폭탄 블록</b><span class="ab-meta">능력4 · 주력 {{c('selfPurple')}} (크리에이티브 {{six(c('selfPurple'))}}) · 피해 {{d('selfPurple')}} · {{t('purpleCd')}}턴 쉼</span></div><p>상대 코앞에서 터뜨려요. 대신 {{p('selfHitChance')}}% 확률로 한길도 준 피해의 절반을 입어요. 다이아 검과 쉬는 턴을 같이 써요.</p></li>
          <li><div class="ab-head"><b>황금 사과</b><span class="ab-meta">반전술식 · 주력 {{RCT_COST}} (크리에이티브 {{six(RCT_COST)}}) · 회복 {{r('rctHeal')}} · 한 판에 {{ch('gojo', 'rctMax')}}번</span></div><p>황금 사과를 베어 물어 체력을 회복해요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-yuta" aria-labelledby="codexName-yuta">
        <p class="eyebrow">163</p>
        <h3 id="codexName-yuta">홍림</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>우유 원샷</b><span class="ab-meta">{{t('rikaFrom') + 1}}턴부터 · {{t('rikaTurns')}}턴 · 끝나고 {{t('rikaCd')}}턴 뒤 다시</span></div><p>게임이 {{t('rikaFrom')}}턴 지나면 홍림의 턴에 저절로 우유를 원샷하고 거인이 돼요. 거인인 {{t('rikaTurns')}}턴 동안:</p><ul class="sub"><li>공격력 +{{round((TUNE.rikaDmg - 1) * 100)}}%, 방어력 +{{p('rikaDef')}}%</li><li>마시는 순간 주력 +{{t('rikaCe')}}, 기본 공격할 때마다 주력 +{{t('rikaStrikeCe')}}</li><li>163의 분노를 쓸 수 있어요.</li></ul></li>
          <li><div class="ab-head"><b>미세한 틈새</b><span class="ab-meta">{{TUNE.gapAt[0]}}턴 {{round(TUNE.gapP[0] * 100)}}% · {{TUNE.gapAt[1]}}턴 {{round(TUNE.gapP[1] * 100)}}% · {{TUNE.gapAt[2]}}턴 {{round(TUNE.gapP[2] * 100)}}%</span></div><p>싸움이 길어질수록 상대의 빈틈이 보여요. 게임이 {{TUNE.gapAt[0]}}턴부터 {{round(TUNE.gapP[0] * 100)}}%, {{TUNE.gapAt[1]}}턴부터 {{round(TUNE.gapP[1] * 100)}}%, {{TUNE.gapAt[2]}}턴부터 {{round(TUNE.gapP[2] * 100)}}% 확률로 홍림의 공격이 틈새를 찔러, 상대의 방어력·방패·회피를 모두 무시해요.</p></li>
          <li><div class="ab-head"><b>큰 놈 사냥</b><span class="ab-meta">거인이 아닐 때 · 추가타 {{d('angying')}}</span></div><p>거인이 아닐 때 자기 턴에 공격하면, 그 뒤에 “앙잉..” 하며 같은 상대를 한 번 더 때려요.</p></li>
        </ul>
        <h4>영역전개</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>「소인국」</b><span class="ab-meta">주력 {{t('domCost')}} · 밟기 {{t('swordHits')}}번 × {{dr('swordDmg')}} · 홍림 공격력 +{{p('swordSelfAtk')}}% · 방어력 +{{p('swordSelfDef')}}%</span></div><p>모두가 작아진 나라에서 적 모두를 {{t('swordHits')}}번씩 밟아요. 영역이 열린 동안 홍림 혼자 거대해져서 공격력 +{{p('swordSelfAtk')}}%(영역 보너스와 따로), 방어력 +{{p('swordSelfDef')}}%예요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>정강이 차기</b><span class="ab-meta">평타 · 피해 {{d('slash')}}</span></div><p>키가 닿는 곳을 노려요. 크리티컬이 터질 수 있어요.</p></li>
          <li><div class="ab-head"><b>「내려다보지 마」</b><span class="ab-meta">능력1 · 주력 {{c('speech')}} · 피해 {{d('speech')}} · {{t('speechCd')}}턴 쉼</span></div><p>고함을 질러 때리고, {{p('speechBind')}}% 확률로 상대를 {{t('speechTurns')}}턴 동안 눌러 놔요(그동안 기본 공격과 반전술식만 가능). 너무 크게 소리쳐서 홍림도 체력이 {{t('speechSelf')}} 줄어요.</p></li>
          <li><div class="ab-head"><b>점프 어퍼컷</b><span class="ab-meta">능력2 · 주력 {{c('rika')}} · 피해 {{d('rika')}}</span></div><p>용수철처럼 뛰어올라 턱을 쳐요.</p></li>
          <li><div class="ab-head"><b>163의 분노</b><span class="ab-meta">능력3 · 거인 전용 · 주력 {{c('beam')}} · 피해 {{d('beam')}} · {{t('beamCd')}}턴 쉼</span></div><p>거인이 된 채로 쌓인 분노를 실어 땅을 밟아요.</p></li>
          <li><div class="ab-head"><b>따라 하기</b><span class="ab-meta">능력4 · 주력 {{c('copy')}} · 피해 {{t('copyMult')}}배 · 최대 {{t('copyMax')}}</span></div><p>상대가 방금 쓴 기술을 그대로 따라 해서 {{t('copyMult')}}배 피해로 돌려줘요(최대 {{t('copyMax')}}). 따라 할 기술이 있어야 해요.</p></li>
          <li><div class="ab-head"><b>우유 한 잔</b><span class="ab-meta">반전술식 · 주력 {{RCT_COST}} · 회복 {{r('yutaHeal')}} · 한 판에 {{ch('yuta', 'rctMax')}}번</span></div><p>우유를 마셔 자신이나 아군 중 가장 다친 쪽을 회복해요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-nanami" aria-labelledby="codexName-nanami">
        <p class="eyebrow">여장괴물</p>
        <h3 id="codexName-nanami">야동</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>여장</b><span class="ab-meta">{{t('dressEvery')}}턴마다 1단계 · 단계마다 공격력 +{{p('dressAtk')}}% · 방어력 +{{p('dressDef')}}%</span></div><p>여자가 되고 싶어서 여장을 하다가 점점 여장괴물로 변해요. 게임이 {{t('dressEvery')}}턴 지날 때마다 한 단계씩 바뀌고(팀전에서는 야동 자신의 속도로: 2:2는 {{t('dressEvery') * 2}}턴, 3:3은 {{t('dressEvery') * 3}}턴마다), 단계마다 공격력 +{{p('dressAtk')}}%, 방어력 +{{p('dressDef')}}%예요.</p><ul class="sub"><li><b>1단계</b> — 블러셔와 립스틱</li><li><b>2단계</b> — 긴 가발과 리본. 여장괴물 강림을 쓸 수 있어요.</li><li><b>3단계</b> — 드레스</li><li><b>4~5단계</b> — 몸이 점점 커지고 눈이 번뜩여요.</li><li><b>{{t('dressMax')}}단계</b> — 뿔이 돋은 완전한 여장괴물. 자기 턴마다 체력 +{{t('dressHeal')}}.</li></ul></li>
          <li><div class="ab-head"><b>치명적인 매력</b><span class="ab-meta">크리티컬 {{p('nanamiBf')}}%</span></div><p>립스틱 바르기가 크리티컬로 아주 잘 터져요({{p('nanamiBf')}}%, 보통은 {{p('bfBase')}}%).</p></li>
        </ul>
        <h4>영역전개</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>「오줌받아라」</b><span class="ab-meta">주력 {{t('domCost')}} · 피해 {{dr('toiletDmg')}} · 젖음 최대 {{t('peeMax')}}겹</span></div><p>사방이 공중화장실로 바뀌고 적 모두에게 오줌이 쏟아져요. 영역이 열린 동안 야동은 공격할 때마다 상대를 한 겹씩 적셔요.</p><ul class="sub"><li>젖음 한 겹마다 공격력 −{{p('peeAtk')}}%, 방어력 −{{p('peeDef')}}% (최대 {{t('peeMax')}}겹, −{{round(TUNE.peeAtk * TUNE.peeMax * 100)}}%)</li><li>젖은 상대는 어떤 회복도 못 해요(반전술식·자연회복·흡수 모두).</li><li>영역이 닫히면 마르면서 모두 사라져요.</li></ul></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>립스틱 바르기</b><span class="ab-meta">평타 · 피해 {{d('blunt')}}</span></div><p>립스틱을 쓱 바르고 “음파” 한 번, 그 손으로 뺨을 쳐요. 크리티컬이 아주 잘 터져요.</p></li>
          <li><div class="ab-head"><b>하이힐 찍기</b><span class="ab-meta">능력1 · 주력 {{c('heel')}} · 피해 {{d('heel')}} · 정지 {{p('heelStun')}}%</span></div><p>하이힐 굽으로 발등을 찍어요. {{p('heelStun')}}% 확률로 상대가 1턴 멈춰요.</p></li>
          <li><div class="ab-head"><b>뽀뽀 세례</b><span class="ab-meta">능력2 · 주력 {{c('kiss')}} · 피해 {{d('kiss')}} · 흡수 {{p('kissDrain')}}% · {{t('kissCd')}}턴 쉼</span></div><p>뽀뽀를 퍼부어요. 들어간 피해의 {{p('kissDrain')}}%만큼 체력을 회복해요. 쓰고 나면 {{t('kissCd')}}턴 동안 못 써요.</p></li>
          <li><div class="ab-head"><b>드레스 회오리</b><span class="ab-meta">능력3 · 주력 {{c('twirl')}} · 적 모두 {{d('twirl')}} · 정지 {{p('twirlStun')}}% · {{t('twirlCd')}}턴 쉼</span></div><p>드레스 자락을 펄럭이며 빙글빙글 돌아 적 모두를 휘감아요. 맞은 적은 {{p('twirlStun')}}% 확률로 1턴 멈춰요. 여러 명을 한꺼번에 치면 피해가 나뉘는 만큼 멈출 확률도 줄어요.</p></li>
          <li><div class="ab-head"><b>여장괴물 강림</b><span class="ab-meta">능력4 · 여장 {{t('monsterAt')}}단계부터 · 주력 {{c('monster')}} · 피해 {{d('monster')}} · {{t('monsterCd')}}턴 쉼</span></div><p>여장괴물이 되어 덮쳐요. 방패에 막힐 수는 있지만, 상대의 방어력은 모두 무시해요.</p></li>
          <li><div class="ab-head"><b>화장 고치기</b><span class="ab-meta">반전술식 · 주력 {{RCT_COST}} · 회복 {{r('rctHeal')}} · 한 판에 {{ch('nanami', 'rctMax')}}번</span></div><p>콤팩트를 꺼내 무너진 화장을 고쳐요. 체력을 회복해요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-nobara" aria-labelledby="codexName-nobara">
        <p class="eyebrow">뾰족 광대</p>
        <h3 id="codexName-nobara">제웅</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>뾰족한 광대</b><span class="ab-meta">때린 쪽이 준 피해의 {{p('thorns')}}%를 입음</span></div><p>바늘처럼 뾰족한 광대뼈 때문에, 제웅 한 명을 노려 때린 상대는 준 피해의 {{p('thorns')}}%를 자기도 입어요(광역기는 빼고). 이 반사로는 쓰러지지 않아요.</p></li>
          <li><div class="ab-head"><b>단단한 광대</b><span class="ab-meta">방어력 +{{p('nobaraArmor')}}% · 한 판에 1번 버팀</span></div><p>단단한 광대가 쿠션이 돼서 방어력이 {{p('nobaraArmor')}}% 올라요. 쓰러질 만큼 맞아도 한 번은 체력 {{t('gutsHp')}}으로 버티고, 주력 +{{t('gutsCe')}}.</p></li>
        </ul>
        <h4>영역전개</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>「광대지옥」</b><span class="ab-meta">주력 {{t('domCostLow')}} · 광대 {{t('hellHits')}}번 × {{dr('hellDmg')}} · 반사 {{p('hellBack')}}%</span></div><p>바닥에서 거대한 광대뼈들이 솟아 적 모두를 {{t('hellHits')}}번 찔러요. 영역이 열린 동안 적은 공격할 때마다 준 피해의 {{p('hellBack')}}%를 자기가 입어요(광역기도요. 이 반사로는 쓰러지지 않아요).</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>광대 박치기</b><span class="ab-meta">평타 · 피해 {{d('butt')}}</span></div><p>뾰족한 광대뼈로 들이받아요. 크리티컬이 터질 수 있어요.</p></li>
          <li><div class="ab-head"><b>뾰족 광대 찌르기</b><span class="ab-meta">능력1 · 주력 {{c('poke')}} · 피해 {{d('poke')}} · 방어력 무시</span></div><p>바늘처럼 뾰족해진 광대로 찔러요. 상대 자신의 방어력을 무시해요.</p></li>
          <li><div class="ab-head"><b>광대 드릴</b><span class="ab-meta">능력2 · 주력 {{c('drill')}} · 피해 {{d('drill')}} · 상대 방어력 −{{p('drillCut')}}% {{t('drillTurns')}}턴</span></div><p>드릴처럼 돌아가는 광대로 파고들어요. 맞은 상대는 자기 턴 {{t('drillTurns')}}번이 지날 때까지 방어력 −{{p('drillCut')}}%예요.</p></li>
          <li><div class="ab-head"><b>광대 승천</b><span class="ab-meta">능력3 · 주력 {{c('rise')}} · 피해 {{d('rise')}} · 정지 {{p('riseStun')}}%</span></div><p>커다랗게 부푼 광대를 앞세워 날아올라 올려쳐요. {{p('riseStun')}}% 확률로 1턴 멈추게 해요.</p></li>
          <li><div class="ab-head"><b>광대 미사일</b><span class="ab-meta">능력4 · 주력 {{c('missile')}} · 피해 {{d('missile')}} · {{t('missileCd')}}턴 쉼</span></div><p>뾰족한 광대들을 미사일처럼 쏟아부어요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-toji" aria-labelledby="codexName-toji">
        <p class="eyebrow">대도둑</p>
        <h3 id="codexName-toji">대도</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>도둑 체질</b><span class="ab-meta">주력 없음 · 회피 {{p('hrEvade')}}%</span></div><p>주력이 아예 없어요. 그래서 반전술식·영역·크리티컬은 못 쓰고, 기술은 주력 대신 쉬는 턴으로 써요.</p><ul class="sub"><li>모든 공격을 {{p('hrEvade')}}% 확률로 완전히 피해요. 한길의 공격, 영역을 펼친 쪽의 공격<span class="ur">, 형진의 수능 한 방</span>은 못 피해요.</li><li>「기본 공격만」 효과에 걸리지 않아요.</li><li>영역의 피해와 효과는 그대로 받아요.</li></ul></li>
          <li><div class="ab-head"><b>훔친 간식</b><span class="ab-meta">준 피해의 {{p('tojiDrain')}}% 회복</span></div><p>때릴 때마다 상대 주머니에서 간식을 털어 먹어요. 준 피해의 {{p('tojiDrain')}}%만큼 체력을 회복해요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>돌진</b><span class="ab-meta">평타 · 피해 {{d('fist')}}</span></div><p>순식간에 달려들어 들이받아요.</p></li>
          <li><div class="ab-head"><b>돈 훔치기</b><span class="ab-meta">능력1 · 피해 {{d('soul')}} · {{t('soulCd')}}턴 쉼</span></div><p>스치듯 지나가며 주머니를 털어요. 방패와 방어력을 뚫어요.</p></li>
          <li><div class="ab-head"><b>이어폰 훔치기</b><span class="ab-meta">능력2 · 피해 {{d('spear')}} · {{t('spearCd')}}턴 쉼</span></div><p>귀에서 이어폰을 빼 가요. 방어력을 뚫고, 상대는 다음 행동 1번 동안 기술을 못 써요. 방패까지 훔쳐서 바로 다음 공격도 방패를 뚫어요.</p></li>
          <li><div class="ab-head"><b>학폭 보내기</b><span class="ab-meta">능력3 · 피해 {{d('cloud')}} · {{t('cloudCd')}}턴 쉼</span></div><p>일진들을 불러 대신 패 줘요. 방패와 방어력을 뚫어요.</p></li>
        </ul>
        <p class="note">세 가지 훔치기 기술은 쓸 때마다 {{p('toolBreak')}}% 확률로 들통나서 그 판에 다시 못 써요. <span class="ur">채호가 재능으로 대충 막을 수도 없고, 홍찬의 거울에도 비치지 않아요.</span></p>
      </article>
      <article class="fighter-card" id="card-megumi" aria-labelledby="codexName-megumi">
        <p class="eyebrow">세뇌</p>
        <h3 id="codexName-megumi">익배</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>PC방</b><span class="ab-meta">정지·기본 공격만·고함에 걸리면 · {{t('pcroomTurns')}}턴 · 방어력 +{{p('pcroomCut')}}%</span></div><p>멈추거나, 기본 공격만 효과나 고함에 걸리면 정신을 놓고 PC방으로 도망가요. 그 뒤 자기 턴 {{t('pcroomTurns')}}번이 끝날 때까지 방어력 +{{p('pcroomCut')}}%예요(영역의 피해에는 안 통해요).</p></li>
        </ul>
        <h4>영역전개</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>「밤샘 피시방」</b><span class="ab-meta">주력 {{t('domCostLow')}} · {{t('gardenHits')}}번 × {{dr('gardenDmg')}} · 적 주력 {{t('gardenCost')}}배</span></div><p>사방이 24시 PC방으로 바뀌어요. 적 모두에게 키보드·에너지 음료·컵라면이 {{t('gardenHits')}}번 날아들고, 영역이 열린 동안 밤을 새운 적은 기술·반전술식·영역에 드는 주력이 {{t('gardenCost')}}배가 돼요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>아으</b><span class="ab-meta">평타 · 피해 {{d('mstrike')}}</span></div><p>“아으.” 귀찮다는 듯 손바닥으로 때려요. 크리티컬이 터질 수 있어요.</p></li>
          <li><div class="ab-head"><b>안궁금해</b><span class="ab-meta">능력1 · 주력 {{c('nocare')}} · 피해 {{d('nocare')}} · {{t('nocareCd')}}턴 쉼</span></div><p>“안궁금해.” 한마디가 날아가 때려요. 맞은 상대는 다음 행동 1번 동안 기본 공격만 써요(대도에게는 안 통해요).</p></li>
          <li><div class="ab-head"><b>스카ㄱㄱ</b><span class="ab-meta">능력2 · 주력 {{c('pcbang')}} · 피해 {{d('pcbang')}} · 정지 1턴 · {{t('pcbangCd')}}턴 쉼</span></div><p>스터디카페에 가자며 PC방으로 데려가요. 맞은 상대는 다음 턴을 통째로 날려요.</p></li>
          <li><div class="ab-head"><b>가스라이팅</b><span class="ab-meta">능력3 · 주력 {{c('gaslight')}} · 체력 {{t('gaslightAt')}} 이하 · 한 판에 1번 · {{t('gaslightTurns')}}턴</span></div><p>“네가 대신 싸워 준다며.” 홍씨 가문의 최홍림(체력 {{sk('mahoraga', 'hp')}})을 불러 {{t('gaslightTurns')}}턴 동안 대신 싸우게 해요.</p><ul class="sub"><li>최홍림은 홍림의 절반만 한 꼬마예요. “앙잉!” 하고 때리는 공격 하나만 쓰는데 아파요({{d('mahoraga')}}).</li><li>그동안 익배는 뒤로 빠져 행동하지 않고 주력도 차지 않아요.</li><li>익배를 노린 공격은 영역과 광역기까지 모두 최홍림이 받아요.</li><li>최홍림이 쓰러지거나 시간이 다 되면 익배가 다시 나와요.</li></ul></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-panda" aria-labelledby="codexName-panda">
        <p class="eyebrow">비만</p>
        <h3 id="codexName-panda">조바오</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>탱커</b><span class="ab-meta">팀전 · 체력 {{p('tankAt')}}% 넘게 남았을 때 대신 맞음 · 행동 불가에 안 걸림</span></div><p>팀전에서 조바오의 체력이 {{p('tankAt')}}% 넘게 남아 있는 동안, 적이 한 명을 노리는 공격은 모두 조바오가 대신 맞아요(광역기와 영역은 그대로 모두에게 맞아요). 그리고 정지·기본 공격만·고함 같은 효과에 걸리지 않아요. 영역의 효과(모루 지옥의 정지 등)만은 받아요.</p></li>
          <li><div class="ab-head"><b>먹방</b><span class="ab-meta">때리면 상대 남은 체력의 {{p('pandaEat')}}% 회복 · 최대 {{t('pandaEatMax')}}</span></div><p>때린 것까지 먹어 치워요. 공격이 맞을 때마다 맞은 상대의 남은 체력 {{p('pandaEat')}}%만큼 체력을 회복해요(한 번에 최대 {{t('pandaEatMax')}}). 상대 체력이 많이 남아 있을수록 많이 차요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>드럼통 던지기</b><span class="ab-meta">평타 · 피해 {{d('paw')}}</span></div><p>어디선가 꺼낸 드럼통을 던져요. 크리티컬이 터질 수 있어요.</p></li>
          <li><div class="ab-head"><b>드럼통 가두기</b><span class="ab-meta">능력1 · 주력 {{c('belly')}} · 피해 {{d('belly')}} · {{t('bellyCd')}}턴 쉼</span></div><p>드럼통을 씌워 가둬요. 갇힌 상대는 {{p('bellyStun')}}% 확률로 1턴 멈춰요.</p></li>
          <li><div class="ab-head"><b>폭식 모드</b><span class="ab-meta">능력2 · 주력 {{c('gorilla')}} · {{t('gorillaTurns') + 1}}턴 · 공격력 +{{round((TUNE.gorillaDmg - 1) * 100)}}% · 끝나고 {{t('gorillaCd')}}턴 쉼</span></div><p>보이는 걸 다 먹어 치우고 바로 드럼통을 던져요. 이번 턴을 포함해 {{t('gorillaTurns') + 1}}턴 동안 공격력 +{{round((TUNE.gorillaDmg - 1) * 100)}}%, 드럼통 폭탄을 쓸 수 있어요.</p></li>
          <li><div class="ab-head"><b>드럼통 폭탄</b><span class="ab-meta">능력3 · 폭식 모드 전용 · 주력 {{c('drum')}} · 피해 {{d('drum')}} · {{t('drumCd')}}턴 쉼</span></div><p>불붙인 드럼통을 던져 터뜨려요. 폭발이라 상대의 방어력을 모두 무시해요(방패에 아예 막힐 수는 있어요).</p></li>
          <li><div class="ab-head"><b>치킨 한 마리</b><span class="ab-meta">반전술식 · 주력 {{RCT_COST}} · 회복 {{r('rctHeal')}} · 한 판에 {{ch('panda', 'rctMax')}}번</span></div><p>치킨 한 마리를 뼈째 먹어 치워요. 체력을 회복해요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-kashimo" aria-labelledby="codexName-kashimo">
        <p class="eyebrow">사춘기</p>
        <h3 id="codexName-kashimo">예성</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>사춘기 대폭발</b><span class="ab-meta">체력 {{p('amberAt')}}% 이하에서 저절로 · 한 판에 1번 · {{t('amberTurns')}}턴 · 끝나면 쓰러짐</span></div><p>체력이 {{p('amberAt')}}% 이하로 떨어지면 온몸의 여드름이 한꺼번에 터지며 호르몬이 폭주해요. 체력 +{{t('amberHeal')}}, 걸려 있던 정지·기본 공격만·고함이 풀리고, {{t('amberTurns')}}턴 동안:</p><ul class="sub"><li>한 턴에 {{t('amberActs')}}번 행동해요.</li><li>기술에 드는 주력이 {{100 - p('amberRate')}}% 줄어요.</li><li>정지·기본 공격만·고함에 걸리지 않아요(영역의 효과는 받아요).</li><li>피지 폭풍과 고름 레이저를 쓸 수 있어요.</li><li>특급이 되는 건 아니라서, 1급의 데미지 제한은 그대로예요.</li></ul><p><b>{{t('amberTurns')}}턴이 끝나면 몸이 버티지 못하고 쓰러져요.</b></p></li>
          <li><div class="ab-head"><b>여드름</b><span class="ab-meta">한 몸에 최대 {{t('chargeMax')}}개</span></div><p>기름 손 펀치·고름 레이저·피지 폭풍에 맞으면 여드름이 1개씩 생겨요. 여드름 짜기로 한꺼번에 터뜨려요. 예성이 쓰러지면 모두 사라져요.</p></li>
          <li><div class="ab-head"><b>예성이 리즈시절</b><span class="ab-meta">자기 턴마다 {{p('lizP')}}% · 그 턴 공격력 +{{round((TUNE.lizMult - 1) * 100)}}%</span></div><p>자기 턴마다 {{p('lizP')}}% 확률로 리즈시절로 돌아가요. 그 턴의 공격은 공격력 +{{round((TUNE.lizMult - 1) * 100)}}%예요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>기름 손 펀치</b><span class="ab-meta">평타 · 피해 {{d('rod')}} · 여드름 1</span></div><p>번들거리는 손으로 때려요. 크리티컬이 터질 수 있어요.</p></li>
          <li><div class="ab-head"><b>여드름 짜기</b><span class="ab-meta">능력1 · 주력 {{c('bolt')}} · 피해 {{d('bolt')}} + 여드름당 {{t('boltPer')}}</span></div><p>상대 몸의 여드름을 모두 짜서 터뜨려요. {{t('boltStunAt')}}개 이상을 한 번에 짜면 {{p('boltStunP')}}% 확률로 상대가 아파서 1턴 멈춰요.</p></li>
          <li><div class="ab-head"><b>피지 폭풍</b><span class="ab-meta">능력2 · 대폭발 전용 · 주력 {{c('wave')}} · 적 모두 {{d('wave')}} · {{t('waveCd')}}턴 쉼</span></div><p>피지를 폭풍처럼 뿜어 적 모두를 치고, 각자에게 여드름 1개를 남겨요.</p></li>
          <li><div class="ab-head"><b>고름 레이저</b><span class="ab-meta">능력3 · 대폭발 전용 · 주력 {{c('thunder')}} · 피해 {{d('thunder')}} · {{t('thunderCd')}}턴 쉼</span></div><p>짜낸 고름이 레이저처럼 꿰뚫어요. 맞으면 여드름 1개.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-koyun" aria-labelledby="codexName-koyun">
        <p class="eyebrow">좌파</p>
        <h3 id="codexName-koyun">코윤</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>브레인 악셀</b><span class="ab-meta">적이 {{t('brainEvery')}}번 행동하면 충전 · 기술 1번 취소 + 왼손 카운터 {{d('counter')}}</span></div><p>코윤은 상대의 수를 미리 읽어요. 적이 {{t('brainEvery')}}번 행동할 때마다 브레인 악셀이 충전돼요. 충전된 채로 코윤을 노린 기술이 오면:</p><ul class="sub"><li>그 기술은 아예 나가지 않아요(주력은 그대로 써요).</li><li>곧바로 왼손 카운터로 받아쳐요({{d('counter')}}).</li><li>기본 공격, 한길의 공격, 영역을 펼친 쪽의 공격, 소환수의 공격은 읽지 못해요.</li></ul></li>
          <li><div class="ab-head"><b>독</b><span class="ab-meta">한 몸에 최대 {{t('poisonMax')}}겹 · 겹당 {{t('poisonDmg')}}</span></div><p>독 묻히기·재산몰수에 맞으면 독이 쌓여요. 독이 있는 상대는 자기 턴이 올 때마다(멈춘 턴에도) 겹당 {{t('poisonDmg')}}의 피해를 입고, 독이 한 겹씩 빠져요.</p></li>
          <li><div class="ab-head"><b>좌익</b><span class="ab-meta">한길·홍림·조바오·채호·형진 상대 · 공격력 +{{p('leftAtk')}}% · 방어력 +{{p('leftDef')}}%</span></div><p>뼛속까지 좌파예요. 한길·홍림·조바오<span class="ur">·채호·형진</span>과 싸울 때는 공격력 +{{p('leftAtk')}}%, 방어력 +{{p('leftDef')}}%가 돼요. 조바오의 드럼통도 코윤에게는 안 통해요. 드럼통 가두기에 갇히지 않고, 드럼통 폭탄도 코윤의 방어력은 무시하지 못해요.</p></li>
        </ul>
        <h4>영역전개</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>「사회주의」</b><span class="ab-meta">주력 {{t('domCostLow')}} · {{t('socialHits')}}번 × {{dr('socialDmg')}} · 적 공격력·방어력 증가 없앰 · 코윤 방어력 +{{p('socialSelfDef')}}%</span></div><p>사방에 붉은 깃발이 올라가고 “모두 평등”이라고 적힌 간판이 서요. 적 모두에게 빨간 도장이 {{t('socialHits')}}번 찍혀요.</p><ul class="sub"><li>영역이 열린 동안 적의 공격력·방어력 증가가 모두 사라져요(우유·여장·공부·AURA·방패의 방어력 등). 줄어드는 쪽(젖음 등)은 그대로예요.</li><li>코윤만 방어력 +{{p('socialSelfDef')}}%예요. 모두 평등하지만, 코윤은 조금 더 평등해요.</li></ul></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>왼손 잽</b><span class="ab-meta">평타 · 피해 {{d('jab')}}</span></div><p>왼손으로 빠르게 잽을 날려요. 크리티컬이 터질 수 있어요.</p></li>
          <li><div class="ab-head"><b>독 묻히기</b><span class="ab-meta">능력1 · 주력 {{c('poison')}} · 피해 {{d('poison')}} · 독 +{{t('poisonAdd')}}</span></div><p>독을 묻힌 왼손으로 할퀴어요. 맞은 상대에게 독이 {{t('poisonAdd')}}겹 쌓여요.</p></li>
          <li><div class="ab-head"><b>재산몰수</b><span class="ab-meta">능력2 · 주력 {{c('seize')}} · 피해 {{d('seize')}} · 상대 주력 −{{t('seizeCe')}} · 독 +{{t('seizePoison')}}</span></div><p>“이건 이제 국가 거야.” 상대의 주력을 {{t('seizeCe')}}까지 빼앗아 자기 것으로 만들고(최대치까지), 독도 {{t('seizePoison')}}겹 남겨요.</p></li>
          <li><div class="ab-head"><b>좌파 레프트</b><span class="ab-meta">능력3 · 주력 {{c('lefthook')}} · 피해 {{d('lefthook')}} · 독 1겹마다 +{{p('hookPer')}}% · {{t('hookCd')}}턴 쉼</span></div><p>왼쪽으로 크게 휘두르는 레프트 훅. 상대 몸의 독 1겹마다 피해가 {{p('hookPer')}}% 커져요(4급 제한 {{cap(4, 4)}}까지).</p></li>
          <li><div class="ab-head"><b>해독제</b><span class="ab-meta">반전술식 · 주력 {{RCT_COST}} · 회복 {{r('rctHeal')}} · 한 판에 {{ch('koyun', 'rctMax')}}번</span></div><p>왼손으로 해독제를 들이켜요. 체력을 회복해요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-jaegyu" aria-labelledby="codexName-jaegyu">
        <p class="eyebrow">축구 · 안경</p>
        <h3 id="codexName-jaegyu">규언</h3>
        <p>열정은 넘치는데 실력은 아직이에요. 공이 자꾸 엉뚱한 데로 가요. 대신 AURA를 느끼고, AURA가 쌓이면 누구보다 무서워져요. (V5.7 전에는 재원과 함께 「재규」였어요.)</p>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>AURA</b><span class="ab-meta">패시브 · 규언 턴마다 {{p('auraUpP')}}% +0~{{t('auraStep')}} · {{100 - p('auraUpP')}}% −0~{{t('auraStep')}}</span></div><p>규언의 턴마다 AURA가 오르거나({{p('auraUpP')}}%) 떨어져요({{100 - p('auraUpP')}}%). AURA 10마다 공격력·방어력 ±{{round(TUNE.auraK * 100000) / 100}}%예요(가장 낮을 때 공격력 −50%, 방어력 −{{round(-TUNE.auraMin * TUNE.auraK * 1000) / 10}}%).</p><ul class="sub"><li>같은 팀 재원의 완벽한 패스를 받으면 AURA +{{t('passAura')}}.</li><li><b>AURA가 {{t('auraInf')}}을 넘으면 「AURA +무한」</b> — 그 판 내내 공격력 +{{round(TUNE.auraInfAtk * 100)}}%, 방어력 +{{p('auraInfDef')}}%.</li></ul></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>리프팅 (0~5개)</b><span class="ab-meta">평타 · 피해 {{d('liftG')}}</span></div><p>공을 몇 번 못 띄우고 떨어뜨려요. 크리티컬이 터질 수 있어요.</p></li>
          <li><div class="ab-head"><b>삑사리 패스</b><span class="ab-meta">능력1 · 주력 {{c('passG')}} · 피해 {{d('passG')}}</span></div><p>엉뚱한 데로 차 버린 공이 튕겨서 상대에게 맞아요.</p></li>
          <li><div class="ab-head"><b>「어어?」 드리블</b><span class="ab-meta">능력2 · 주력 {{c('dribG')}} · 피해 {{d('dribG')}} · {{p('dribGBurn')}}% 기본 공격만</span></div><p>공에 발이 걸려 상대에게 넘어져요. 너무 어이없어서 {{p('dribGBurn')}}% 확률로 상대는 다음 행동에 기본 공격만 해요.</p></li>
          <li><div class="ab-head"><b>소녀 슛</b><span class="ab-meta">능력3 · 주력 {{c('shootG')}} · 피해 {{d('shootG')}}</span></div><p>힘없이 데굴데굴 굴러가는 슛이에요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-jaegyuJ" aria-labelledby="codexName-jaegyuJ">
        <p class="eyebrow">축구</p>
        <h3 id="codexName-jaegyuJ">재원</h3>
        <p>그냥 잘해요. 표정 하나 안 바꾸고 공을 다뤄요. 자주 신이 나서 더 강해져요. (V5.7 전에는 규언과 함께 「재규」였어요.)</p>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>신남</b><span class="ab-meta">패시브 · 재원 턴마다 {{p('hypeP')}}% · {{t('hypeTurns')}}턴 · 공격력 +{{p('hypeAtk')}}% · 방어력 +{{p('hypeDef')}}%</span></div><p>재원의 턴마다 {{p('hypeP')}}% 확률로 신이 나서, 재원의 턴 {{t('hypeTurns')}}번 동안 공격력 +{{p('hypeAtk')}}%, 방어력 +{{p('hypeDef')}}%가 돼요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>리프팅 (10~100개)</b><span class="ab-meta">평타 · 피해 {{d('liftJ')}}</span></div><p>공을 계속 띄우다 그대로 차 넣어요. 크리티컬이 터질 수 있어요.</p></li>
          <li><div class="ab-head"><b>완벽한 패스</b><span class="ab-meta">능력1 · 주력 {{c('passJ')}} · 피해 {{d('passJ')}} · 같은 팀 규언 AURA +{{t('passAura')}}</span></div><p>상대를 맞히는 완벽한 패스예요. 같은 팀에 규언이 있으면 튕긴 공이 규언에게 가서, 규언의 AURA가 +{{t('passAura')}} 올라요.</p></li>
          <li><div class="ab-head"><b>슈슈슉 드리블</b><span class="ab-meta">능력2 · 주력 {{c('dribJ')}} · 피해 {{d('dribJ')}} · 상대 방어력 무시</span></div><p>왼쪽, 오른쪽, 왼쪽으로 제치고 들어가요. 상대 자신의 방어력을 무시해요.</p></li>
          <li><div class="ab-head"><b>콜파머 슛</b><span class="ab-meta">능력3 · 주력 {{c('shootJ')}} · 피해 {{d('shootJ')}} · {{p('shootStun')}}% 1턴 정지 · {{t('shootCd')}}턴 쉼</span></div><p>침착하게 감아 차요. {{p('shootStun')}}% 확률로 상대가 1턴 멈춰요. 쓰고 나면 {{t('shootCd')}}턴 동안 못 써요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-geto" aria-labelledby="codexName-geto">
        <p class="eyebrow">상위호환</p>
        <h3 id="codexName-geto">동연</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>뱃속 덩어리</b><span class="ab-meta">처음 {{t('getoStart')}}개 · 최대 {{t('getoMax')}}개 · 방패 {{p('getoShield')}}%</span></div><p>아무거나 꿀꺽 삼켜서 뱃속에 덩어리로 모아 둬요. 자기 턴 {{t('getoEvery')}}번마다 1개를 삼키고, 삼킬 때마다 체력이 {{t('getoFeed')}} 차요. 한 명을 노린 공격이 오면 덩어리 하나가 {{p('getoShield')}}% 확률로 튀어나와 막아서 피해가 {{p('getoCut')}}% 줄어요(주환의 공격은 힘힘힘 때문에 {{round(Math.min(0.9, TUNE.getoCut * TUNE.getoJogo) * 100)}}% 줄어요. 막은 덩어리는 사라지고, 한길의 공격·영역을 펼친 쪽의 공격·홍림의 미세한 틈새는 못 막아요).</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>뱃살 펀치</b><span class="ab-meta">평타 · 피해 {{d('gfist')}}</span></div><p>묵직한 뱃살을 실은 주먹. 크리티컬이 터질 수 있어요.</p></li>
          <li><div class="ab-head"><b>토해 내기</b><span class="ab-meta">능력1 · 주력 {{c('curse')}} · 피해 {{d('curse')}} · 덩어리 1개</span></div><p>덩어리 하나를 토해 내서 덮치게 해요. 뱉은 덩어리는 {{t('outTurns')}}턴 동안 곁에 남아, 동연이 행동할 때마다 따로 달려들어요({{d('bite')}}, 최대 {{t('outMax')}}개). 달려드는 덩어리는 형진의 공부로 줄일 수 없고, 호창의 블록슛에도 안 걸리고, 홍찬의 거울에도 비치지 않아요. 시간이 지나면 다시 주워 먹어요.</p></li>
          <li><div class="ab-head"><b>폭풍 구토</b><span class="ab-meta">능력2 · 주력 {{c('horde')}} · 적 모두 {{d('horde')}} · 덩어리 2개 · {{t('hordeCd')}}턴 쉼</span></div><p>덩어리 둘을 한꺼번에 토해 적 모두를 덮쳐요. 그 둘은 뱉은 덩어리가 되어 바로 달려들기 시작해요.</p></li>
          <li><div class="ab-head"><b>「역류」</b><span class="ab-meta">능력3 · 주력 {{c('uzumaki')}} · 피해 {{d('uzumaki')}} + 덩어리당 {{t('uzuPer')}} · {{t('uzumakiCd')}}턴 쉼</span></div><p>뱃속 덩어리와 뱉어 놓은 덩어리를 전부 뭉쳐 뿜어요({{t('uzuMin')}}개 이상 필요). 쓰고 나면 뱃속이 비어 방패도 물어뜯기도 끊기니, 끝낼 수 있을 때 쓰는 마무리 기술이에요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-jogo" aria-labelledby="codexName-jogo">
        <p class="eyebrow">근육</p>
        <h3 id="codexName-jogo">주환</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>힘힘힘</b><span class="ab-meta">공격력 +{{p('jogoPower')}}% · 상대 방어력 {{t('jogoDefK')}}배</span></div><p>누구보다 힘이 세서 공격력 +{{p('jogoPower')}}%예요. 대신 힘만 믿고 들이받아서, 상대의 방패와 방어력이 주환에게는 {{t('jogoDefK')}}배로 통해요(최대 90%). 동연의 덩어리 방패는 {{t('getoJogo')}}배예요.</p></li>
          <li><div class="ab-head"><b>근육통</b><span class="ab-meta">{{t('scaldTurns')}}턴 · 상대 턴마다 −{{t('scaldDmg')}}</span></div><p>드롭킥·바닥 내려찍기·바벨 낙하에 맞으면 근육통이 {{t('scaldTurns')}}턴 남아요. 근육통이 있는 상대는 자기 턴이 올 때마다 체력이 {{t('scaldDmg')}}씩 줄어요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>근육 펀치</b><span class="ab-meta">평타 · 피해 {{d('jfist')}}</span></div><p>펌핑된 팔로 때려요. 크리티컬이 터질 수 있어요.</p></li>
          <li><div class="ab-head"><b>드롭킥</b><span class="ab-meta">능력1 · 주력 {{c('insects')}} · 피해 {{d('insects')}} · 근육통</span></div><p>날아올라 두 발로 걷어차요. 주력이 거의 안 들어요. 근육통이 이미 있으면 {{t('insectAdd')}}턴 더 늘려요(최대 {{t('scaldMax')}}턴).</p></li>
          <li><div class="ab-head"><b>바닥 내려찍기</b><span class="ab-meta">능력2 · 주력 {{c('erupt')}} · 피해 {{d('erupt')}} · 근육통</span></div><p>바닥을 내려찍어 상대의 발밑을 터뜨려요. {{p('eruptStun')}}% 확률로 상대가 공중에 떠서 1턴 멈춰요.</p></li>
          <li><div class="ab-head"><b>바벨 낙하</b><span class="ab-meta">능력3 · 주력 {{c('meteor')}} · 피해 {{d('meteor')}} · 근육통 · {{t('meteorCd')}}턴 쉼</span></div><p>하늘에서 거대한 바벨을 떨어뜨려요.</p></li>
          <li><div class="ab-head"><b>프로틴 원샷</b><span class="ab-meta">반전술식 · 주력 {{RCT_COST}} · 회복 {{r('rctHeal')}} · 한 판에 {{ch('jogo', 'rctMax')}}번</span></div><p>프로틴을 원샷해 체력을 회복해요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-hyungjin" aria-labelledby="codexName-hyungjin">
        <p class="eyebrow">공부</p>
        <h3 id="codexName-hyungjin">형진</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>공부</b><span class="ab-meta">{{t('studyStart')}}단계에서 시작 · 기술마다 +{{r('studySkill')}}단계 · 최대 {{t('studyMax')}} · 단계마다 공격력 +{{round(TUNE.studyAtk * 10000) / 100}}% · 방어력 +{{p('studyDef')}}%</span></div><p>공부 단계 {{t('studyStart')}}에서 시작해, 기술을 쓸 때마다 {{r('studySkill')}} 올라요(기본 공격은 빼고, 최대 {{t('studyMax')}}단계). 단계마다 공격력 +{{round(TUNE.studyAtk * 10000) / 100}}%, 방어력 +{{p('studyDef')}}%(100단계에서 공격력 +{{round(TUNE.studyAtk * TUNE.studyMax * 100)}}%, 방어력 +{{round(TUNE.studyDef * TUNE.studyMax * 100)}}%). 동연의 뱉은 덩어리가 달려드는 건 공부로 못 줄여요. 처음엔 약해도 뒤로 갈수록 무서워져요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>샤프 찌르기</b><span class="ab-meta">평타 · 피해 {{d('pen')}}</span></div><p>공부하던 샤프로 콕콕 찔러요. 크리티컬이 터질 수 있어요.</p></li>
          <li><div class="ab-head"><b>쪽지 시험</b><span class="ab-meta">능력1 · 주력 {{c('quiz')}} · 피해 {{d('quiz')}}</span></div><p>갑자기 쪽지 시험을 내요. {{p('quizBurn')}}% 확률로 머리가 하얘진 상대는 다음 행동 1번 동안 기본 공격만 써요. 가장 싸게 공부하는 방법이에요.</p></li>
          <li><div class="ab-head"><b>문제집 내려치기</b><span class="ab-meta">능력2 · 주력 {{c('book')}} · 피해 {{d('book')}}</span></div><p>두꺼운 기출 문제집으로 내려쳐요.</p></li>
          <li><div class="ab-head"><b>수능 한 방</b><span class="ab-meta">능력3 · 주력 {{c('exam')}} · 피해 {{d('exam')}} · {{t('examCd')}}턴 쉼</span></div><p>공부한 모든 걸 한 번에 쏟아내요. 수능은 피할 수 없어서, 대도도 도둑 체질로 피하지 못해요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-hochang" aria-labelledby="codexName-hochang">
        <p class="eyebrow">농구</p>
        <h3 id="codexName-hochang">호창</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>블록슛</b><span class="ab-meta">{{p('swatP')}}% · 피해 −{{p('swatCut')}}%</span></div><p>한 명을 노린 공격을 {{p('swatP')}}% 확률로 쳐내서 피해를 {{p('swatCut')}}% 줄여요. 한길의 공격·영역을 펼친 쪽의 공격·홍림의 미세한 틈새, 동연의 뱉은 덩어리가 달려드는 것, 홍찬의 플래시 셀카·인생샷(빛과 사진이라서)은 {{p('photoSwat')}}% 확률로만 쳐낼 수 있어요.</p></li>
          <li><div class="ab-head"><b>속공</b><span class="ab-meta">드리블 돌파가 맞으면 주력 +{{t('hochangFast')}}</span></div><p>드리블 돌파가 맞으면 속공 흐름을 타서 주력이 {{t('hochangFast')}} 차요. 드리블로 주력을 모아 덩크를 꽂는 흐름이에요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>드리블 돌파</b><span class="ab-meta">평타 · 피해 {{d('dribble')}}</span></div><p>낮게 드리블하며 파고들어 밀쳐요. 크리티컬이 터질 수 있어요.</p></li>
          <li><div class="ab-head"><b>크로스오버</b><span class="ab-meta">능력1 · 주력 {{c('cross')}} · 피해 {{d('cross')}}</span></div><p>좌우로 흔들어 발목을 꺾어요. {{p('crossStun')}}% 확률로 상대가 넘어져 1턴 멈춰요.</p></li>
          <li><div class="ab-head"><b>3점슛</b><span class="ab-meta">능력2 · 주력 {{c('three')}} · 피해 {{d('three')}}</span></div><p>멀리서 높게 던져요. {{p('threeCrit')}}% 확률로 클린슛이 들어가 피해가 {{t('threeMult')}}배가 돼요.</p></li>
          <li><div class="ab-head"><b>덩크</b><span class="ab-meta">능력3 · 주력 {{c('dunk')}} · 피해 {{d('dunk')}} · {{t('dunkCd')}}턴 쉼</span></div><p>하늘 높이 뛰어올라 상대를 골대 삼아 꽂아요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-hongchan" aria-labelledby="codexName-hongchan">
        <p class="eyebrow">셀카</p>
        <h3 id="codexName-hongchan">홍찬</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>보정 필터</b><span class="ab-meta">한 판에 1번 · 체력 {{t('filterAt')}} 미만</span></div><p>처음으로 체력이 {{t('filterAt')}} 아래로 떨어지면 셀카에 보정 필터를 씌워 체력을 {{t('filterHeal')}} 회복해요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>셀카봉 휘두르기</b><span class="ab-meta">평타 · 피해 {{d('stick')}}</span></div><p>셀카봉을 쭉 늘려 휘둘러요. 크리티컬이 터질 수 있어요.</p></li>
          <li><div class="ab-head"><b>플래시 셀카</b><span class="ab-meta">능력1 · 주력 {{c('flash')}} · 피해 {{d('flash')}}</span></div><p>눈앞에서 플래시를 터뜨려요. {{p('flashStun')}}% 확률로 눈이 먼 상대가 1턴 멈춰요. 빛이라서 호창의 블록슛에 잘 걸리지 않아요(절반 확률).</p></li>
          <li><div class="ab-head"><b>거울 셀카</b><span class="ab-meta">능력2 · 주력 {{c('mirror')}} · 최대 {{t('mirrorTurns')}}턴 · {{t('mirrorCd')}}턴 쉼</span></div><p>거울을 세우면서 셀카봉을 한 번 휘둘러요(셀카봉 휘두르기의 {{p('mirrorPoke')}}% 피해). 다음에 날아온 한 명 대상 공격은 거울에 비쳐:</p><ul class="sub"><li>그 공격의 피해가 {{p('mirrorCut')}}% 줄어요.</li><li>기술이면 그 피해의 {{p('mirrorBack')}}%가 되돌아가고 주력도 {{t('mirrorCe')}} 차요.</li><li>기본 공격이면 {{p('mirrorBackBasic')}}%만 되돌아가요.</li></ul><p>팀전에서는 동료에게 날아온 한 명 대상 공격도 거울이 대신 받아 줘요. 그때는 효과가 모두 절반이에요(피해 {{round(TUNE.mirrorCut * TUNE.mirrorAllyK * 100)}}% 감소, 기술은 {{round(TUNE.mirrorBack * TUNE.mirrorAllyK * 100)}}%·기본 공격은 {{round(TUNE.mirrorBackBasic * TUNE.mirrorAllyK * 100)}}% 되돌아감). 한길의 공격·영역을 펼친 쪽의 공격·홍림의 미세한 틈새, 대도의 학폭 보내기·돈 훔치기·이어폰 훔치기, 동연의 덩어리가 달려드는 것은 비치지 않아요(거울도 그대로 남아요).</p></li>
          <li><div class="ab-head"><b>인생샷</b><span class="ab-meta">능력3 · 주력 {{c('shot')}} · 피해 {{d('shot')}} · {{t('shotCd')}}턴 쉼</span></div><p>최고의 각도에서 셔터를 눌러요. 사진이라서 호창의 블록슛에 잘 걸리지 않아요(절반 확률).</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-chaeho" aria-labelledby="codexName-chaeho">
        <p class="eyebrow">재능</p>
        <h3 id="codexName-chaeho">채호</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>재능충</b><span class="ab-meta">공격 {{p('talentP')}}% ×{{t('talentMult')}} · 방어 {{p('talentDefP')}}% −{{p('talentDefCut')}}%</span></div><p>노력 없이 뭐든 잘해요. 공격이 {{p('talentP')}}% 확률로 재능 발휘해 피해가 {{t('talentMult')}}배가 되고(크리티컬과는 겹치지 않아요), 한 명을 노린 공격을 {{p('talentDefP')}}% 확률로 대충 막아 피해가 {{p('talentDefCut')}}% 줄어요. 대도의 학폭 보내기·돈 훔치기·이어폰 훔치기는 대충 막을 수 없어요.</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>대충 툭</b><span class="ab-meta">평타 · 피해 {{d('tap')}}</span></div><p>하품하며 대충 쳤는데 아파요. 크리티컬이 터질 수 있어요.</p></li>
          <li><div class="ab-head"><b>한 번 보고 따라 하기</b><span class="ab-meta">능력1 · 주력 {{c('copycat')}} · 피해 {{d('copycat')}}</span></div><p>방금 본 동작을 그대로 따라 해요. 상대가 바로 전에 기술을 썼다면 피해가 {{t('copycatMult')}}배예요.</p></li>
          <li><div class="ab-head"><b>공부 안 해도 1등</b><span class="ab-meta">능력2 · 주력 {{c('first')}} · 피해 {{d('first')}}</span></div><p>1등 성적표를 들이밀어요. {{p('firstBurn')}}% 확률로 멘탈이 나간 상대는 다음 행동 1번 동안 기본 공격만 써요.</p></li>
          <li><div class="ab-head"><b>재능 폭발</b><span class="ab-meta">능력3 · 주력 {{c('prodigy')}} · 피해 {{d('prodigy')}} · {{t('prodigyCd')}}턴 쉼</span></div><p>노력 없이 터지는 최고의 한 방.</p></li>
          <li><div class="ab-head"><b>이게 왜 되지?</b><span class="ab-meta">반전술식 · 주력 {{RCT_COST}} · 회복 {{r('rctHeal')}} · 한 판에 {{ch('chaeho', 'rctMax')}}번</span></div><p>대충 문질렀을 뿐인데 상처가 나아요.</p></li>
        </ul>
      </article>
      <article class="fighter-card" id="card-jahom" aria-labelledby="codexName-jahom">
        <p class="eyebrow">짜파게티</p>
        <h3 id="codexName-jahom">자홈</h3>
        <h4>패시브</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>흥</b><span class="ab-meta">람자홈자홈자홈마다 +1 · 최대 {{t('grooveMax')}} · 흥 1마다 공격력 +{{p('grooveAtk')}}% · 제로투 +{{p('grooveK')}}%</span></div><p>람자홈자홈자홈을 부를 때마다 흥이 1씩 올라요(최대 {{t('grooveMax')}}). 흥은 판 내내 남고, 흥 1마다 공격력이 +{{p('grooveAtk')}}%예요. 제로투는 흥 1마다 피해가 {{p('grooveK')}}% 더 커져요(4급 제한 {{cap(4, 4)}}까지).</p></li>
        </ul>
        <h4>능력</h4>
        <ul class="abil">
          <li><div class="ab-head"><b>짜파게티 채찍</b><span class="ab-meta">평타 · 피해 {{d('hairWhip')}}</span></div><p>고개를 휙 돌려 짜파게티 같은 머리카락으로 후려쳐요. 크리티컬이 터질 수 있어요.</p></li>
          <li><div class="ab-head"><b>짜장 범벅</b><span class="ab-meta">능력1 · 주력 {{c('sauce')}} · 피해 {{d('sauce')}} · {{p('sauceBurn')}}% 기본 공격만</span></div><p>짜장 소스를 상대 얼굴에 끼얹어요. {{p('sauceBurn')}}% 확률로 눈에 들어가서, 상대는 다음 행동에 기본 공격만 해요.</p></li>
          <li><div class="ab-head"><b>람자홈자홈자홈</b><span class="ab-meta">능력2 · 주력 {{c('ramja')}} · 피해 {{d('ramja')}} · {{p('ramjaStun')}}% 1턴 정지 · 흥 +1</span></div><p>주먹을 마이크 삼아 노래를 불러요. {{p('ramjaStun')}}% 확률로 노래가 머리에서 안 떠나 상대가 1턴 멈추고, 자홈은 흥이 1 올라요.</p></li>
          <li><div class="ab-head"><b>제로투</b><span class="ab-meta">능력3 · 주력 {{c('zerotwo')}} · 피해 {{d('zerotwo')}} · 흥 1마다 +{{p('grooveK')}}% · {{t('zerotwoCd')}}턴 쉼</span></div><p>갑자기 제로투를 추다가 그 흐름 그대로 들이받아요. 흥이 많을수록 더 세게 때려요. 쓰고 나면 {{t('zerotwoCd')}}턴 동안 못 써요.</p></li>
        </ul>
      </article>
    <div class="common">
      <h3>공통 규칙</h3>
      <ul class="abil">
        <li><div class="ab-head"><b>대진</b><span class="ab-meta">팀당 1~3명</span></div><p>두 팀이 번갈아 한 명씩 행동하고, 팀 안에서는 돌아가며 나와요. 한 팀이 모두 쓰러지면 끝나요. 너무 길어지면 남은 체력 비율로 판정해요.</p><ul class="sub"><li><b>선공·후공 보정</b> — 먼저 하는 쪽의 첫 공격은 피해가 {{p('firstCut')}}% 줄고, 나중에 하는 쪽은 모두 주력 +{{t('secondCe')}}을 더 갖고 시작해요.</li><li>3명 팀에 특급이 한 명뿐이면, 그 특급은 팀 차례 두 번에 한 번씩 나와요.</li><li>광역기와 영역은 여러 명을 맞히면 한 명당 피해가 줄어요(2명 {{round(TUNE.aoeSplit[1] * 100)}}%, 3명 {{round(TUNE.aoeSplit[2] * 100)}}%).</li><li>직접 조작할 때 노릴 적은 자동으로 정해지고, 발밑 고리가 빛나요.</li><li>반사 피해처럼 양쪽이 한꺼번에 모두 쓰러지면, 그때 행동한 쪽이 판정으로 이겨요.</li></ul></li>
        <li><div class="ab-head"><b>등급</b><span class="ab-meta">특급 · 1급 · 2급<span class="ur"> · 3급</span> · 4급</span></div><p>한길·홍림·야동이 특급, 예성·대도가 1급, 익배·조바오·제웅이 2급<span class="ur">, 형진·호창이 3급</span>, 코윤·규언·재원<span class="ur">·채호·주환·홍찬·동연·자홈</span>이 4급이에요. 특급이 아니면 공격마다 최대 피해가 정해져 있어요.</p><ul class="sub"><li>1급: 평타 {{cap(1, 0)}} · 능력 {{cap(1, 1)}}/{{cap(1, 2)}}/{{cap(1, 3)}}/{{cap(1, 4)}}</li><li>2급: 평타 {{cap(2, 0)}} · 능력 {{cap(2, 1)}}/{{cap(2, 2)}}/{{cap(2, 3)}}/{{cap(2, 4)}}</li><li class="ur">3급: 평타 {{cap(3, 0)}} · 능력 {{cap(3, 1)}}/{{cap(3, 2)}}/{{cap(3, 3)}}/{{cap(3, 4)}}</li><li>4급: 평타 {{cap(4, 0)}} · 능력 {{cap(4, 1)}}/{{cap(4, 2)}}/{{cap(4, 3)}}/{{cap(4, 4)}}</li></ul><p>공격력 증가와 크리티컬은 이 제한에 들어가지 않아요.</p></li>
        <li><div class="ab-head"><b>체력 · 주력 · 회복</b><span class="ab-meta">행동마다 주력 +{{t('regen')}}</span></div><p>체력은 특급 {{ch('gojo', 'hp')}}, 1급 {{ch('kashimo', 'hp')}}, 나머지 {{ch('megumi', 'hp')}}이에요. 주력은 기술을 쓰는 데 들고, 자기 행동이 끝날 때마다 누구나 {{t('regen')}}씩, 게임이 {{t('lateAt')}}턴이 되면 {{t('lateRegen')}}씩 차요. 한길은 주력 {{ch('gojo', 'ceStart')}}으로 시작해 최대 {{ch('gojo', 'ceMax')}}, 나머지는 {{ch('yuta', 'ceStart')}}으로 시작해 최대 {{ch('yuta', 'ceMax')}}이에요(대도는 주력이 없어요). 기본 공격은 주력 없이 쓸 수 있어요.</p><ul class="sub"><li><b>반전술식</b>(주력 {{RCT_COST}}) — 한길 {{ch('gojo', 'rctMax')}}번, 홍림 {{ch('yuta', 'rctMax')}}번, 야동 {{ch('nanami', 'rctMax')}}번, 조바오 {{ch('panda', 'rctMax')}}번, 코윤 {{ch('koyun', 'rctMax')}}번<span class="ur">, 주환 {{ch('jogo', 'rctMax')}}번, 채호 {{ch('chaeho', 'rctMax')}}번</span>. 체력을 크게 회복해요.</li><li><b>자연회복</b>(누구나) — 한 턴 쉬면 다음 턴에 체력 {{r('restHeal')}} 회복. 그 뒤 {{t('restCd')}}턴 동안 다시 못 쉬어요.</li><li>젖어 있으면 어떤 회복도 못 해요.</li></ul></li>
        <li><div class="ab-head"><b>공격력 · 방어력</b><span class="ab-meta">±N% · 방어력은 최대 {{p('defCap')}}%</span></div><p><b>공격력 +N%</b>면 주는 피해가 N% 늘고, <b>방어력 +N%</b>면 받는 피해가 N% 줄어요. −면 반대예요. 지금 붙어 있는 걸 모두 합친 값이 캐릭터 이름 아래에 나와요.</p></li>
        <li><div class="ab-head"><b>크리티컬</b><span class="ab-meta">평타 {{p('bfBase')}}% · 피해 {{t('bfMult')}}배</span></div><p>평타가 {{p('bfBase')}}% 확률로 {{t('bfMult')}}배 피해로 터져요. 방어력을 무시하고, 주력 +{{t('bfCe')}}, 맞은 상대는 {{p('bfStun')}}% 확률로 1턴 멈춰요.</p></li>
        <li><div class="ab-head"><b>기본 공격만</b><span class="ab-meta">다음 행동 1번</span></div><p>몇몇 기술(한길의 허둥지둥, 규언의 「어어?」 드리블 등)에 걸리면 다음 행동에 기본 공격만 할 수 있어요.</p></li>
        <li><div class="ab-head"><b>영역전개</b><span class="ab-meta">주력 특급 {{t('domCost')}} · 그 외 {{t('domCostLow')}} · {{t('domFrom')}}턴부터 · {{t('domTurns')}}턴 동안</span></div><p>한길·홍림·야동·제웅·익배·코윤의 필살기예요. 게임이 {{t('domFrom')}}턴이 되면 펼칠 수 있어요.</p><ul class="sub"><li>펼치는 순간 적 모두에게 영역의 공격이 들어가요. <b>영역의 공격과 효과는 막거나 피할 수 없어요.</b></li><li>{{t('domTurns')}}턴 동안 열려 있고, 그동안 펼친 쪽은 공격력 +{{p('domBuffDmg') - 100}}%에 영역마다 고유한 효과가 걸려요.</li><li>다시 펼치기: 영역이 <b>끝난 뒤</b> 자기 턴 {{t('domCdAfter')}}번이 지나야 해요.</li></ul><ul class="sub"><li><b>모루 지옥</b>(한길) — 적 모두 정지</li><li><b>소인국</b>(홍림) — 홍림 공격력 +{{p('swordSelfAtk')}}%, 방어력 +{{p('swordSelfDef')}}%</li><li><b>오줌받아라</b>(야동) — 맞을 때마다 젖음(겹당 공격력·방어력 −{{p('peeAtk')}}%, 회복 불가)</li><li><b>광대지옥</b>(제웅) — 적이 준 피해의 {{p('hellBack')}}%를 자기가 입음</li><li><b>밤샘 피시방</b>(익배) — 적의 주력 소모 {{t('gardenCost')}}배</li><li><b>사회주의</b>(코윤) — 적의 공격력·방어력 증가가 사라지고, 코윤 방어력 +{{p('socialSelfDef')}}%</li></ul></li>
        <li><div class="ab-head"><b>영역 대결</b><span class="ab-meta">즉시 판정</span></div><p>상대가 영역을 펼칠 때 나도 펼칠 수 있으면 맞받아칠 수 있어요. 직접 조작이면 <b>영역전개 · 간이영역 · 무시</b> 중에 골라요(영역전개 부적에 이길 확률이 나와요). 맞받아치면 그 자리에서 바로 승패가 정해져요.</p><ul class="sub"><li>이길 확률은 두 영역의 세기 비율로 정하고, 남은 주력이 10 많을 때마다 {{round(TUNE.clashCe * 1000)}}%p씩 더해져요({{round(TUNE.clashP[0] * 100)}}~{{round(TUNE.clashP[1] * 100)}}%). 세기: 한길 {{ch('gojo', 'domStr')}} · 홍림 {{ch('yuta', 'domStr')}} · 야동 {{ch('nanami', 'domStr')}} · 제웅 {{ch('nobara', 'domStr')}} · 익배 {{ch('megumi', 'domStr')}} · 코윤 {{ch('koyun', 'domStr')}}.</li><li>내가 펼칠 때도 맞받아칠 수 있는 적이 있으면, 영역전개 부적에 그 적과 대결할 때의 승률이 나와요.</li><li>이긴 영역만 혼자 펼친 것처럼 열려요(첫 공격과 효과, {{t('domTurns')}}턴).</li><li>진 쪽은 주력만 쓰고 영역이 열리지 않아요. 다시 펼치기까지 자기 턴 {{t('domCdAfter')}}번을 기다려요.</li></ul></li>
        <li><div class="ab-head"><b>간이영역</b><span class="ab-meta">누구나 · 주력 {{t('simpleCost')}}</span></div><p>적이 영역을 펼치는 순간 막아서, 영역의 첫 공격 피해를 {{100 - p('simpleDmg')}}% 줄이고 그 영역이 {{t('simpleTurns')}}턴만 열리게 해요. 영역의 효과는 그대로 받아요. 직접 조작이면 상대가 영역을 펼칠 때 쓸지 골라요.</p></li>
      </ul>
      <p class="note">매 판은 무작위예요. 승률은 승률 탭이나 1000판 돌리기로 볼 수 있어요(최적화 모드에서는 100판).</p>
    </div>
`;
(() => {
  const num = v => (Number.isInteger(v) ? v : Math.round(v * 1000) / 1000);
  const H = {
    d: mv => (MOVES[mv].min === MOVES[mv].max ? String(MOVES[mv].min) : MOVES[mv].min + '–' + MOVES[mv].max), c: mv => MOVES[mv].cost, six: n => costOf({ id: 'gojo', sixEyes: true }, n),
    t: k => num(TUNE[k]), p: k => Math.round(TUNE[k] * 1000) / 10, r: k => TUNE[k][0] + '–' + TUNE[k][1],
    dr: k => r5(Math.round(TUNE[k][0] * TUNE.domDmgK)) + '–' + r5(Math.round(TUNE[k][1] * TUNE.domDmgK)), // (V77) a domain's hits, with its +N% (domDmgK) // p: a whole percent, or one decimal (공부 1.5%)
    ch: (i, k) => CHAR[i][k], sk: (k, f) => SHIKI[k][f], round: Math.round, cap: (g, i) => SLOT_CAP[g][i]
  };
  const keys = Object.keys(H), vals = keys.map(k => H[k]);
  const html = CODEX_T.replace(/\{\{(.*?)\}\}/g, (_, e) => String(new Function(...keys, 'return ' + e)(...vals)));
  $('chBody').innerHTML = html.replace(/<h3 id="codexName-/g, '<h3 class="cname" id="codexName-');
  // each card in its fighter's colours
  for (const id of IDS) { const c = $('card-' + id); if (c) { c.style.setProperty('--fc', FX[id].col); c.style.setProperty('--fh', FX[id].hi); c.style.setProperty('--fi', FX[id].ink); } }
})();
