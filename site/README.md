# 장애대전 3D — code map

Every file here is published exactly as it is: no build step. To change something, edit the one file
that owns it and republish only that file (Artifact publish with this artifact's `url`, `file_path`
= the page, and `files` = just the changed paths; files left out stay as they are).

Scripts load in the order listed in `index.html`. They are plain scripts sharing one global scope, so
a file may use anything from a file listed before it at load time, and anything at all inside
functions that run later.

## V50 to V5.3: published straight to this artifact (the repository was out of reach; from V88 (5.0) the GitHub repository, branch `jangae`, holds the same files)

**Version numbers (V5.2, the user's rule):** a big update adds 1, a small one 0.1; before the game took its present shape it is 베타 0.x.
The entries below keep the old V-numbers; this is how they map (`UPDATES[].old` in `js/app/updates.js`, `verName()` turns an old
label in a saved game into the new one):

| New | Old | New | Old | New | Old |
|---|---|---|---|---|---|
| 베타 0.1–0.4 | steps 1–4 (to V28) | V2.0 | V47 (연출 대개편) | V3.4 | V71–V72 |
| 베타 0.5 | V29–V30 | V2.1 | V48 | V4.0 | V77 (관리자 모드와 미출시 탭) |
| 베타 0.6 | V31 | V2.2 | V49 | V4.1 | V78 |
| 베타 0.7 | V32–V33 | V2.3 | V50–V51 | V4.2 | V79 |
| 베타 0.8 | V34 | V2.4 | V52–V54 | V4.3 | V80–V81 |
| V1.0 | V35 (3대3 팀전) | V2.5 | V55–V57 | V4.4 | V82–V85 |
| V1.1 | V43 | V2.6 | V58–V59 | V4.5 | V86 |
| V1.2 | V44 | V2.7 | V60–V64 | V4.6 | V87 |
| V1.3 | V45 | V2.8 | V65 | V5.0 | V88 |
| V1.4 | V46 | V3.0 | V66 (등급·체력·영역 재설계) | V5.1 | V89 |
| | | V3.1–V3.3 | V67, V68, V69–V70 | V5.2 | this one |

V5.3 (the user's list: the V89 check's items 1, 2, 3 and 5; difficulty fixed at 보통; better graphics. Engine results unchanged: golden `3740 fights b578584b764dae64` as in V5.2; manual `120 manual fights, 1760 stops e2019bbd30582726` (the stops now carry the domain card's odds); PRE as in V5.2):
- The 영역전개 talisman's letter is 영 (`SK_K.domain`; it fell back to 부). 익배's 가스라이팅 reason says 최홍림, not the old name. The codex's 대진 says what a double KO does (the side that acted wins on 판정, `winner = … me.team`).
- Opening my own domain (`domRisk` in the engine, on the hand's `domain` option): `p` (my odds) and `vs` (the enemy most likely to answer: the strongest domain that `canAnswer`, as `domain()` asks); the card reads 「대결 승률 N%」 (answering, still 「승률 N%」). AI choices don't read it (golden unchanged).
- Difficulty: the 상대 난이도 card, `playDiff`, `diffOpts` and feats' `hard` are gone; 대전 always runs at 보통 (`DIFF` stays in the engine for the tools). The codex's 난이도 entry is gone.
- Graphics (`core.js`, `world.js`, `body/fighter.js`): (1) with the glow on, the frame is drawn into a 4× multisampled target (`WebGLMultisampleRenderTarget`, WebGL2), so edges are antialiased again (the renderer's own AA only reached the screen; V85 left this open); (2) a grade pass after the glow (`GRADE_SHADER`: saturation 1.1, contrast 1.06, cool shadows / warm highlights, a soft vignette), before the impact pass; (3) the fighters' materials (`Fighter.mat` → `toonRim`) get a thin cool rim light where the surface turns from the camera, added before the 0.86 cap so no model reaches the glow. 최적화 모드 has no glow pass, so (1) and (2) are off there, as is the slow-device fallback (it drops the glow pass first).

V5.2 (the user's list: the version numbers as above, gathering small updates that belong together; 한길's 크리에이티브 모드 also cuts his domain cooldown to 4; in a fight the hand shows on my turn only, and the narration takes its place otherwise; a shorter line for 업데이트 on the home screen; every fighter's damage down, the strong blows the most (the user picked: max ≥250 −15%, 180–249 −10%, 130–179 −5%, domains too); the 영역 대결 band replaced by something else. PRE recomputed, 10000 per pair):
- Damage (`MOVES` min/max of every move in a hand, and the summon's `mahoraga`; r5): 한길 용암 양동이 110–140 → 105–135, 피스톤 펀치 145–180 → 130–160, 다이아 검 265–320 → 225–270, 폭탄 블록 310–370 → 265–315; 홍림 정강이 120–150 → 115–145, 고함 115–140 → 110–135, 점프 어퍼컷 225–275 → 190–235, 163의 분노 260–315 → 220–270; 야동 하이힐 135–165 → 130–155, 뽀뽀 180–220 → 160–200, 드레스 회오리 165–210 → 150–190, 여장괴물 강림 330–390 → 280–330; 대도 돈 115–140 → 110–135, 이어폰 135–170 → 130–160, 학폭 175–210 → 160–190; 예성 피지 폭풍 105–150 → 100–145, 고름 레이저 165–210 → 150–190; 제웅 찌르기 115–130 → 110–125, 드릴 140–160 → 135–150, 승천 165–200 → 150–180, 미사일 230–270 → 195–230; 익배 스카ㄱㄱ 110–150 → 105–145, 최홍림 앙잉 120–160 → 115–150; 조바오 드럼통 폭탄 160–200 → 145–180; 재규 규언 소녀 슛 100–145 → 95–140, 재원 슈슈슉 115–150 → 110–145, 콜파머 150–190 → 135–170; 코윤 좌파 레프트 135–170 → 130–160; 동연 역류 130–170 → 125–160; 주환 내려찍기 105–140 → 100–135, 바벨 145–180 → 130–160; 호창 3점슛 115–135 → 110–130, 덩크 165–180 → 150–165 (150–160 would have been a spread of 10; the rule is 15 at least); 형진 문제집 105–140 → 100–135, 수능 140–175 → 135–165; 홍찬 인생샷 140–180 → 125–160; 채호 1등 105–140 → 100–135, 재능 폭발 140–180 → 125–160. Domains' base ranges ×0.85: `voidDmg` 230–290 → 195–245, `toiletDmg` 250–310 → 215–265, `swordDmg` 90–125 → 75–105, `hellDmg` 80–100 → 70–85, `gardenDmg` 65–95 → 55–80 (`domDmgK` 1.2 stays). Moves already out of slot order before (홍림 고함 < 정강이, 야동 회오리 < 뽀뽀, 동연 폭풍 구토 < 토해 내기) are left as they were.
- 크리에이티브 모드 (`sixEyesDomCd` 4): `domWait(f)` is the turns still to wait — `domCd` counts down from `domCdAfter` (8) as before, and 한길 with `sixEyes` waits only 4 of them, so losing the mode mid-wait puts the full 8 back. Every reader of `domCd` (`canAnswer`, `canDomain`, the reasons on the cards, the AI's 주력 keep) reads `domWait`.
- The hand (`renderSkills(null)` sets `.dock.wait`): off my turn the hand keeps its grid cell but is `visibility:hidden` (the face-down cards still hold its height, so the dock and the camera never move), and the narration (`.cap`) moves into the same cell, a little larger (4 lines; 2 on a short landscape screen). On my turn it is as before.
- 영역 대결 (`doClash`): the `#clashSplash` band and its CSS are gone. In the scene: a 「영역 대결」 callout, each owner's odds (「승률 N%」) tagged over his head, both domain spheres, and the seam flashing the two colours by turns, slower and slower, stopping on the winner's (the engine now puts `w` on the `clash` event); `clashWin` then breaks the other one as before.
- Home: 업데이트's line is `V5.2 · 버전별로 바뀐 점` on one line (`.mm.slim .mm-t span`: 12px, no wrap). 업데이트 screen: `isMajor` seals get a gold ring, `베타` labels are smaller, the undated beta steps are their own group 「베타」, the count is every entry.


V50 to V87 were made from this artifact's own files because the GitHub repository could not be reached from the session. So **the files here are newer than the repository's last commit (V49)**. To bring the repository up to date: copy every file of this artifact over the repository's `site/` (read `index.html` without the document skeleton the publish adds around it — the file itself starts with the `<!-- 장애대전 3D ...` comment), then run `node dev/check.js`, `node tools/build.js` and `node dev/manual.js`, and add V50 to V86 to `CLAUDE.md` (V50.1 adds `js/body/motion.js` and V50.3 adds `js/app/feats.js`: copy them too, and add them to the file list there).

V50 in short (for `CLAUDE.md`):
- Text fixes: taglines of 홍림 (no more "다섯 잔의 우유"), 제웅 (no 리바운드), 조바오 (no 야식 부활), 예성 (the 대폭발 isn't 특급); the 흑섬 log no longer says 「흑섬 존」 (and says it goes through defence); 채호's talent chip no longer lights up under half HP; a 고함 that fells its target (or lands on 대하율) no longer says 「버텨 냈다」; 고함 now shows its damage number and a dodge reads as a dodge.
- Decisions on the open points: 미세한 틈새 reaches every attack of 홍림, 고함 and 따라 하기 included (`gapRoll` in the engine); 사춘기 대폭발 no longer counts as 특급 anywhere (`atkGrade`/`defGrade`), so 예성 keeps his 1급 limits through it (stated in the codex). "10턴" for 미세한 틈새 stays game turns (the number in the middle of the HUD).
- 특급 damage up about 5%: 한길 곡괭이질 65–85, 용암 양동이 80–115, 피스톤 펀치 115–150, 다이아 검 220–270, 폭탄 블록 245–300, 모루 지옥 140–200; 하율 겨드랑이 펀치 95–145, 방귀 165–220, 발냄새 205–265, 양말 투척 300–355, 한 달 안 씻은 몸 380–435, 코딱지 35–65, 쓰레기장 85–115; 홍림 정강이 차기 105–135, 「내려다보지 마」 100–125, 점프 어퍼컷 205–250, 163의 분노 235–290, 앙잉 40–60, 소인국 95–120, 따라 하기 상한 370.
- PRE recomputed (10000 per pair): 하율 95.4 ≥ 한길 93.6 > 홍림 85.2 >> 예성 70.9 ≥ 익배 64.9 > 2급 43–47 > 3급 28–34 > 4급 24–26; 하율>한길 65, 한길>홍림 92, 하율>홍림 82.

V50.1 in short (motions only; the rules, numbers and PRE are V50's):
- A pose change now runs down the body (`LEAD` in `js/body/motion.js`): hips and legs arrive first, then the trunk, the arms, the hands last, so every swing comes from the hips. Every joint still ends on time, so the choreography's timing is untouched.
- The head and hands ride springs behind the pose and carry a little past the end of a fast move (`FOLLOW`); a blow from the side also twists the trunk (`tw` spring).
- Basic attacks (`doMeleeNoHop`): a wind-up coils slow-fast-slow, a blow snaps out, the last blow carries a little past and settles back (`EASE.back`).
- The walk and run: the pelvis swings with the stride and the shoulders against it, the head stays level and looks ahead, heels strike and toes push off, the elbows pump. Turning on the spot, the feet step round instead of sliding. The feet let go of (and take hold of) the floor gradually on a jump instead of popping.
- Standing about in a fight, each fighter now and then does a little thing of their own (`FIDGET`: 한길 rolls his neck, 하율 sniffs his armpit, 홍림 goes up on his toes, 대도 glances about, 채호 yawns…). Only while nobody is acting; any move, blow or step ends it at once.
- A finished fighter's knees go first (`P.buckle`, feet kept on the floor), then the body tips over onto its back, the legs straightening last (`doKo`). Skipping to the end lays anyone caught mid-fall flat.
- Fix: the KO itself now plays in a fight. Before, the stage synced to the finishing blow's snapshot (hp 0) and laid the body down at once (it snapped flat), so `doKo`'s fall, slow motion and 「전투 불능」 never ran. Now `syncWorld` only holds a felled fighter (`koDue`) and its 'ko' event plays the fall; skipping to the result still lays it down at once.
- The winners keep celebrating while the result is up (`CHEER`: a pumped fist, little hops, a roar, a flex, or a slow sway for the cool ones).
- None of it runs with reduced motion.

V50.2 in short (a polish pass; no rule or number changed, PRE is V50's):
- Phones: the status chips under each HUD plate show only whole chips, and whatever doesn't fit folds into one 「+N」 (the box used to cut a row in half, and a long chip ran off the edge; `fillChips` in `stage.js`, measured again on resize). The hand's header reads 「HP 1085 · 주력 180」 so the 주력 stays in view; a sealed talisman gives its reason in two lines, with the 封 seal over its character; the caption shows three lines of the narration; the 「노릴 상대」 label gives its room to the target buttons.
- The result has a board of who did what (`battleStats` / `showBoard` in `battle.js`, from the engine's snapshots): damage dealt by each fighter as a bar, knock-outs (the last one to take HP off a fighter before it fell), and an MVP badge for the most damage. Damage soaked by 대하율 counts; a blow 거울 sends back counts for 홍찬; self-inflicted damage counts for nobody.
- 1000판 runs a slice at a time (about 25 ms each) with a progress bar instead of freezing the page for seconds on a phone, and the 3D behind the sheet holds still while it runs (`SIM_BUSY`, checked in `boot.js`); closing the sheet or starting again stops a run. Same seeds, same results.
- A phone on its side (short, wide screens: `max-height:520px` and wider than 520px): the HUD plates shrink to one line of chips, the face-down hand folds away while the other side moves, the caption steps aside while you pick, the talismans and the result panel get shorter. Before, the caption and the hand covered the whole picture on your turn.
- Fix: a fighter still flying from a blow is no longer steered back to its place (and turned) by the formation in mid-air. `doAct` lets go of the target when the move ends, which can be before the knock-back lands.

V89 (the user's list: 익배 2급; 한길 「건축왕」 → 「마크왕」; drop 방패's half strength against another 특급; codex: drop 홍림's "stopped even as a giant" and "따라 하기 also when not a giant" lines, cut what isn't needed and write what is; unreleased fighters ordered higher grade first; the 업데이트 screen hides unreleased names outside 관리자 모드; domain damage +20%; every domain cooldown 8 turns; 영역 대결 reworked into 즉시 판정; check and fix the codex. PRE recomputed, 10000 per pair):
- 영역 대결 = 즉시 판정 (`domain` in the engine): when an enemy answers with its own domain both pay, and `clashOdds(a, b)` settles it on the spot: `domStr` share (한길 4, 홍림·야동 3, 제웅 2, 익배 1) + `clashCe` (0.002) × the 주력 difference left, within `clashP` [0.1, 0.9]. Events `clash` (`p`: the caster's odds in %) then `clashWin` (`w`, `l`, `p`); then only the winner's domain opens, as if alone (`domainBlow` + `domainEffect`, `domTurns` 5, `simpleTurns` after a 간이영역). The loser's domain never opens; its cooldown starts at once. Gone: 영역 줄다리기 (`clashPush`, `clashEnd`, `clashG`, `clashWith`, `clashLead`), 영역 강화 (`clashUp`), 영역 붕괴, the clash bar (`clashBarSet`, `#clashBar`, `.clashbar` CSS), and the old keys `clashTurns`, `clashWin`, `clashGoal`, `clashPush`, `clashRand`, `clashUp*`, `clashWinTurns`, `clashBurn`, `clashFirst`, `clashCost`. `domOn(f)` is just `f.dom > 0`.
- The answer: a player's 영역전개 card shows its odds (`opts[].p`, `mvNote`: 「승률 N%」); the AI answers (`clashAnswer` 85%) when its odds are `clashMinP` (0.4) or better and the first blow wouldn't fell it where 간이영역 would keep it standing. The splash says 「즉시 판정 · 이길 확률 A n% : m% B」.
- Balance (asked): `domDmgK` 1.25 → 1.2 and `DOM_CAP` 375 → 360 (300 with +20%); `domCdAfter` 5 → 8 for everyone (`domCdSp` removed: 특급 had none); `spShield` (and `spSix`) removed: 방패 and 크리에이티브 모드 hold the same against every grade; 익배 `GRADE_N`/`GRADE_OF` 3 → 2.
- 1:1 vs the released fighters (200 a pair) V87 → V89: 한길 87.2 → 95.3, 홍림 86.6 → 79.2, 야동 80.6 → 80.1, 익배 30.4 → 31.4, 제웅 19.8 → 19.1; 특급 among themselves 한길:홍림 51 → 88, 한길:야동 60 → 80, 홍림:야동 67 → 57. With domains off 한길:홍림 is 38 → 86, so the jump is the 방패 change. Everyone else within about 1 (홍찬 13.8 → 14.9 the most).
- Lists (`IDS` in core.js): the released by PRE as before, then the unreleased by grade (high first), then PRE. 업데이트 (`updLine`): an unreleased fighter's name in a line is `.un` (`.un-n` the name, `.un-m` 「???」), swapped by `body.admin` in CSS.
- Codex: 한길 eyebrow 마크왕 (also `FX.gojo.jp`); the half-strength lines gone from 방패 and 크리에이티브 모드; 모루 지옥 no longer names a clash duration; 홍림's two lines gone; common rules rewritten for 등급 (익배 2급), 영역전개 (8-turn wait for all), 영역 대결 (즉시 판정, odds and strengths from the engine), 영역 강화 removed. Fixes: 「필중이나 모든 방어를 무시하는 공격」 → the actual attacks (한길's, a domain owner's, 홍림's 미세한 틈새) in 동연·호창·홍찬; 익배 PC방's 「술식 소진」 → 「기본 공격만 효과」; 대도's 「형진의 수능 한 방」 wrapped in `.ur` (it showed outside 관리자 모드); 홍찬's mirror poke 「(피해 100%)」 → 「(셀카봉 휘두르기의 100% 피해)」.
- Tests: engine fuzz 1000 (no new problems), golden `3740 fights 62cbed81dd94d51e`, manual `120 manual fights, 1631 stops 0ae2b629ee610887`, a manual fight in the browser (the answer hand with odds, the splash, no errors), the 업데이트 masking, every screen, the single HTML.

V88 (the user's list: hand over to Claude Code; nothing in the game changed): the project moved to a new session; the files went to the GitHub repository, branch `jangae`, with the handover document `장애대전_인수인계.md` and the tools.

V87 (the user's list: 호창 3급; balance the domains without nerfing a fighter for having one; the player answers an enemy domain with 영역전개, 간이영역 or 무시; 영역 대결 reworked into 영역 줄다리기, 5 turns):
- 영역 대결 (`domain`, `clashPush`, `clashEnd` in the engine): both first blows land as before, then neither domain works (필중 상쇄: every effect reads `domOn(f)`, open and not clashing). On each turn it acts, an owner pushes the bar `clashPush[grade]` (특급 30, 1급 25, 2급 20, 3급 15, 4급 10) + 0–`clashRand` (15), from its own side (`clashG`, ±`clashGoal` 100). The opening turn doesn't push, so each side pushes 5 times. Reaching the end wins at once (`why: 'goal'`); after `clashTurns` (5) of the caster's turns the side ahead wins (`'time'`, a tie is a coin toss); an owner falling ends it too (`'ko'`). The winner's domain then works for `clashWinTurns` (4: its effect starts on the spot, `domainFx`); the loser's breaks (`domEnd` why 'clash') with 영역 붕괴 (burnout 1: its next action is a basic strike). The old random `clashWin` chance is gone (TUNE.clashWin 0, kept for old texts).
- 영역 강화 (`clashUp`, only while clashing, 주력 `clashUpCost` 20): in place of its action an owner pushes `clashUp` (25) harder. The AI weighs it by how likely the push still swings the end (`clashUpV`: where the bar should stop without it, from both sides' pushes left) times both sides' hitting power (`clashUpK` 0.2); it presses it on about a third of its turns.
- The answer to an enemy domain (`replyOf`): a player's fighter is asked (a `pending` with `reply`: the opener's id, and opts `domain` (when it has one), `simple`, `ignore`; the engine stops with `PEND` and the page re-runs with the pick, like any other pick); the AI answers with its domain (`clashAnswer` 85%, when it pushes no weaker than one grade below), else 간이영역 when worth it, else lets it be. New: the AI no longer answers into a first blow that would fell it when 간이영역 would keep it standing, and it doesn't open a domain into an answer whose first blow would fell it (`domV` × 0.3).
- Balance: 모루 지옥 `voidDmg` 190–250 → 230–290; 오줌받아라 `toiletDmg` 195–255 → 250–310, 젖음 `peeAtk`/`peeDef` 0.12 → 0.15; below 특급 a domain costs `domCostLow` 40 (특급 `domCost` 50). Grades: 호창 `GRADE_N` and `GRADE_OF` 4 → 3; 형진's label (`GRADE_OF`) 4 → 3 to match the engine (V81 made him 3급, the label was missed).
- 1:1 vs the released fighters (200 a pair) before → after: 한길 92.7 → 87.2, 홍림 85.6 → 86.6, 야동 73.6 → 80.6, 제웅 17.9 → 19.8, 익배 27.9 → 30.4, 호창 30.6 → 30.3 (3급: 재규 26.9); 특급 among themselves 한길:홍림 67 → 51, 한길:야동 83 → 60, 홍림:야동 84 → 67. Every other fighter within 2 (예성 43.0 → 41.2 the most).
- Page: the answer is a hand of three talismans (`renderSkills` with `p.reply`: 「상대 X의 영역전개!」); 영역 강화 is a talisman during a clash. The clash bar (`clashBarSet`) has a gauge under it (`.cb-g`: the left owner's colour up to `--p`, the seam where they push) and the turns left; `doClashPush` tags each push (영역 강화 with a pose and a swirl); the splash, captions and codex explain the new rules (`영역 대결`, `영역 강화`, `간이영역`, the domain costs).
- PRE recomputed (10000 per pair). Tests: engine fuzz (no new problems), the player's three answers in the engine, a manual fight in the browser (the answer hand, the gauge, 영역 강화; no errors), the single HTML.

V86 (the user's list: an 업데이트 screen that shows what each version changed, with keywords for its kind of update; no rule or number changed, PRE as in V81):
- Home: a slimmer 업데이트 plaque under 도감 (`.mm.slim`); its line shows the newest version and its keywords. On a short phone (`max-height:700px`, portrait) the picture above the menu is 35vh instead of 41vh so all four plaques stay in view (at 360×640 the fourth was cut off).
- `js/app/updates.js`: `UPD_KINDS`, the user's seven keywords and what each means (밸런스 패치, 버그 수정 (the user dropped 「(핫픽스)」), 콘텐츠 업데이트, 시스템 기능 업데이트, 그래픽, 사운드 업데이트, 최적화 패치, 편의성 패치), and `UPDATES`, every version from V50 to V86 written for players (from this README), each with its keywords. A new version goes at the top of `UPDATES`.
- The screen (`#vUpd`, `renderUpd`): the keywords as chips with how many versions have each; a tap shows only those versions and what the keyword means, a second tap shows all again. Each version is a card with its keywords and a 최신 mark on the newest. The roster stands behind it.
- Notes leave out the fighter removed in V67 by name. Versions before V50 have no record here, and the screen says so.
- Whole version numbers only on that screen (the user's rule): a decimal version shows as the next whole number while it is free — V50.1–V50.5 as V51–V55, V56.1 as V57, V58.1 as V59, V58.2 as V60 — and V66.1 is folded into V66 (V67 was taken). The history below keeps the numbers the versions were made with.
- Dates and a new look (the user asked for both): each version has `d`, the day it came out — the first time it was published, in Korean time (UTC+9) — shown with its weekday; a version renumbered above keeps the day of its decimal version. On top, three numbers (updates, changes, days). The list is a timeline: a group a month (with how many are shown), a line with a dot in the main keyword's colour, the version as a cinnabar seal, a small line drawing on each keyword chip, and the newest on paper like the home screen's main plaque. Cards come in one after another when the screen opens and when a keyword is tapped (very short with reduced motion or 최적화 모드). Korean lines break between words (`word-break:keep-all`).
- History and which change is which kind (the user asked for both): `UPDATES` now holds every version the user's notes and an earlier summary give — V43 to V49 (V43.1 and V43.2 as V44 and V45, by the rule above) and V29 to V35 — and the four steps before them (1단계 최강 vs 저주의 왕 · 2D, 2단계 주술 대전 · 2D, 3단계 주술대전 3D, 4단계 장애대전 3D up to V28), all with the removed fighter left out by name (their summon is 「소환수」). Days are only where this artifact's publishes give them (V45 on); the rest are grouped as 날짜 기록 없음 and 처음부터 V28까지. A version's changes are now kept by keyword (`c: { key: [lines] }`): each card shows a keyword chip with its lines beside a bar of its colour, and a tapped keyword shows only that kind's lines. Some lines were split or moved so each sits under the right keyword (a few versions gained or lost a keyword this way, e.g. V66 art for 야동's looks, V78 qol for the codex handle). On top: versions, changes and the newest day. The note at the bottom now says versions without a record are missing.
- Tests: the screen at 360×640, 390×844, 844×390 and 1280×800 (no errors, no sideways overflow, the filter and back work), every screen and button, a smoke run, the single HTML offline.

V85 (the user's list: fix what the bug hunt after V84 found, as judged necessary; engine results checked identical, PRE as in V81):
- Hitches at the techniques: three.js deleted a shader program as soon as the last material using it was disposed, and every effect disposes its materials when it ends, so most techniques compiled the same programs again (24 to 34 in a 3-on-3 fight, 5 to 20 ms each). `core.js` now keeps every program once compiled (one extra use is added as it is made), so each one is compiled only once a visit.
- Particles: the two pools sent all 6,600 slots to the GPU every frame (about 210 KB), even with nothing alive. Now only the live particles are sent (`updateRange`), and nothing when a pool is empty.
- Fix: a broken save of the teams (not two lists) stopped the 매칭 screen from loading. `makeTeams` now always starts from two teams.
- Fix: 주환's 바벨 낙하 never disposed the small barbell he lifts (seven geometries stayed in memory each throw).
- Unused code removed: engine `simple` and `raw`; `garden` in `battle.js` (밤샘 피시방 has not locked the hand to the basic strike since V68, when it became double 주력); the second `garden` in `FIN`; the empty `voidStreaks` group and its dead update (`world.js`).
- Left as they were: the bloom pass draws into targets without antialiasing, so the canvas antialias does nothing while it is on (changing it changes the picture); the automatic quality step-down (how fast it reacts and that it is not remembered is a design choice); the text signs (each word is drawn once and kept, so it is uploaded once).
- Tests: engine golden hash over 3,740 fights (`0813dfe61fcc382c`, unchanged), 120 played-by-hand fights with 1,553 stops (`6ccc71a8bcd36ab1`, unchanged), the status chips over 48,865 snapshots (unchanged), one 3-on-3 fight measured before and after (shader programs compiled during the fight 29 to 7, the 7 being first uses; GPU buffer upload per frame, median 210 KB to 9 KB), four 주환 fights (no barbell left in memory), old and broken saves (every screen opens), every screen and button at 360×740, the matrix comparison, a smoke run.

V84 (the user's list: do the three items V83 left open, keep the code simple and clear out what is not needed; engine results checked identical, PRE as in V81):
- The 8 unreleased fighters' bodies are no longer built at start-up: each is made the first time something asks for it (`lazyBody`, `stage.js`; about 15 ms each). `CAST` lists the bodies built so far in the usual order, and the loops over every body (update, rim lights, hiding, the menu flourish) go over it. Start-up builds 8 bodies instead of 16 and the scene holds about 3,400 objects instead of 5,300; with 관리자 모드 on, a body is built when it is first shown. 동연's curse wisps no longer look at his body unless he has curses out.
- One attack formula: `duoAtk` and `atkBonus` moved to the top of `engine.js` and the status chips (`chips.js`) call them, instead of keeping their own copy (`duoAtkOf`, `atkUpOf`) that had to be changed in step.
- `simulate`'s turn loop (about 200 lines) is four named parts: `turnStart` (what happens before the move, even on a stopped turn), `takeTurn` (the move and the extra actions), `afterAction`, `turnEnd` (the countdowns). The per-move cooldown list is built once (`CD_KEYS`) instead of every turn.
- Unused code removed: `cutLine` (fx.js), engine `evolveUp`, `unseen`, `canFuga`, `canWorld`, `allNails`; `infVs` (it only passed through to `infinityUp`).
- Tests: engine golden hash over 3,740 fights (`0813dfe61fcc382c`, unchanged), 120 played-by-hand fights with 1,553 stops (same picks, same results as V83), the status chips over 48,865 snapshots (same as V83), 관리자 모드, every screen and button at 390×844, the matrix comparison, a smoke run.

V83 (the user's list: optimise the code — analysis first, a plan the user approved, one change at a time, nothing that changes what the game does; engine results checked identical, PRE as in V81):
- Per frame, three.js worked out the world position of every object in the scene, hidden or not; about 4,400 of 5,300 are hidden at any time (fighters not in the fight, summons, arenas seen before, domain sets). Now that one per-frame pass (`scene.updateMatrixWorld`, `core.js`) skips a hidden branch and marks it to be worked out in full the moment it shows; every other call (building a body, explicit updates) is as before. 1.7 ms → 0.3 ms a frame on a PC. Checked: 37,840 + 27,720 visible-object matrices compared with a full update during fights, summons, 관리자 모드 and screen changes: no difference.
- No new objects a frame for the menus' turntable camera (`orbitShot`) or for where 재규's other half and 익배's summons face (each body keeps its own vector, `faceV`).
- Unused code removed: `setFaceMode`, `crossCuts`, `showRika`, `resetEnv`, `nailFly`, engine `clashCostOf`; `SPECIALS`, `NAVY`, `JF`, `GO`, `GD`, `YDW`, `upTmp`, `PEE_TAG0`, `RELEASED`, `inLineup`, `teamOf`, `leadOf`.
- Duplicates folded: `capDecals` (fx.js, twice), `RIM_VS` (one vertex shader for three glow materials), `posGeo` (world.js stars and rain), `freePool` (pick.js).
- Measured (JS time to prepare each frame): home 8.6 → 5.5 ms, a 3:3 fight 6.4 → 4.7 ms.
- Left for the user to decide: building the 8 unreleased bodies only when first needed (160 places use a body directly), sharing the engine's attack formula with `chips.js`, splitting `simulate` (1,512 lines).
- Tests run after each change: engine golden hash over 3,740 fights (`0813dfe61fcc382c`, unchanged), every screen and button at 390×844, the matrix comparison, a smoke run of 재규/익배 fights.

V82 (the user's list: 관리자 모드 still froze when turned on; a full pass for bugs, leaks and speed with no change to features or balance; engine untouched, PRE as in V81):
- 관리자 모드 froze phones when turned on: all 16 fighters on the home stage nearly doubled each frame (about 930 draw calls and 460k triangles against 500 and 250k). Now eight of them stand there (`rosterIds` in `main.js`, drawn afresh each time it is turned on); the count on the home screen still says 16명. Measured with the CPU slowed 4×: frames after turning it on went from 533 ms to 333 ms, the same as the normal home screen.
- Automatic quality step-down (`perf` in `boot.js`) never started on the slowest devices: frames of half a second or more were thrown away as pauses. They count now (capped at 0.25 s); only a hidden tab or a gap over 2 s is skipped.
- Memory: every arena seen stayed built for good (meshes plus a 1024² floor picture on the GPU). Now the four last used stay (`keepArena`/`dropArena` in `world.js`, the same letting go 최적화 모드 uses). Over 18 fights with 16 fighters: textures 69 → 51, scene objects 5639 → 5482.
- Removed two pictures nothing used any more (`img/kashimo2.jpg`, the old second 예성 picture with someone else's face, and `img/maho.jpg`); the single HTML is smaller.
- The rim lights no longer make a new vector every frame.
- Checked with no change needed: no event listeners pile up on fixed elements over repeated screens and fights; JS heap and page nodes level off after the first fight; JS is about 1% of a fight's CPU (the rest is drawing), every screen and button at 390×844 has no errors, 관리자 모드 on/off tests pass.

V81 (the user's list; PRE recomputed, 10000 per pair):
- 업적: only 8 hard ones are left — 한길잡기 (new: win against a team of 한길 alone with no 특급 on your side), 10연승, 역전승, 완벽한 승리, 기사회생, 약자의 반란, 싹쓸이, 크리티컬 장인. Saved marks of the cut ones are no longer shown.
- 형진 is 3급 (`GRADE_N`). His rolls (펜 80, 퀴즈 110, 책 140, 수능 175 at most) were already under the 4급 caps, so the higher 3급 caps change nothing: PRE came out the same (31.8).
- 관리자 모드 code is HONG163 (letters any case; digits; the Korean keyboard's ㅙㅜㅎ163 and full-width digits read the same).
- 관리자 모드 freeze on a wrong code, fixed at the root: the code is checked only on 확인 / Enter, and the page never writes into the box (V79 still checked by itself as letters came in and emptied the box, which a composing phone keyboard answered by typing again, round and round). A wrong code stays in the box with a message.
- Other 관리자 모드 bugs: turning it off now also drops a tournament bracket drawn with unreleased fighters (`admPruneViews`, `tourOk`), saves the reset 대전 teams, and the home roster of 16 stands in four rows (in two rows of eight the camera backed out past the arena's walls and showed a wall).

V80 (the user's list; engine numbers unchanged, PRE as in V79):
- 익배 (`megumi`) is unreleased: in `UNRELEASED`, hidden outside 관리자 모드, with a `LOCK_HINT`; codex lines that named him are wrapped in `.ur`. Released fighters: 8.
- Fix: the tournament's three buttons no longer wrap to two lines on a phone (`.actions .btn` nowrap, narrower padding).
- Bug sweep (every screen and button at 390×844, 844×390 and 1280×800, the result screen after the board animates in): no other errors found.
- Balance only reported (the user asked for a report, not changes): see the V80 report in the chat. Main points: 특급 always beat lower grades (≈100%); 3급 재규 beats 2급 제웅 88% and ties 조바오; 1급 대도 beats 예성 67% but ties 제웅 52%; first mover wins 홍림's mirror 88%.

V79 (the user's list; PRE recomputed, 10000 per pair):
- 관리자 모드: a wrong code froze the page on phones (four boxes: emptying them and jumping back to the first while the keyboard was still composing made it type again, fill, fail, round and round). Now one box (`#admIn`): nothing changes while the keyboard composes, a wrong code lets go of the keyboard before the box empties; Korean keyboard input (jamo, joined vowels, syllables) still reads as the latin keys.
- 주력 back after each action: 특급 15 (`regen`), 1급 and lower 12 (`regenLow`). 주력 numbers are no longer all multiples of 5 (the user's numbers).
- 영역 대결: both domains open together and close together after 4 of the caster's turns (`clashLead`; a broken or fallen side lets the other count on its own).
- 재규: the one who acted stays in front, takes the enemy's next blow, then the other steps in (`swapDue`/`struck`; no blow before his next turn → the swap comes then; a stopped turn doesn't swap).
- 한길 방패 stops a blow by its slot: 평타 50%, 능력1 40%, 능력2 30%, 능력3 20%, 능력4 10% (`BLOCK_BY_SLOT`); the other blockable blows one step up.
- 흑섬 renamed 크리티컬 everywhere. No kanji or kana outside the title screen: callouts, cut-ins, numbers and tags show the Korean (`noHan` in `fx.js`), talismans the first letter of the move, VS for 対, 승/패, grade seals 특/1–4, codex nicknames in Korean.
- 사춘기 대폭발 keeps 예성's own photo (the old second picture `kashimo2` had someone else's face; no longer used).
- Unreleased (4급) rough balance: 동연 `getoShield` 0.25 → 0.2, 호창 `threeCrit` 0.65 → 0.8, 홍찬 `flashStun` 0.35 → 0.45, 형진 `studyAtk` 0.025 → 0.03.
- PRE: 한길 96.9 · 홍림 93.0 · 야동 88.3 | 예성 60.5 · 대도 60.1 | 제웅 46.6 · 조바오 43.8 | 재규 43.1 · 익배 42.0 | 동연 34.8 · 코윤 32.8 · 호창 32.7 · 주환 32.4 · 형진 31.8 · 채호 31.0 · 홍찬 30.3. Still reported, left as is: 익배 beats 대도 59% and 예성 58%, 재규 beats 제웅 88%.

V78 (the user's list; PRE recomputed, 10000 per pair):
- Freezes fixed: 재원's 콜파머 슛 / passes (`throwMesh` in `gag.js` kept one shared flag, so a ball thrown again before it landed never resolved; each flight now resolves on its own and `fx.js` honours `noRemove`), 조바오's drum drop, and 관리자 모드 (the code box was a `<form>`, blocked in the sandboxed artifact frame: now a plain box, Enter/OK/paste, Korean keyboard letters mapped to latin).
- 한길 최강 (+ the highest enemy 공격력 증가) now also applies to domain hits and 리즈시절, and shows as a chip.
- Rules: 코윤 unreleased; domains from turn 10 (`domFrom`), cooldown counts from the domain's end (`domCdAfter` 5), none for 특급 (`domCdSp` 0); 수적 열세, 영역전연 (`secondCe`) and 후공 보정 (`ampOn`) removed; the codex's common rules are shorter.
- UI: a new clash splash and bar; status chips cut to 공격력/방어력 ±n% and the states that matter; both teams can be emptied in 대전; the codex panel has a drag handle (tap to fold/unfold) and opens a little lower again; 재규's card introduces 규언 and 재원 separately, with both photos and both models.
- PRE: 한길 96.8 · 홍림 93.1 · 야동 88.1 | 예성 59.7 · 대도 58.8 | 제웅 49.7 · 조바오 46.0 | 익배 48.3 · 재규 38.1 | 동연 36.1 · 채호 34.5 · 주환 34.4 · 코윤 32.0 · 형진 30.3 · 홍찬 28.1 · 호창 25.9. 익배 rose (35.8 → 48.3: his domain now comes at turn 10 and beats 대도 64% and 예성 60%); left as is, reported to the user.

V77 (the user's big list; PRE recomputed, 10000 per pair):
- 관리자 모드: the pill left of 소리 켬 asks for a 4-letter code (HONG). Without it the unreleased fighters (`UNRELEASED` in `words.js`: 호창·주환·동연·채호·홍찬·형진) are locked everywhere (`LOCKED`/`PLAY()`/`RELEASED()`): pick grids, tournament, records, rate matrix, roster scene, achievements, home count. Not saved; tapping the pill again turns it off. The codex gets a 「미출시」 tab (「?」 picture, grade, a vague hint: `LOCK_HINT` in `js/app/chars.js`), and `.ur` spans hide their names in the common rules unless `body.admin`.
- New fighters 코윤 (4급, `img/koyun.jpg` rendered from the model) and 재규 (3급, 규언+재원: `img/jaegyu.jpg`, `img/jaegyuJ.jpg`); 익배 now summons 최홍림.
- Rules: 특급 주력 +30; clashes last 4 turns, with a splash and a bar under the HUD (`#clashSplash`, `#clashBar`); domain hits can't be dodged or blocked and deal +25%; defence caps at 90%; domain cooldown 3 (특급) / 5; speed 0.8×; costs balanced for 100 주력.
- Codex rewritten (`js/codex.js`): 영역전개 right after 패시브 in a taller panel, 「공격력/방어력 ±n%」 everywhere, 「어려운 상대」 leaves out 특급 for 1급 and lower.
- Toggles 번쩍임 and 사진 얼굴 removed (photo faces always on); tags no longer overlap (`liveTags` in `fx.js`).
- PRE: 한길 98.2 · 홍림 89.7 · 야동 89.5 | 예성 62.1 · 대도 61.6 | 제웅 49.8 · 조바오 45.1 | 재규 37.6 · 익배 35.8 | 채호 37.3 · 주환 37.0 · 동연 36.6 · 형진 32.4 · 코윤 30.1 · 홍찬 30.0 · 호창 27.3.

V72 (the user: 한길 even stronger; PRE recomputed, 10000 per pair):
- 한길: 곡괭이질 85–105, 용암 양동이 110–140, 피스톤 펀치 145–180, 다이아 검 265–320, 폭탄 블록 310–370, 모루 지옥 190–250. He now beats 홍림 about 76% and 야동 about 72% (was 42%), and everyone else 100%.
- PRE: 한길 96.1 · 홍림 90.5 · 야동 87.8 | 예성 62.6 · 대도 60.9 | 제웅 45.1 · 조바오 43.9 | 호창 33.7 · 익배 33.4 | 주환 32.0 · 동연 29.1 · 채호 29.0 · 홍찬 28.4 · 형진 27.4.

V71 (release: the user's grades, 특급 buffed, a last balance pass — the user said a higher grade need not win; PRE recomputed, 10000 per pair):
- Grades (`GRADE_N`, `GRADE_OF`): 특급 한길·홍림·야동, 1급 대도·예성, 2급 조바오·제웅, 3급 호창·익배, 4급 형진·채호·주환·홍찬·동연. 형진 (2급 → 4급) and 주환 (3급 → 4급) came down to the 4급 caps: 샤프 55–80, 쪽지 시험 80–110, 문제집 105–140, 수능 140–175, 바닥 내려찍기 105–140, 바벨 145–180.
- 특급 up: 한길 곡괭이질 75–95, 용암 양동이 95–125; 홍림 정강이 120–150, 고함 115–140, 점프 어퍼컷 225–275, 163의 분노 260–315, 앙잉 50–70, 거인 4 turns ×1.3 −35%, 반전술식 4; 야동 핸드백 85–110, 하이힐 135–165 (35% stop), 뽀뽀 180–220 (60% drain, 주력 40), 회오리 165–210 (주력 35), 여장괴물 강림 330–390, 여장 a stage +8% / −7%, a full 여장괴물 heals 40.
- Within 특급: a new rule, `spShield` 0.5 — 한길's 방패 blocks and softens another 특급's blows only half as much (`spSix` does the same to 크리에이티브's cut). 따라 하기 ×1.5 (at most 330). Now 한길 > 홍림 68%, 홍림 > 야동 ~56%, 야동 > 한길 ~58%.
- 야동's 여장 goes at her own pace in team fights (`turn × 2 / fighters`: every 5 turns in 1:1, 10 in 2:2, 15 in 3:3): it used to come three times faster in 3:3 and her teams won 91%; now about 70%, like the other 특급.
- Same-grade parity and counters: 형진 `studyAtk` 0.025 / `studyDef` 0.006 (his late wall was 90%), 주환 `jogoDefK` 1.5, 동연 `getoShield` 0.25 and his bites no longer use up 홍찬's mirror, 홍찬 거울 −80%, 플래시 85–105 (35% stop), 인생샷 주력 35 every other turn, 필터 500; 호창 블록슛 70% / −60% (photos are swatted half the time: `photoSwat` 0.5), 크로스오버 주력 35 (55% stop), 3점슛 ×1.6 at 65%, 덩크 주력 25 every other turn, 속공 45; 익배's 대하율 120–160 for 7 turns; 채호 재능 ×2.
- Move use: 뽀뽀 33%, 덩크 13%, 3점슛 29%, 찌르기 9% (주력 10), 바벨 (주력 30), 역류 (주력 25, +45 a curse) — nothing a fighter can always use sits under ~5% of his own picks except the finisher 역류.
- Codex: 한길's 방패 / 크리에이티브 against 특급, 홍림's giant text named the old domain (무량공처 → 모루 지옥), 여장's pace in team fights, 주환's defence ×1.5 (it said ×2), 형진's defence at 100 stages (60%, not 90%), 호창/홍찬 photos, the mirror and the bites, the grade list and what grades mean.
- PRE: 한길 93.1 · 홍림 91.0 · 야동 90.1 | 예성 62.6 · 대도 61.0 | 제웅 45.1 · 조바오 44.0 | 호창 33.7 · 익배 33.4 | 주환 32.0 · 동연 29.1 · 채호 29.0 · 홍찬 28.4 · 형진 27.4. Same-grade pairs at most 74:26; no stalls (median 21 turns, no pair over 5% decisions); team fights: 특급 70–80%, everyone else 34–55%.

V70 (the user's list; PRE recomputed, 10000 per pair):
- Requested: 한길's costs down (용암 양동이 25, 피스톤 펀치 35, 다이아 검 40, 폭탄 블록 60); 오줌받아라 −25% a stack; 여장괴물 강림 주력 50; 역류 needs 2 curses (`uzuMin`); 자연회복 `restCd` 3; 특급 (한길·홍림·야동) wear a steady aura in a fight (`SP_AURA` in stage.js, particles only).
- Move use evened out (AI 1:1 share before → after): 여장괴물 강림 2 → 11% (from 여장 2단계 now, `monsterAt`, 2 turns' wait), 드롭킥 4 → 22%, 바벨 낙하 → 10%, 덩크 → 8%, 폭탄 블록 → 6%; 뽀뽀 세례 46 → 28%, 바닥 내려찍기 62 → 49%. Costs: 하이힐 15, 뽀뽀 35, 뾰족 광대 찌르기 15 (115–130; 광대 박치기 70–95 so not every slot sits at its cap), 광대 드릴 25, 토해 내기 35, 폭풍 구토 40, 역류 35, 바닥 내려찍기 35, 바벨 35, 크로스오버 30, 3점슛 30, 덩크 35, 쪽지 시험 25, 안궁금해 15, 고함 20, 163의 분노 50, 따라 하기 35. AI: 야동's domain weight 2.4 → 1.2 (she opened it at bad times, e.g. into 예성's 대폭발), 동연 values a held curse 6 (was 25).
- 2–4급 closer: 주환 `jogoPower` 0.55, `scaldDmg` 25; 호창 `swatP` 0.8; 익배 `pcroomCut` 0.6; 동연 `getoShield` 0.3; 홍찬 `flashStun` 0.3, 보정 필터 under 600 for 450; 채호 `talentMult` 1.9.
- PRE: 한길 97.9 · 홍림 90.7 · 야동 80.1 | 예성 66.0 · 대도 62.7 | 제웅 47.2 · 조바오 44.5 · 형진 39.2 | 동연 33.6 · 주환 33.1 · 호창 30.2 · 익배 29.6 | 채호 24.3 · 홍찬 20.9.

V69 (the user's list; PRE recomputed, 10000 per pair):
- Codex: 대도's 도둑 체질 now says 한길's blows can't be dodged either (V68's 최강).
- 오줌받아라: −20% attack / −20% defence a stack (`peeAtk`, `peeDef`).
- 한길: 곡괭이질 70–90, 용암 양동이 90–120, 피스톤 펀치 125–160, 다이아 검 235–285, 폭탄 블록 280–335.
- Little-used moves up: 여장괴물 강림 310–370, 뾰족 광대 찌르기 110–125, 광대 드릴 140–160, 역류 130–170, 드롭킥 80–105, 덩크 175–190, 따라 하기 ×1.8 (at most 410).
- PRE: 한길 98.2 · 홍림 89.9 · 야동 81.7 | 예성 65.6 · 대도 64.1 | 조바오 49.0 · 형진 47.5 · 제웅 45.9 | 동연 35.6 · 호창 31.1 · 익배 28.9 · 주환 28.5 | 채호 19.0 · 홍찬 15.1.

V68 (the user's list; PRE recomputed, 10000 per pair):
- 한길 「최강」: every blow of his is a sure hit (`sureOn` is true for him) — no 방패, 도둑 체질 dodge, 블록슛, 대충 막기, 덩어리 방패, 거울 or 다이아 검's half hit; damage cuts still apply.
- 홍림 미세한 틈새: by game turn (`gapAt` [15, 30, 50], `gapP` [10%, 40%, 80%]) instead of stages every 10 turns.
- Domain damage up about 50%: 모루 지옥 150–210, 소인국 3 × 90–125, 밤샘 피시방 3 × 65–95, 오줌받아라 195–255, 광대지옥 3 × 80–100 (held at the 300 cap for a 2급).
- 밤샘 피시방: enemies pay `gardenCost` (2) × 주력 for everything while it is open (`ceX` on the fighter, through `costOf`); no more basic-only lock. 대하율 HP 400 → 500.
- 오줌받아라: each of her turns one stack of −15% attack (`peeA`) or −15% defence (`peeD`), at random, kept until the domain closes.
- 소인국 −50% enemy attack (`swordAtk`), 광대지옥 reflects 25% (`hellBack`).
- PRE: 한길 97.4 · 홍림 89.6 · 야동 81.8 | 예성 65.7 · 대도 64.6 | 조바오 49.1 · 형진 47.8 · 제웅 46.0 | 동연 35.8 · 호창 31.6 · 익배 28.8 · 주환 28.1 | 채호 18.8 · 홍찬 14.9.

V67 (하율 removed at the user's request; PRE recomputed, 10000 per pair, 14 fighters):
- `sukuna` is out of `CHAR_IDS`, so he is in no list, fight, codex, tournament or table. His data stays in the code (`CHAR.sukuna`, `SPEC.sukuna`, his moves and poses) because 대하율 (익배's 가스라이팅, `SPEC.maho`) is built from his body, face and 겨드랑이 펀치.
- Saved data: lineups and teams drop him (defaults now 한길 vs 홍림), a saved tournament bracket with him starts over, records and 명장면 with him are listed but can no longer be played again (「삭제된 캐릭터」), and 「모두와 함께」 only counts fighters still in the game.
- Also fixed (V66 leftovers in the lab's 극단적인 능력): 야동's text now says she starts as a full 여장괴물 (what the engine did), and 제웅 gets one again — 뾰족한 광대 three times as sharp (30%); his old 「선제 광대 자국」 did nothing since V66.
- PRE (10000 per pair): 한길 91.3 · 홍림 90.4 · 야동 81.9 | 대도 69.2 · 예성 65.4 | 조바오 49.8 · 형진 48.6 · 제웅 43.4 | 동연 34.8 · 익배 33.6 · 호창 30.6 · 주환 27.4 | 채호 19.2 · 홍찬 14.6.

V66.1 (HP by grade, the user's rule; PRE recomputed, 10000 per pair):
- HP: 특급 1500 (홍림 1250 → 1500), 1급 1250 (대도 1400 → 1250), the rest 1000 (조바오 1400, 호창 1350, 제웅 1150, 형진 1150, 주환 1100 → 1000); 하율 stays 10000.
- That broke the grade order (조바오 and 형진 under 동연, 호창 under the 4급s), so, without touching HP: 조바오 `pandaEat` 0.05 → 0.08 and `gorillaDmg` 1.25 → 1.4; 형진 `studySkill` [5, 9] → [7, 11]; 호창 `swatP` 0.5 → 0.7, `hochangFast` 25 → 35, `threeCrit` 0.4 → 0.7, `crossStun` 0.55 → 0.6, 드리블 돌파 70–90, 크로스오버 95–115, 3점슛 125–150; 동연 `getoShield` 0.3 → 0.25.
- PRE (10000 per pair): 하율 100.0 | 한길 84.8 · 홍림 83.9 · 야동 76.0 | 대도 64.2 · 예성 60.6 | 조바오 46.3 · 형진 45.1 · 제웅 40.3 | 동연 32.0 · 익배 31.5 · 호창 28.4 · 주환 25.4 | 채호 17.8 · 홍찬 13.6.

V66 (a big one: 하율, the grades, 야동 and 제웅, every domain rule; PRE recomputed, 10000 per pair):
- 하율 (`sukuna`): no abilities at all — one slot (`SLOTS.sukuna = ['claw']`), no 주력, no 반전술식, no domain, HP 10000. 겨드랑이 펀치 is always 200 (`MOVES.claw` 200–200) and nothing can stop or change it: `fixedBlow` in the engine skips the tank, 대하율, the block, dodge, every cut and boost, the shield and the mirror, and 흑섬 (`e.fixed`). 67급 (`GRADE_67`, the plate's seal 六七, `.gs.g67`); last in the character select (core.js `IDS`). 조바오's 먹방 is capped at `pandaEatMax` (75) a blow, or it fed on 하율's 10000.
- Grades (`GRADE_N` in the engine, `GRADE_OF` in core.js): 특급 한길·홍림·야동, 1급 예성·대도, 2급 조바오·형진·제웅, 3급 익배·호창·주환·동연, 4급 채호·홍찬. 야동 is 특급, so no caps on her.
- 야동 (`nanami`), new kit: 여장 stages (`dress`, one every `dressEvery` 5 game turns, `dressMax` 6 at turn 30: blush → wig and ribbon → dress → bigger → bigger with glowing eyes → horns; `setDress` in `body/fighter_human.js`, `doDress` in `moves/nanami.js`), each +6% damage and −5% taken; a full 여장괴물 heals `dressHeal` 30 a turn. 핸드백 후리기 70–95 (흑섬 25%), 하이힐 찍기 120–150 (30% stop), 뽀뽀 세례 150–190 (50% drain), 드레스 회오리 150–195 (all enemies, 35% stop, 2 turns' wait), 여장괴물 강림 280–340 (from stage 3, through every cut, 3 turns' wait). Domain 「오줌받아라」 (`toilet`, 130–170): while it is open she pees on her target before each of her actions (`pee`: −20% attack, −20% defence or basic strikes only for the next action; one at a time, rolled afresh). The 기술 자세 in the codex shows the full 여장괴물.
- 제웅 (`nobara`), new kit: 뾰족한 광대 (a single blow on him sends `thorns` 10% back to its thrower, never its last HP), 단단한 광대 (−20%, one 버팀 at 100 HP). 광대 박치기 70–100, 뾰족 광대 찌르기 100–125 (through the target's own defence), 광대 드릴 125–160 (takes `drillCut` 15% more for `drillTurns` 2 of its turns: `wound`), 광대 승천 165–200 (35% stop), 광대 미사일 230–270 (3 turns' wait). Domain 「광대지옥」 (`hell`, 3 × 55–75): while it is open every blow of his enemies sends `hellBack` 15% back to its thrower (`recoil`; never its last HP). The 광대 자국 are gone.
- Domains: 한길·홍림·야동·제웅·익배 only (주환's 헬스장 and 호창's 농구 코트 are gone; their world code stays unused). `domCost` 50, from game turn `domFrom` 15, open `domTurns` 5 (or `simpleTurns` 4 when an enemy answered with 간이영역), +15% for the owner for as long as it stays open, the next one `domCdAfter` 6 of the owner's turns after it closes (open turns don't count). The first blow lands at once (`domainBlow`), then the effect holds while it is open (`domainEffect`): 모루 지옥 stops for the whole time, 소인국 −40% on every enemy blow (`swordAtk`), 밤샘 피시방 basic strikes only, 오줌받아라, 광대지옥. Damage was set for each (`voidDmg` 100–140, `swordDmg` 3 × 60–85, `gardenDmg` 3 × 45–65, `toiletDmg` 130–170, `hellDmg` 3 × 55–75).
- 간이영역: `simpleCost` 30, the domain's damage −75% (its first blow only; blows during it are untouched), and that domain stays open 4 turns. (A bug found while testing: the cut never applied, because the domain wasn't open yet when its blow was rolled — `domainBlow` now reads `simpleVs` itself.)
- 영역 대결: an enemy free to open its own answers `clashAnswer` 80% of the time; both open for `clashTurns` 5, both first blows land, then both effects (against 한길 the other side is stopped, so it can do nothing). Every turn `clashWin` 10% settles it (`clashWin` event): the loser's domain closes with its effect (`closeDomain(…, 'clash')`, `dropDomainFx`). If everyone falls at once to the two first blows, it is a decision for the side that acted (`fin: 'decision'`).
- Presentation: `toiletRoom` and `hellPit` worlds (world.js), `doClash` (both open) and `doClashWin`, the world follows whoever acts in a clash, `doDomEnd` keeps the other domain of a clash, `doPee`, `doDress`, a 「광대지옥」 spike (`spikeUp`), recoil numbers on the thrower (`backFx` in kit.js), tags for 고정 200 / 상처 / 뽀뽀 흡수, chips for every domain effect, 오줌, 상처 and 여장 (atk/def totals included), the log, the hand (`SK_K`, `CARD_NAME`, `MV_HINT`), the codex and taglines.
- Balance to the grade order (the user chose it; HP was used too this time): 야동 HP 1500, 제웅 1150, 대도 1400, 조바오 1400, 호창 1350, 형진 1150, 주환 1100; 대도, 호창 and 조바오 hit harder; a few moves came down 5 so no slot of a capped fighter sits exactly at its cap (`check50` caps rule).
- PRE (10000 per pair): 하율 100.0 | 한길 85.0 · 홍림 79.5 · 야동 76.6 | 대도 69.3 · 예성 57.2 | 조바오 49.7 · 형진 45.6 · 제웅 43.3 | 동연 36.0 · 익배 29.0 · 주환 28.3 · 호창 24.1 | 채호 15.2 · 홍찬 11.4 — every grade above the next.

V65 (domain rules changed, PRE recomputed):
- 영역전개 (engine `TUNE`): opens from game turn 20 (`domFrom`, the number in the middle of the HUD; answering in a clash too), stays open 4 of the owner's turns (`domTurns`, 고죠's too now; one fewer after a won answer), +15% damage for 4 turns from the cast (`domBuffDmg`/`domBuffTurns`), and the next one only 4 own turns after it closes (`domCdAfter`; the countdown waits while it is open, the loser of a clash counts from the clash). The user chose "4 turns after it closes". The hand says 「20턴부터」 / 「영역 전개 중」; fighters start with no domain countdown. The AI keeps 주력 for its domain only from 4 game turns before 20.
- PRE (10000 per pair): 하율 94.8 ≥ 한길 92.7 > 홍림 85.4 >> 예성 75.9, then 동연 55.0 · 형진 49.1 · 익배 48.0 · 주환 45.5 > 3급 26.9–38.4 > 4급 18.4–23.0. 익배 (who leaned on an early domain) fell from 65.3 to 48.0, below two 2급; the user was asked and chose to leave the numbers as they are (raising his HP to 1250 would have put him back at about 65).
- 영역전개 motion (`doDomain` in events.js), about 6 s at 1×: a cut to a low close shot that creeps in while the light drains (`dimWorld`), cracks of light run from his feet (`domainCracks`), rubble is dragged in and his power rises off him (`aura`); his own flourish (`SG_DOMAIN`); 領域展開; the burst (`openDomainWorld`: a softer shell, a dark lens of bent space, three floor rings, a column of light, streaks, rubble, a light pulse) with the camera thrown back; the name over a slow circle round him that starts where the camera is. The background stays for the domain's 4 turns (`domEnd`), and now also comes back when the owner falls with it open (`doKo`).
- 간이영역 (`doSimple`): the camera cuts to whoever raises it — down on one knee, rings drawn round the feet, a pale dome — before the domain's blow lands. 영역 대결 (`doClash`): the camera on each owner as his domain opens, then on both.
- Camera (core.js `updateCam`, `framePose`): every channel moves on a critically damped spring (`spring`) instead of an exponential follow that started at full speed (up to about 1900°/s); an ordinary shot turns at most `CAM_MAXW` (about 120°/s); a new shot that would turn the view more than `CAM_CUT` (about 83°), or one asked for with k ≥ 20, is a cut; slow glides (k under 2.5) are left alone. The free camera stays behind team 0 (`cam.home`) and only leans toward whoever acts (it used to swing 120° to the acting side every turn on a phone); its distance is found by halving, with a little hysteresis (no more zoom pumping), and when even the widest lens can't hold everyone from inside the ring (three a side on a phone) it climbs out over the scenery instead of leaving fighters off the picture or under the HUD.
- Measured on the same fights (frame by frame): 1:1 on a phone, 99th percentile of the view's turning speed 458 → 101°/s and fast turns (over 100°/s) 29 → 4; 3:3 447 → 100°/s and 26 → 4, with 14 cuts in 40 s.

V64 (no rule or number changed, PRE is V58's):
- Fix, the reported 최적화 모드 bug (최적화 끔 → AI 매칭 → 나가기 → 최적화 켬): the whole screen went black. The ink wipe of 나가기 (`#wipe.on`) kept its class after playing, and 최적화 모드's CSS takes its animation away (`animation:none`), so it stood still in its first frame, ink over everything (the page was still running underneath). The same leftover class could make the last move name (`#callout.on`) or the speed lines (`#lines.on`) flash up again on the menu when the mode was switched either way.
- Now these one-shot overlays drop their class when their animation ends (`animationend` in `fx.js`), `setLite` clears them at once (`endOneShots`), and the wipe is never shown in 최적화 모드 or with reduced motion (it never runs there).

V63 (no rule or number changed, PRE is V58's):
- 최적화 모드 turns off the ink outlines on the bodies (`INK` / `setInk` in `js/body/kit.js`: every outline material is listed there, and bodies made later start the same way).
- Turning it on lets go of what it no longer draws: the glow pass and all its buffers (`dropBloom` in `core.js`; never made when the page starts in 최적화 모드, made again by `setupBloom` when it is turned off) and every arena built so far with its 1024² floor picture (`dropArenas` in `world.js`; each is built again when next needed). Estimated GPU memory after visiting all eight arenas (phone-sized screen, DPR 3): 125 MB with it off; with it on, V62 about 84 MB, V63 about 39 MB.
- `setLite` (`app/boot.js`) does each part on its own: one that throws (a lost context, short memory) can no longer leave the switch half done. The automatic step-down on slow devices frees the glow pass too now, instead of only no longer drawing it. On a lost and restored WebGL context the sizes are set again (`webglcontextrestored`).
- The reported crash (playing, then switching 최적화 모드 on, closed the game) did not happen in the test browser: no page error, crash or lost context over play → 나가기 → switch → play, switching back and forth, and every event kind played frame by frame in 최적화 모드. On a phone the likely cause is the memory the arenas and the glow buffers kept holding, which is what V63 frees.
- The arena cards of 대전 and AI 매칭 say that 최적화 모드 fights on 최적화 무대 (`.lite-only`, shown only with `body.lite`).
- Measured, one 3:3 scene (same seed and moment) in this test container: off 323 draw calls · 156,570 triangles · 6532 ms of work per second of game; V62 on 303 · 153,314 · 2746; V63 on 203 · 86,670 · 1919.

V62 (no rule or number changed, PRE is V58's):
- 최적화 모드 has its own stage, 「최적화 무대」 (`lite` in arenas.js: `LITE_ENV`, a palette in `ARENA_ENV`, a small plain floor in `groundTexFor`, an empty `THEMES.lite`): the floor, its edge and a plain sky; no dressing, motes, stars or moon. With the mode on, every fight is staged there whatever arena was picked (battle.js `startBattle`; the name shown and the VS say so), and so are the menus (world.js `setTheme` remembers the arena asked for in `themeWanted`, and switching the mode at home swaps the stage at once). Domains still bring their own scenery.
- No frame cap in either mode (V61 had 120, and 60 in 최적화 모드): the loop draws every frame the screen gives.
- Measured, same 3:3 in this (slower) test container: 최적화 모드 V61 3039 ms of work per second of game → V62 2690. The arena's dressing was only about 30 draw calls; the characters are most of the rest (in a 3:3, about 295 of 314 drawn objects, a third of them their outline shells).
- `stars` and `moon` are no longer drawn when faded out (any arena).

V61 (no rule or number changed, PRE is V58's):
- The hand's target in a team fight is drawn, weighted by the share of HP each enemy has left (`aimFoe` in battle.js): two enemies — the lower 60%, the higher 40%; three — the lowest 50%, the middle 30%, the highest 20%. Drawn once per hand (its ring lights up), and the pick carries it, so a replay hits the same one. The codex's 팀전 entry gives the odds.
- Frames: at most 120 a second, 60 in 최적화 모드 (before: no cap, and 30). The loop keeps a fixed beat (`nextDraw` in app/boot.js), so a 144, 165 or 240 Hz screen holds the rate; a slower screen runs at its own.
- Bug: in 최적화 모드 — and with the device's reduced-motion setting, since V50 — the pop-ups that end hidden (the move name in the middle of the screen, damage numbers, tags, the cut-in band, the VS) had their animation cut to 0.01 s, so they never showed. They now fade in place for their usual time (`holdFade` in style.css, both blocks).

V58.2 (최적화 모드 for slow devices; no rule or number changed, PRE is V58's):
- A switch on the home screen, 「최적화 모드 켬/끔」 (`liteHome`), kept like the other switches (localStorage `jjk3d:lite`). `LITE` (core.js) is read before the renderer is made; `setLite` (app/boot.js) applies it at once.
- With it on: one pixel per CSS pixel (`setPixelRatio(1)`, normally up to 1.75) and no antialiasing (that one from the next load); no glow or impact pass (`composer` skipped); about 30 frames a second (the loop skips a frame and the next one gets its time); a third of the particles (`emit`), the rocks and glass shards; no dash after-images (`ghost`); a third of the drifting motes and the rain (`updateWorld`); and the reduced-motion path (`REDUCE = REDUCE_OS || LITE`: no fidgets, joint springs, cheers, hit-stop, camera shakes, trails, speed lines, confetti or flashes). The automatic step-down for slow devices (glow pass, then pixel ratio) stays for when the switch is off.
- 1000판 becomes 100판 (`SIM_N` in app/sim.js): the buttons, the sheet's title and the menu line say which (`.simN`, `renderSimLabels`), and the verdict's bands are now shares (4%, 20%) instead of counts out of 1000. 통계 덕후 counts a finished run either way.
- Measured on the same 3:3 (a phone-sized page at device pixel ratio 2, software rendering): 311 ms of work for each second of game → 141 ms.
- Also fixed (in every mode): on most loads a cedar of the school courtyard stood between the home screen's camera (about 40 away, to fit all 15) and the roster, and hid it. The cedars are placed at random; they now leave the front clear (within about 35° of +z: arenas.js `school`). In 4 fresh loads before, 3 were blocked; after, none.
- Also: `body.lite` (style.css) drops every backdrop blur and shortens the animations the way reduced motion does.

V58.1 (the hand; no rule or number changed, PRE is V58's):
- In a team fight you no longer pick whom to hit: the 「노릴 상대」 row above the hand is gone (`skFoes` in index.html, its styles, the buttons in `renderSkills`). Every pick aims at the enemy with the least of its HP left (`pickFoe`, the row's old default and the engine's rule for a pick without a target), and that enemy's ring lights up while you choose (`askPick`). 탱커 and area moves work as before.
- The codex's 팀전 entry says so, and now gives 탱커's HP condition too (it read as if 조바오 took every single blow; since V50.5 only while he has more than half his HP).

V58 (a last sweep: bugs, then 1:1 balance; PRE recomputed, 10000 per pair):
- Bug: a knock-back often outlives the move that started it (`landHit` starts it with `go`, and so does 폭탄 블록's blast on 한길), and the move lets go of the body when it ends. The knock-back then put back the hold it found when it started, so the body stayed frozen until its own next action — unseen in 1:1, several events in a team fight. `knock` (moves/kit.js) now keeps that letting-go.
- Bug: the tournament's draw and 「랜덤」 teams shuffled with `sort(() => Math.random() - 0.5)`, which is not fair (in Chrome the first fighter, 한길, came first about twice as often: 14% instead of 6.7%). Now `shuffled` (Fisher–Yates, app/main.js).
- Saved fights and highlights keep the version they were saved in (`v`, from the home screen's label: `GAME_VER`). A replay runs under today's rules, so an old one can end differently: the list says 「V56.1 기록」, and a replay that ends differently from what was saved says so under the result (`rsNote`).
- When both sides fall to the same blow (a mirror sending it back, 폭탄 블록's blast, a shout too loud), the side that threw it wins — that was already the rule (engine: `winner = … me.team`); the codex (대진) and the end line now say so.
- The tournament comment still said 「seven fighters, one bye」; it draws eight.
- Checked: 6000 engine fights with every option mixed (sizes 1–3, awakened, hp/atk/주력 ×, no domain/반전/흑섬/rest, 흑섬 rate, 주력 무한, short turn caps, careless/sharp AI): no exception, NaN, out-of-bounds HP/주력, number off the 5s or ending that doesn't add up; 13 fights chosen so that between them every event kind, move and blow flag (106) plays on the stage frame by frame; every control on every screen at 390×844, 1280×800 and 844×390; a tournament to its champion, a highlight saved and replayed, 1000판, the compare panel and the in-page table, a fight in each of the 8 arenas.
- Balance, before (PRE V56): one-sided same-grade pairs 한길>홍림 92, 호창>홍찬 84, 하율>홍림 82, 홍찬>대도 75, 주환>동연 73, 형진>주환 72; thin cross-grade wins 형진>대도 53, 형진>채호 55, 익배>대도 57, 호창>야동 57, 채호>야동 57. And 한길>홍림 (a 「>」 in the rule) was more one-sided than 홍림>예성 86 (a 「>>」).
- Why: 무량공처 stopped 홍림 about 5 turns a fight; 블록슛 caught 홍찬's 플래시 셀카 and 인생샷 about 7 times a fight; 거울 셀카 caught 대도's tools as techniques and sent them back whole (about 5 a fight); 주환's 바닥 내려찍기 went through 동연's 덩어리 방패 as if 힘힘힘 didn't apply to it; 대도 slipped 형진's 수능 한 방.
- New rules: a giant 홍림 can't be stopped (`giantFree`), and 우유 원샷 comes back a turn sooner (`rikaCd` 6 → 5); 플래시 셀카 and 인생샷 can't be swatted (`photoSwat` 0); 대도's three tools aren't caught by 거울 셀카 (`toolMirror` 0); a 덩어리 방패 cuts twice as much against 주환, 90% at most (`getoJogo` 2: 힘힘힘's 「a 방패 counts double against him」); 수능 한 방 can't be slipped by 도둑 체질 (`examSure`). Numbers: 풀메이크업 ×1.15 → ×1.1 (`overtimeDmg`), 재능 발휘 55% → 50% (`talentP`, back to V50's). The AI knows every one of them; the codex says so where each applies, and 홍림's giant chip says 「정지 안 걸림」.
- After (PRE V58): no grade inversion (none either on two other seed sets of 1000). Averages 하율 95.3 ≥ 한길 92.8 > 홍림 86.8 >> 예성 71.4 ≥ 익배 65.3 > 2급 50.4 / 47.3 / 45.7 > 3급 32.3 / 32.3 / 32.1 / 30.8 / 28.3 > 4급 22.3 / 16.9. Same-grade: 한길>홍림 81, 하율>홍림 80, 형진>주환 72, 호창>채호 66, 하율>한길 65, the rest 63 or less (호창>홍찬 58, 홍찬>대도 57, 주환>동연 61; 형진>대도 now 65, 형진>채호 62). 홍림>예성 91 and 홍림>익배 90, so the 「>>」 is wider than the 「>」 again. Thinnest cross-grade wins: 익배>대도 56.8 and 채호>야동 57.7 (every other one 58 or more).
- 3:3 (fair shuffle): without 특급 (3000 fights) in grade order, 1급 75/65 > 2급 61/57/51 > 3급 48/45/45/44/42 > 4급 35/32; with all 15 (8000 fights) 2급 형진 41.5 sits among the 3급 (38.5–42.8), within noise as before.
- Tried and dropped: shorter 무량공처 stops (`voidStun` 2: 하율>한길 jumped to 85), 홍림's 미세한 틈새 faster or stronger, 방패/크리에이티브/황금 사과 changes for 한길 (none moved 한길>홍림), a stronger 제웅 (호창>제웅 fell to 54–57).

V56.1 (error fixes; no rule or number changed in normal fights, PRE is V56's):
- 형진's 공부: the codex said 「단계당 공격·방어 +2%」. It is 공격 +1.5% and 방어 +1% a stage (the codex's `p` rounded 1.5 up to 2). Percentages now keep one decimal when they aren't whole (`p` in `codex.js`, `pctOf` in `chips.js`, and the 공부 tag and narration: 37.5% and 112.5% at 25 and 75 stages, not 38% and 113%); the attack/defence total chip likewise.
- 진짜 천재 (awakened 채호): the chip read 재능 110% (V56's 55%, doubled) and left the doubled defence chance at 45%. Now it reads 100% and 90%. `talentOf` never goes past 1, and the AI's expected damage against an awakened 채호 counts the doubled defence. Only fights with an awakened 채호 change; 1500 normal fights checked identical to V56.
- Checked for anything else: every codex number against the engine (337 templates, plus the numbers written into the text), every narration line of 740 engine fights (46,588 events of 44 kinds: no exception, no undefined/NaN), the rules check (caps, multiples of 5, replays), fights played frame by frame for all 15 (1:1, 2:2, 3:3, awakened), every control on every screen clicked, the dock and result buttons.

V56 (balance, 1:1 — 3:3 moves only within noise; PRE recomputed, 10000 per pair):
- Before (PRE V50, the same in V50.5): four grade inversions in 1:1 — 홍찬(3급)>형진(2급) 77, 호창(3급)>동연(2급) 58, 제웅(4급)>호창(3급) 57, 제웅>채호 55 — and two same-grade hard counters, 형진>동연 95 and 채호>대도 87.
- Why (from the fights): 플래시 셀카 stopped 형진 about 4 times a fight and the mirror sent his quizzes back; 동연's released curses bite many small blows, which 형진's 공부 cut by up to 80–90% (동연 then rested at full 주력 while 형진 grew) and 호창's 블록슛 caught about 20 times a fight (twice as often on his court); 광대 승천 ignores every defence, so 블록슛 and 재능 did nothing against 제웅's biggest hits; 채호 shrugged off about 5 of 대도's tool hits a fight with 재능.
- New rules: a released curse's bite goes past 형진's 공부 (`biteStudy` 0: how much of it still counts) and past 호창's 블록슛 (`biteSwat` 0: how often it still catches one); 대도's three tools (학폭 보내기·돈 훔치기·이어폰 훔치기) can't be shrugged off with 채호's 재능 (`toolPierce` 1). The AI's expected damage (`expHit`) knows all three. The codex says so on 동연, 형진, 호창, 채호 and 대도.
- Numbers: 플래시 셀카 stop 45% → 20% (`flashStun`); 광대 승천 per mark 40 → 35 (`resNail`) and 3 → 4 turns of rest (`resCd`); 단단한 광대 27% → 25% (`nobaraArmor`); 풀메이크업 damage ×1.2 → ×1.15 (`overtimeDmg`); 재능 발휘 50% → 55% (`talentP`); 크로스오버 stop 50% → 55% (`crossStun`).
- After (PRE V56): no grade inversion (also none on two other seed sets of 1000 per pair). Averages 하율 95.4 ≥ 한길 93.6 > 홍림 85.2 >> 예성 71.6 ≥ 익배 65.3 > 2급 동연 48.9 / 주환 47.7 / 형진 44.2 > 3급 채호 33.8 / 호창 33.4 / 조바오 31.7 / 대도 31.4 / 홍찬 27.2 > 4급 야동 24.3 / 제웅 16.3. The old inversions: 형진>홍찬 58, 동연>호창 67, 호창>제웅 59, 채호>제웅 64; 형진>동연 60, 채호>대도 51. 제웅 is now clearly the weakest (her average 24 → 16).
- Thinnest cross-grade wins left: 형진>대도 53 (untouched: 대도's tools cut through 공부), 형진>채호 55, 익배>대도 57, 호창>야동 57, 채호>야동 57. Still one-sided and left alone: 한길>홍림 92 (특급; 한길 > 홍림 by the rule), 호창>홍찬 84, 홍찬>대도 75, 주환>동연 73, 형진>주환 72.
- 3:3 (fair shuffle, 8000 fights each): all 15, before 2급 48.7/42.8/40.5 · 3급 42.2–39.9 · 4급 38.1/35.6; after 2급 47.6/44.2/40.2 · 3급 42.8–38.5 · 4급 37.8/34.8. A correction to V50.5: with all 15 the gap between 2급 형진 and the 3급 is within noise, before and after (3000 fights made it look ordered). Without 특급 (3000 fights) the order is clean: 1급 76/65 > 2급 61/56/50 > 3급 47/46/46/43/41 > 4급 38/31.
- Tried and dropped: a cap on 공부's defence (40–60%: 형진 still beat 동연 73–94%), 동연's AI weights (stock, rest), more 덩어리 healing and shield (`getoFeed` 55, `getoShield` 0.35: 동연 rose to 1급 익배's level in 3:3), 크로스오버 60% (호창 then beat 동연), 3점슛/속공 buffs for 호창.

V50.5 (balance, team fights only — every 1:1 fight is exactly as before, so PRE is still V50's):
- First, a correction: the random 3:3 numbers behind the V50 feedback (홍찬 9%, 야동 above 예성, 주환 below most 3급) came from a biased shuffle in the measuring script (`sort` with a random comparator: 홍찬 got a 특급 teammate 17 times in 6000 fights and a 특급 enemy 1123 times). Measured again with a fair shuffle (Fisher–Yates), 3:3 was already close to grade order. What was left: 홍찬 level with 4급 야동, and 3급 조바오 at the 1급 level (above every 2급).
- 거울 셀카 (홍찬): in a team fight the mirror also meets the next single blow aimed at a teammate, at half strength (`mirrorTeam`, `mirrorAllyK` 0.5: 35% less damage, half sent back). The hit shows 「홍찬의 거울」 and a line of light from 홍찬. The AI treats the whole side as mirrored (`mirrorFor`).
- 탱커 (조바오): holds only while he has more than half his HP (`tankAt` 0.5; before: always).
- 러시아형 부르기 (야동): when it hits more than one, the stop chance is halved again (`aoeStunK` 0.5; before 1).
- Fair 3:3, all 15 (3000 fights): 특급 87/83/64 > 1급 55/50 > 2급 47/45/44 > 3급 42/41/41/41/39 > 4급 38/36. Without 특급: 1급 74/65 > 2급 61/52/50 > 3급 49/46/44/43/43 > 4급 38/33. Before (same measure): 조바오 44–48 above 2급 동연 42, 홍찬 38–39 level with 야동 38.
- Also tried and dropped: 보정 필터 healing teammates, 주환 armour / HP / 힘힘힘 ×1.5 (these moved 1:1 far more than 3:3), lighter 와류 damage (it dropped 야동's 1:1).

V50.4: tap the 「+N」 chip under a HUD plate (the status chips that didn't fit) and a box opens under it with that fighter's name and every chip; a tap anywhere else, Esc, a new fight or a resize closes it (`openChipPop` in `stage.js`; the HUD lets the pointer through to that chip only).

V50.3 in short (features; no rule or number changed, PRE is V50's):
- 업적 (`js/app/feats.js`): 21 goals kept in this browser (store `feats`). Sixteen are read from a fight you played when it ends (첫 승리, 3·10연승, 하극상 — 4급만으로 1급·특급이 있는 팀, 약자의 반란, 흑섬 장인, 영역 대결 승리, 싹쓸이, 기사회생, 완벽한 승리, 전원 생존, 속전속결 — 18턴 안, 장기전 — 40턴 넘게, 역전승 — HP 비율이 40%p 밀렸다가, 어려움 정복, 3:3 승리; the thresholds were set from engine fights so each one can happen); five are counted across fights (모두와 함께: a win with every fighter, 관전러: 10 AI fights watched to the end, 통계 덕후: a finished 1000판, 명장면 수집가: 5 highlights, 토너먼트 관전: a final watched). Replays never count. A card drops in at the top when one is earned (`featToast`), and 도감 → 기록 lists them all with progress (`renderFeats`).
- Hold a talisman down (or rest the mouse on it) to read what it does: a card above the hand with the 도감's own entry for that move (`codexEntry` finds it by slot, 영역전개, 반전술식 or name), so the words and numbers are the codex's, and why it is sealed if it is. Sealed talismans let the pointer through to the hand so they can be read too; a hold never picks the move. The face-down hand's line says so: 「부적을 길게 누르면 설명이 나와요」.

## Files

| file | what it holds |
|---|---|
| `index.html` | all markup: home, menus, battle HUD, deck, result, codex holder |
| `css/style.css` | the whole look (talisman theme; tokens at the top) |
| `js/engine.js` | the rules: seeded `simulate()`, MOVES, TUNE (all numbers), CHAR, SHIKI, the AI |
| `js/words.js` | names (FX), Korean/Japanese labels (META), narration lines |
| `js/data/pre.js` | precomputed win-rate matrix (`PRE`) |
| `js/data/faces.js` | the face cut-outs (`FACE_IMG`, embedded images) and their measurements (`FACE_META`) |
| `js/core.js` | renderer, bloom + impact pass, game clock, camera director, canvas textures |
| `js/codex.js` | 캐릭터 도감 text; `{{...}}` slots read numbers from the engine |
| `js/arenas.js` | the 8 arenas: menu cards (ENVS), palettes, motes, floor painting, 3D dressing |
| `js/world.js` | sky, lights, floor disc, motes, rain, the domains' worlds, `setTheme` / `setEnv` |
| `js/body/kit.js` | building blocks: outlines, `part`, baking, capsule/lathe/ellipsoid |
| `js/body/poses.js` | every pose (`P.name`: joint angles) |
| `js/body/looks.js` | **each fighter's appearance** (`SPEC`: colours, hair, clothes, props, build) |
| `js/app/feats.js` | 업적 (V50.3): the goals, the checks when a fight ends, the toast, the list in 도감 → 기록 |
| `js/app/updates.js` | 업데이트 (V86): the keywords, every version's day and changes by keyword for players, the screen (a timeline by month) and its keyword filter |
| `js/body/motion.js` | how a body moves between poses (V50.1): the order joints arrive in (`LEAD`), head and hands on springs (`FOLLOW`), idle things (`FIDGET`), the knees-first KO pose, the winners' celebration (`CHEER`) |
| `js/body/face.js` | painted cartoon faces + portrait faces on the head |
| `js/body/hair.js` | hair styles, hands, the panda badge |
| `js/body/props.js` | weapons and held items |
| `js/body/fighter.js` | `Fighter` class core: pose/animation, flash, alpha, update loop |
| `js/body/fighter_human.js` | building a human body from `SPEC` |
| `js/body/fighter_panda.js` | 조바오's body and gorilla form |
| `js/body/fighter_spirits.js` | 리카's body (this game's own design) |
| `js/beasts.js` | 대하율's body (`bodyOf('maho')`, a Fighter built from `SPEC.maho`: a bigger 하율 wearing 하율's face) and the floor shadow texture |
| `js/fx.js` | particles, rings, slashes, beams, trenches, numbers, callout, cut-in |
| `js/audio.js` | synthesized sounds and music |
| `js/chips.js` | status chips on the HUD plates |
| `js/stage.js` | who stands where, 리카 behind 홍림, 대하율 in front of 익배 (and 익배 stepping back), HUD plates, caption |
| `js/moves/kit.js` | choreography toolkit (approach, landHit, knock, camera shots) + basic strikes |
| `js/moves/gag.js` | shared props for the gag concepts: blocks, stink, goo, barbell/dumbbell, sock, giant shoe, spiral |
| `js/moves/<fighter>.js` | each fighter's techniques (gojo, sukuna, yuta, nanami, nobara, toji, panda, megumi, kashimo, geto, jogo, hyungjin, hochang, hongchan, chaeho); hochang.js also builds 「농구 코트」's room (`court`), hongchan.js the mirror stand (`mirrorStand`) |
| `js/moves/area.js` | area attacks (러시아형 부르기, 피지 폭풍, 폭풍 구토, 광대 폭발) |
| `js/moves/dispatch.js` | which function stages which move (`ACT_FX`) |
| `js/events.js` | everything that isn't an attack: domains, KO, intro + VS splash, summons, rest… |
| `js/battle.js` | a fight: arena pick, run the engine, the talisman deck, result, controls |
| `js/app/main.js` | screens (home, 대전, AI 매칭, 토너먼트, 도감), constants (grades, taglines), the 3D scene behind menus |
| `js/app/pick.js` | the two-team picker (`makeTeams`) and the 대전 screen (my team plays, the other is AI) |
| `js/app/custom.js` | AI 매칭: AI teams (1:1 · 2:1 · 2:2), rules, special rules, 극단적인 능력, 1000판 |
| `js/app/tour.js` | 토너먼트 |
| `js/app/records.js` | history, 명장면, replays, win-rate rank/table, two-fighter compare (도감's 승률·기록 tabs) |
| `js/app/chars.js` | 도감: its three tabs, the character page and model viewer |
| `js/app/sim.js` | 1000판 simulation sheet |
| `js/app/boot.js` | sound/flash/face toggles, the render loop, start-up |
| `img/<id>.jpg` | portraits (cut-in, VS screen, avatars), 3:4 crops of each friend's photo made by `tools/assets.py` (the avatar's aim is `face` in `FX`, words.js); `kashimo2.jpg` is the 사춘기 대폭발 cut-in |

## Where to change common things
- 최적화 모드: what it cuts is read from `LITE` where it happens (core.js renderer, app/boot.js loop and `setLite`, fx.js `emit`/`debris`/`shards`/`ghost`, world.js `updateWorld`, app/sim.js `SIM_N`); the rest follows `REDUCE`.

- A fighter's clothes, colours, hair, build → `js/body/looks.js` (shapes in `fighter_human.js`: tops `hoodie`/`polo`/`jacket`/`tshirt`…, extras `pack`, `blockPack`, `sack`, `nameTag`, `pendant`, `crown`, `liftBelt`, `stains`, `cheekbones`; hair `bowl`, `shaggy`, `ahoge`)
- A new photo → copy it to `dev/battle/`, set its eyes and chin in `tools/faces.ps1` (`FACES`; `MASK` keeps the oval on the face, `MIRROR` when the far cheek is missing), run `& tools\faces.ps1 -Only <id>` (Windows, no Python: it writes `img/face/<id>.jpg`, the portrait `img/<id>.jpg` and the entry in `js/data/faces.js`, and prints the avatar position for `FX[id].face`). The older 11 were made with `tools/faces.py` + `tools/assets.py`
- 리카's body → `js/body/fighter_spirits.js`; 대하율's look → `SPEC.maho` in `js/body/looks.js`
- 익배's moves (아으, 안궁금해, 스카ㄱㄱ), 대하율's attack, its entrance and exit → `js/moves/megumi.js`; speech bubbles, the PC방 seat and the flipping sign → `js/moves/gag.js`; 「밤샘 피시방」's room → `garden` in `js/world.js`
- A technique's animation → `js/moves/<fighter>.js`; its numbers → `TUNE` / `MOVES` in `js/engine.js`
- The feel shared by every move (V47) lives in three places, so one change reaches all fifteen fighters:
  - `js/body/fighter.js`: `sway` (a group between `root` and `body`) carries the springs in `spr` — lean from speed (`lx`, `lz`), squash on a landing (`sq`), the whip of chest and head (`wh`); `hitReact(dir, power)` and `squash(v)` push them. Poses, the knock-back spin and the lying body turn `body`, never `sway`. Standing bodies breathe on their own beat (`brT`, `seed`), harder when `st.weary`.
  - `js/moves/kit.js`: `approach` (coil, floor trail, brake), `tap` / `landHit` (recoil, `streaks`, `flare`, the picture bends from 150 damage, the lethal blow's moment — `e.finShown`), `knock` (one skip off the floor), `smear` on every basic swing, sparks off a blocked blow.
  - `js/fx.js`: `flare`, `streaks`, `smear`, `dashTrail`, `paperFall` (the end of a fight), `inkWipe` (menus ↔ fight).
- Signs of a fighter's state (V47, `stateSigns` in `js/stage.js`, fed by `f.st` from `syncWorld`): stars circle a stopped head, steam after a burnout or bind, Z's while resting, sweat under 25% HP.
- HUD feedback (V47): `platePulse` (`hit` / `heal` classes on a plate, in `hudSet`), HP notches every 250 (`--seg`), the turn slip's `tick`, `#game.danger` (my side under 25% HP), `body.paused`, `.view.enter` (a screen's entrance, set in `showScreen`), the result's tiles (`.rs-tile`, `showResult`).
- Skill card look → `.sk` rules in `css/style.css`; card glyphs and names → top of `js/battle.js`
- Phone layout (cards in 3 columns, bigger type) → the `@media (max-width:520px)` block in `css/style.css`
- 리카 beside 홍림: `rikaSpot`, `showRika`, `rikaAlpha` in `js/stage.js` (visibility follows `RIKA.want`)
- A new arena → `js/arenas.js` only
- 하예성's 환수호박: the entrance is `doAmber` in `js/events.js`; the blue flame, the swapped face and portrait (`amberLook`, body class `amber-k`) and the arcs are in `js/moves/kashimo.js`
- 한길's and 슥하율's extra flourishes: their basics in `SG_MELEE` (`js/moves/kit.js`), their domain openings in `SG_DOMAIN` (`js/events.js`); `sgAura` / `pressure` (kit.js) are the shared aura and ground-shock helpers
- 환수호박's second action each turn (`TUNE.amberActs`) is the block right after `act(me, ch)` in the turn loop of `js/engine.js`; it pushes an `again` event (`doAgain` in `js/events.js`) before asking a player for the second pick
- 정죠고's 화상 (`scald`, ticks at the start of the victim's turn in the engine's turn loop) and his domain 개관철위산 (`volcano`: hits in `applyDomain`, the world `ironMount` in `js/world.js`, the hits in `doDomainHits`)
- 익배's 가스라이팅: once a fight, only at `TUNE.gaslightAt` HP or less; 대하율 (engine id `mahoraga`, `SHIKI.mahoraga.hp`) fights for `TUNE.gaslightTurns` turns with only 하율's basic (겨드랑이 펀치; `doMeleeNoHop(b, D, e, { mv: 'claw', sg: 'sukuna' })`), no 숙성; 익배 steps back (no action, no 주력) and every attack on him lands on 대하율
- Grades (`GRADE_OF` → `GRADE_NAME` / `GRADE_SEAL` in `js/core.js`, the engine's `GRADE_N`): 한길·홍림·야동 특급, 대도·예성 1급, 조바오·제웅 2급, 호창·익배 3급, 형진·채호·주환·홍찬·동연 4급 (V71; the HUD seal is 一二三四). After a balance change check that each grade's average 1:1 win rate still sits in its own band (`node dev/battle/pre.js 10000` prints them)
- Battle pace: `PACE` in `js/core.js` slows the whole game clock (0.85 at 1×); the speed button multiplies on top
- A new fighter → engine (`CHAR`, `CHAR_IDS`, `MOVES`, `TUNE`, `AI` weights via `aiOf`, `BASIC`, its techniques in `act`, `legal` and `chooseAI` (the value of each new technique), new cooldown keys in the turn loop), `words.js` (FX, META, LINES, FIN, describe), `looks.js` (+ poses in `poses.js`), `moves/<id>.js` + `dispatch.js` + its `<script>` in `index.html`, `chips.js`, `codex.js`, the lists at the top of `app/main.js` (IMG, TAGLINE, AWAKE, WIN_POSE, SHOW_POSE, AURA_COL), `core.js` SHORT and `GRADE_OF`, `battle.js` SK_K / CARD_NAME / MV_HINT / BASIC_MV; its face and portrait with `tools/faces.ps1`
- Balance numbers → `TUNE` / `MOVES` in `js/engine.js`; then recompute the win-rate table: `node dev/battle/pre.js 10000` writes `js/data/pre.js` itself. All checks at once: `dev/check.js` (multiples of 5, replays, 1–3 per team, battle log and chips, `bal/ledger.js` HP and 주력 books, `bal/rules.js` measured rules). Tuning: `dev/tune/score.js` (scorecard: grades, upsets, first mover, team fights), `dev/tune/report.js` (everything the final patch asked for: turns, HP left, 주력, move use and value, domains, head count, difficulty), `dev/tune/opt.js` (searches patch knobs against the grade targets), `dev/tune/aiopt.js` (searches each fighter's `AI` weights), `dev/tune/bots.js` (AI against simple play), `dev/tune/tune.js` + `apply.js` (write the numbers back). `dev/ui_test.js` plays real fights through the real UI when pasted into the page and compares the screen with the engine. `dev/cap.js` (V47) steps the real game frame by frame in headless Chromium and saves pictures (it replaces requestAnimationFrame, so timing doesn't depend on the renderer's speed); `dev/sheet.py` lays them out on one sheet
- Glow: models and scenery are capped under the bloom threshold in `toon()` (`js/world.js`); only effects glow
- Menu text → `index.html`; codex text → `js/codex.js`

Old saves may carry the arena `cycle` (an earlier version switched arenas mid-fight); it now means `random`.

## Names: code ids stay, everything shown is the new concept
The engine and the code still use the old ids (gojo, sukuna, …, and move ids like `blue`, `rika`, `mahoraga`); only what is shown changed.
| id | name | concept | notes |
|---|---|---|---|
| gojo | 한길 | 블록 게임 | 무하한 → 방패 (`shieldUp` via `barrier`), 육안 → 크리에이티브 모드, void → 모루 지옥 (`anvilDrop`) |
| sukuna | 하율 | 냄새·더러움 | removed from the game in V67 (not in `CHAR_IDS`); his body, face and 겨드랑이 펀치 live on in 대하율 |
| yuta | 홍림 | 작은 키 | build h 0.86; 리카 완전현현 → 우유 원샷 = `setGiant` (`GIANT_SIZE`), no 리카 model, `rikaTurns` turns then `rikaCd` turns' wait, `rikaDef` less damage taken; swords → 소인국; 미세한 틈새 (V49, `gap`: a stage every `gapEvery` game turns, `gapMax` at most; `gapRoll` in the engine — every attack of his, 고함 and 따라 하기 too since V50, goes through defence, 방패 and dodge `gapP` × stage of the time) |
| nanami | 야동 | 여장 → 여장괴물 | V66: bag → 핸드백 후리기, heel → 하이힐 찍기, kiss → 뽀뽀 세례, twirl → 드레스 회오리, monster → 여장괴물 강림, toilet → 「오줌받아라」; 여장 stages (`dress`, `setDress`; `setMakeover` is stage 3 or 0) |
| nobara | 제웅 | 뾰족한 광대 | V66: butt → 광대 박치기, poke → 뾰족 광대 찌르기, drill → 광대 드릴 (`wound`), rise → 광대 승천, missile → 광대 미사일, hell → 「광대지옥」 (`recoil`); every blow is the cheekbone itself (`cheekWind`/`cheekHit` poses, `cheekPop` swells the cheekbones, `cheekPos`); no 광대 자국 any more |
| toji | 대도 | 대장도둑 | 천여주박 → 도둑 체질; cloud → 학폭 보내기 (`thugMesh`, `brawlCloud`), soul → 돈 훔치기 (`lootFly`), spear → 이어폰 훔치기 (`earbudMesh`, prop hook); a broken tool is 들통 |
| megumi | 익배 | 가스라이팅 | mstrike → 아으, nocare → 안궁금해, pcbang → 스카ㄱㄱ, gaslight / mahoraga → 대하율 (`img/maho.jpg` is a render of it), garden → 밤샘 피시방 |
| panda | 조바오 | 뚱뚱함 | 고릴라 핵 → 폭식 모드 (예비 핵 → 야식 부활 was removed in V43); paw → 드럼통 던지기, belly → 드럼통 가두기, drum → 드럼통 폭탄 (`drumMesh`, `moves/panda.js`); 탱커, 먹방 (`pandaEat`) |
| kashimo | 예성 | 여드름 | 전하 → 여드름, 환수호박 → 사춘기 대폭발 (V49: techniques cost `amberRate` of their price, `amberTurns` + 1 turns; V50: he stays 1급 throughout — `atkGrade`/`defGrade` no longer count it, and his 1급 limits stay) |
| geto | 동연 | 조바오 상위 호환 | `fat` build; 주령 → 뱃속 덩어리 (goo); a released one's bite (`bite`) goes past 형진's 공부 (`biteStudy`) and 호창's 블록슛 (`biteSwat`) (V56) |
| jogo | 주환 | 근육맨 | 화상 → 근육통, meteor → 바벨 낙하 (V66: no domain; 헬스장's code is unused) |
| hyungjin | 형진 | 공부 | 공부 단계 `study` 0–`studyMax`: +`studySkill` for every technique he uses (nothing for basic strikes, turns or blows taken); `studyAtk` more damage and `studyDef` less taken a stage (defence capped at 90%; not against 동연's bites, `biteStudy`) |
| hochang | 호창 | 농구 | (new) 블록슛 (`swat`; not 동연's bites, `biteSwat`), 크로스오버, 3점슛, 덩크 (V66: no domain; 「농구 코트」's code is unused) |
| hongchan | 홍찬 | 거울 셀카 | (new) 플래시 셀카, 거울 셀카 (`mirror`: pokes for `mirrorPoke`, then the next single blow is cut and `mirrorBack` of a technique, `mirrorBackBasic` of a basic strike goes back, a reflected technique gives `mirrorCe` 주력), 인생샷 |
| chaeho | 채호 | 재능충 | 재능: `talentP` of his blows ×`talentMult`, `talentDefP` of single blows at him −`talentDefCut` (`talent` / `natural`; not 대도's tools, `toolPierce`) |
`rctName(id)` (words.js) gives 반전술식 its per-fighter name (주환 프로틴 원샷, 홍림 우유 한 잔).

## Fixed rules
- Attack slots and damage limits (V48; `SLOTS`, `SLOT_CAP`, `GRADE_N`, `GRADE_CAP`, `DOM_CAP` in `js/engine.js`, checked by `dev/bal/caps.js`): every fighter's attacks are
  [평타, 능력1 … 능력4]; below 특급 each slot's top roll has a cap by grade (1급 110/140/170/210/280, 2급 100/130/160/200/270, 3급 90/120/150/190/260, 4급 80/110/140/180/250).
  Boosts and chance multipliers don't count; stacked extras (덩어리, 여드름, 광대 자국, the mirror's reflection) are held under the grade's 능력4 cap (`capOf`); a non-특급 domain totals 300 a target at most.
  Not every attack of a fighter may sit at its cap, and every range is 15–60 wide. Each fighter's strongest attack has a 2–3 turn cooldown.
- Domains (`applyDomain`): a sure hit on every enemy that ignores every defence (방패, 육안, 숙성, 출렁, 갑옷…); only 간이영역 softens it.
  대도 is out of every domain's reach (no damage, stop or buff; `unseen`). A capped owner's per-target total is held under its cap (`capHits`).
- 광역 분산 (V40, `TUNE.aoeSplit`): an area attack or a domain that strikes 2 / 3 enemies deals that share to each (와류's stop chance too); 1:1 is untouched.
- 후공 보정 (V40, `TUNE.secondCe`): the side that moves second starts with that much more 주력 (up to its maximum); the `intro` event names it.
- 자연회복 (V42, `restHeal`, `restCd`): the resting turn itself, then `restCd` of the fighter's own turns without it.
- 영역전개 (V42, V65, V66): 한길·홍림·야동·제웅·익배; `domCost` 50 for all, from game turn `domFrom` (15), open for `domTurns` (5; `simpleTurns` 4 after a 간이영역 answer; `clashTurns` 5 in a clash) of the owner's turns, `domBuffDmg` (+15%) while it is open; the next one `domCdAfter` (6) own turns after it closes (the countdown waits while it is open). `domainBlow` (the first blow), then `domainEffect` (while open): void stops for the whole time, swords cut every enemy blow (`swordAtk`), garden allows basic strikes only, toilet pees (`pee`), hell sends blows back (`hellBack`, `recoil`).
- 영역 대결 (V66): an enemy free to open its own (`canAnswer`) answers `clashAnswer` (80%) of the time and pays `domCost`; both open (`clashWith`), both first blows land, then both effects; every turn `clashWin` (10%) settles it and the loser's domain closes (`closeDomain`). A stopped enemy can't answer. 간이영역 (`simpleCost` 30, `simpleDmg` 0.25) cuts only the domain's first blow and shortens it to `simpleTurns`; the AI judges whether it is worth it, for player sides too.
- 주력 (V43; 15 since V48): everyone gets `TUNE.regen` back per own action (nothing on a stopped turn); nothing adds to it now (하율's 숙성 is gone in V66; 형진's 모범생 and 야동's 풀메이크업 bonus were dropped in V48; `studyRegen`, `overtimeRegen` are 0). 반전술식 costs `RCT_COST` for everyone.
- 방패 (V48): `block` per move (40/30/20/10% by tier), a blow it doesn't stop lands `infinityGuard` (35% lighter); 크리에이티브 모드 halves prices and takes `sixEyesCut` more (gone at `eyesLostAt`).
- Stops, burnouts and binds go through `stopOn` / `burnOn` / `bindOn` (V43): 조바오 (탱커) and 대폭발 shrug them off, 익배 runs to the PC방 (`pcroom`).
- 탱커 (V43, `targetsOf`, `redirect`): while 조바오 stands, every single blow at his side goes to him (area attacks and domains don't). Team AI spreads its single blows (`aimed`, `spreadK`, `pickTarget`).
- 강함 순서 (V71): the user said a higher grade need not win. Keep the 특급 the strongest and each grade's members close to one another (`bal71.sh` in the session tools prints tiers, same-grade pairs and the strongest upsets); counters across grades are fine.
- 수적 열세 (V42, `outAtk`, `outDef`): a side that started with fewer fighters deals more and takes less per fighter short (`fewAtk`, `fewDef`; domains still go through defence).
- 난이도 (V42, `DIFF` in the engine, `aiErr`, `aiSharp` options): 쉬움 weakens the AI and makes it press the wrong button at times; 어려움 is a little stronger and always takes its best move.
- AI (V42, `chooseAI`): weighs every legal option in HP points (what the hit really does now, kills, stops, 주력 price, the opponent's mirror and shield, its own HP); `AI[id]` holds each fighter's weights.
- The 특급 passive (`gradeAtk` / `gradeDef`) was removed in V38 (kept at 0), so being 특급 changes no damage now; it only lifts the attack limits (`GRADE_CAP` 0) and 큰 놈 사냥 hits anyone. 한길's 만렙 was removed in V42 at the user's request.
- HP (`CHAR.*.hp`, V66.1, the user's rule): by grade — 특급 1500, 1급 1250, everyone else 1000. Balance goes through moves, passives and AI, not HP.
- Every damage number and 주력 price is a multiple of 5: `MOVES` ranges and costs are written in 5s, `roll()` rolls in steps of 5,
  and `r5()` rounds what lands (`land`, `hit`, `shikiHurt`, domains, self-damage). Gojo's 육안 discount goes through `r5` too.
