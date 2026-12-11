/** اختبارات مخفّضة لآلتي الحالات — رقم الحظ + إعدادات معركة الصور.
 *  تُشغَّل بـ: npx tsx scripts/lucky-reducer-test.ts
 *  (لا إطار اختبار في المشروع — عدّاد نجاح/فشل صريح ورمز خروج). */
import {
  aliveMains,
  aliveReserves,
  clampLuckySettings,
  createLuckyState,
  findLuckyPlayer,
  luckyReducer,
  luckyWinner,
} from '../packages/shared/src/lucky-number';
import type { LuckyGameState, LuckySettings } from '../packages/shared/src/lucky-number';
import {
  battleReducer,
  battleWorth,
  buildBattleDeck,
  clampBattleSettings,
  createBattleState,
  DEFAULT_BATTLE_SETTINGS,
} from '../packages/shared/src/battle-pictures';

let pass = 0;
let fail = 0;
const failures: string[] = [];

function check(name: string, cond: boolean, extra = ''): void {
  if (cond) {
    pass += 1;
    console.log(`  ✓ ${name}`);
  } else {
    fail += 1;
    failures.push(name);
    console.log(`  ✗ ${name}${extra ? ` — ${extra}` : ''}`);
  }
}

function startLucky(settings: Partial<LuckySettings> = {}): LuckyGameState {
  const s = clampLuckySettings(settings);
  let st = createLuckyState(null, 'direct', s);
  st = luckyReducer(st, { type: 'start', mode: 'direct', settings: s });
  return st;
}

function spinTo(st: LuckyGameState, reels: [number, number, number]): LuckyGameState {
  let s = luckyReducer(st, { type: 'spin', machine: 1, reels });
  for (let i = 0; i < 8; i += 1) s = luckyReducer(s, { type: 'tick', dt: 0.25 });
  return s;
}

function tickFor(st: LuckyGameState, seconds: number): LuckyGameState {
  let s = st;
  const steps = Math.ceil(seconds / 0.25);
  for (let i = 0; i < steps; i += 1) s = luckyReducer(s, { type: 'tick', dt: 0.25 });
  return s;
}

/* ================= رقم الحظ ================= */

console.log('\n— رقم الحظ: البدء والتشكيلة —');
{
  const s = startLucky();
  check('يبدأ في play', s.phase === 'play');
  check('4 أساسيين لكل فريق', aliveMains(s.teams[0]).length === 4 && aliveMains(s.teams[1]).length === 4);
  check('2 احتياط لكل فريق', aliveReserves(s.teams[0]).length === 2 && aliveReserves(s.teams[1]).length === 2);
  check(
    'أرقام الأساسيين 1-8',
    JSON.stringify(s.teams[0].players.filter((p) => p.status === 'main').map((p) => p.number)) === '[1,2,3,4]' &&
      JSON.stringify(s.teams[1].players.filter((p) => p.status === 'main').map((p) => p.number)) === '[5,6,7,8]',
  );
  check('الاحتياط بلا رقم (0)', s.teams[0].players.filter((p) => p.status === 'reserve').every((p) => p.number === 0));
  check('الدور الأول لفريق النار وأول لاعب', s.turnTeam === 0 && s.turnPlayerId === 'f0');
  check('الرقم التالي 9', s.nextNumber === 9);
  check('موقّت الاختيار الافتراضي 20', s.settings.pickSeconds === 20);
}

console.log('\n— رقم الحظ: السبعات والإقصاء —');
{
  let s = startLucky();
  s = spinTo(s, [7, 2, 3]);
  check('7 واحدة → مرحلة اختيار بباقٍ 1', s.phase === 'pick' && s.pickRemaining === 1);
  check('المُقصي هو صاحب الدور', s.pickerId === 'f0');
  check('موقّت الاختيار 20 ثانية', s.timeLeft === 20 && s.timeTotal === 20);
  const before = s;
  s = luckyReducer(s, { type: 'pick', number: 99 });
  check('رقم غير موجود لا يغيّر شيئاً', s === before);
  s = luckyReducer(s, { type: 'pick', number: 5 });
  check('اختيار 5 يُقصيه ويكشف النتيجة', s.phase === 'reveal' && findLuckyPlayer(s, 's0')?.status === 'out');
  check('إقصاءات النار = 1', s.eliminations[0] === 1);
  s = luckyReducer(s, { type: 'next' });
  check('next ينقل الدور لفريق البحر', s.phase === 'play' && s.turnTeam === 1);
  check('الجولة الثانية', s.round === 2);

  s = spinTo(s, [7, 7, 4]);
  check('77 → باقٍ 2', s.phase === 'pick' && s.pickRemaining === 2);
  s = luckyReducer(s, { type: 'pick', number: 1 });
  check('بعد أول اختيار يبقى 1', s.phase === 'pick' && s.pickRemaining === 1);
  s = luckyReducer(s, { type: 'pick', number: 2 });
  check('بعد ثاني اختيار → reveal', s.phase === 'reveal');

  // 777 في لعبة جديدة: الخصم لديه 4 أحياء والعدد 3 < 4 → اختيار 3
  s = startLucky();
  s = spinTo(s, [7, 7, 7]);
  check('777 → باقٍ 3', s.phase === 'pick' && s.pickRemaining === 3);
}

console.log('\n— رقم الحظ: الزوج والاحتياط —');
{
  let s = startLucky();
  s = spinTo(s, [5, 5, 2]);
  check('55 → احتياط يدخل', s.phase === 'reveal' && s.outcome?.kind === 'reserve');
  check('الاحتياط الأول صار أساسياً برقم 9', aliveMains(s.teams[0]).length === 5 && findLuckyPlayer(s, 'fr0')?.number === 9);
  check('بقي احتياط واحد', aliveReserves(s.teams[0]).length === 1);

  s = startLucky({ pairBringsReserve: false });
  s = spinTo(s, [5, 5, 2]);
  check('الزوج مطفي بالإعدادات → لا شيء', s.phase === 'reveal' && s.outcome?.kind === 'nothing');

  s = startLucky();
  s = spinTo(s, [1, 2, 3]);
  check('أرقام مختلفة → لا شيء', s.phase === 'reveal' && s.outcome?.kind === 'nothing');

  s = startLucky();
  s = spinTo(s, [5, 5, 5]);
  check('ثلاثة متشابهة تُحسب زوجاً → احتياط', s.outcome?.kind === 'reserve');
}

console.log('\n— رقم الحظ: موقّت الاختيار والفوز —');
{
  let s = startLucky();
  s = spinTo(s, [7, 2, 3]);
  s = tickFor(s, 20);
  check('انتهاء الموقّت يُقصي المُقصي نفسه', s.phase === 'reveal' && findLuckyPlayer(s, 'f0')?.status === 'out');
  check('الفريق ما زال لديه لاعبون فلا فوز بعد', s.winner === null && luckyWinner(s) === null);

  // فوز بالإقصاء الكامل عبر اختيارات متتالية: فريقان من 3 بلا احتياط
  s = startLucky({ mainPerTeam: 3, reservesPerTeam: 0 });
  s = spinTo(s, [7, 7, 3]);
  check('77 مع فريقين من 3 → اختيار 2', s.phase === 'pick' && s.pickRemaining === 2);
  s = luckyReducer(s, { type: 'pick', number: 4 });
  s = luckyReducer(s, { type: 'pick', number: 5 });
  check('بعد إقصاء 2 من 3 → reveal', s.phase === 'reveal' && aliveMains(s.teams[1]).length === 1);
  s = luckyReducer(s, { type: 'next' });
  s = spinTo(s, [7, 2, 3]);
  s = luckyReducer(s, { type: 'pick', number: 1 });
  check('إقصاء لاعب من النار → reveal', s.phase === 'reveal');
  s = luckyReducer(s, { type: 'next' });
  s = spinTo(s, [7, 2, 3]);
  s = luckyReducer(s, { type: 'pick', number: 6 });
  check('إقصاء آخر لاعب بحر → finished والفائز النار', s.phase === 'finished' && s.winner === 0);

  // 777 تُقصي كل الأحياء فوراً (العدد أكبر من الأحياء)
  s = startLucky({ mainPerTeam: 2, reservesPerTeam: 0 });
  s = spinTo(s, [7, 7, 7]);
  check('777 مع خصم من 2 → فوز فوري بدون اختيار', s.phase === 'finished' && s.winner === 0);

  // فوز بانتهاء موقّت المُقصي وهو آخر لاعب حي في فريقه
  s = startLucky({ mainPerTeam: 2, reservesPerTeam: 0 });
  const surg: LuckyGameState = JSON.parse(JSON.stringify(s));
  surg.teams[0].players.find((p) => p.id === 'f1')!.status = 'out';
  s = spinTo(surg, [7, 2, 3]);
  s = tickFor(s, 20);
  check('موقّت ينتهي على آخر لاعب → فوز البحر', s.phase === 'finished' && s.winner === 1);
}

console.log('\n— رقم الحظ: الإعدادات والتحولات المرفوضة —');
{
  let s = createLuckyState(null, 'direct');
  s = luckyReducer(s, { type: 'update-settings', settings: { pickSeconds: 30, mainPerTeam: 3 } });
  check('تعديل الإعدادات في اللوبي', s.settings.pickSeconds === 30 && aliveMains(s.teams[0]).length === 3);

  s = startLucky();
  const before = s;
  s = luckyReducer(s, { type: 'update-settings', settings: { pickSeconds: 30 } });
  check('تعديل الإعدادات أثناء اللعب مرفوض', s === before);
  s = luckyReducer(s, { type: 'pick', number: 5 });
  check('pick خارج مرحلة الاختيار مرفوض', s.phase === 'play');
  s = luckyReducer(s, { type: 'next' });
  check('next خارج reveal مرفوض', s.phase === 'play');
  const lobby = createLuckyState(null, 'direct');
  const lobbySpin = luckyReducer(lobby, { type: 'spin', machine: 1, reels: [7, 7, 7] });
  check('spin في اللوبي مرفوض', lobbySpin === lobby);

  const clamped = clampLuckySettings({ pickSeconds: 3, mainPerTeam: 99, elimSeven: 0 });
  check('تقييد الإعدادات', clamped.pickSeconds === 5 && clamped.mainPerTeam === 8 && clamped.elimSeven === 1);

  s = startLucky({ elimSeven: 2 });
  s = spinTo(s, [7, 2, 3]);
  check('elimSeven=2 → باقٍ 2', s.pickRemaining === 2);

  s = startLucky();
  s = luckyReducer(s, { type: 'set-team', userId: 'u1', team: 1 });
  check('set-team يسجّل فريق اللاعب', s.playerTeams.u1 === 1);

  // تناوب الأدوار داخل الفريق
  s = startLucky();
  const firstTurn = s.turnPlayerId;
  s = spinTo(s, [1, 2, 3]);
  s = luckyReducer(s, { type: 'next' });
  const seaTurn = s.turnPlayerId;
  s = spinTo(s, [1, 2, 3]);
  s = luckyReducer(s, { type: 'next' });
  check('الدور يتناوب بين الفريقين ولاعبيهم', s.turnTeam === 0 && s.turnPlayerId !== firstTurn && seaTurn !== null);
}

/* ================= معركة الصور: الإعدادات ================= */

console.log('\n— معركة الصور: الافتراضي يساوي السلوك الحالي —');
{
  const s = createBattleState(null, 'direct', ['فريق النار', 'فريق البحر']);
  check('الإعدادات الافتراضية كما قبل', JSON.stringify(s.settings) === JSON.stringify(DEFAULT_BATTLE_SETTINGS));
  check('الرزمة 10 صور', s.deck.length === 10);
  check('موقّت الجولة 45', s.timeLeft === 45);
  check('قيمة الصورة 100', battleWorth(s) === 100);
  check('درع واحد وغارتان', s.teams[0].shields === 1 && s.teams[0].raids === 2);
  check('buildBattleDeck(3) يعطي 3', buildBattleDeck(3).length === 3);
}

console.log('\n— معركة الصور: إعدادات مخصصة تنعكس في اللعب —');
{
  let s = createBattleState(null, 'direct', ['أ', 'ب']);
  s = battleReducer(s, { type: 'start', mode: 'direct', teamNames: ['أ', 'ب'], settings: { rounds: 2, roundSeconds: 30 } });
  check('rounds=2 → رزمة من 2', s.deck.length === 2);
  check('roundSeconds=30 → الموقّت 30', s.timeLeft === 30);

  s = createBattleState(null, 'direct', ['أ', 'ب']);
  s = battleReducer(s, { type: 'start', mode: 'direct', teamNames: ['أ', 'ب'], settings: { basePoints: 50 } });
  s = battleReducer(s, { type: 'correct', team: 0 });
  check('basePoints=50 → النقاط 50', s.lastPts === 50);

  s = createBattleState(null, 'direct', ['أ', 'ب']);
  s = battleReducer(s, { type: 'start', mode: 'direct', teamNames: ['أ', 'ب'], settings: { hintPenalty: 10 } });
  s = battleReducer(s, { type: 'hint' });
  check('hintPenalty=10 → القيمة 90', battleWorth(s) === 90);

  // الغارة بقيمة مخصصة
  s = createBattleState(null, 'direct', ['أ', 'ب']);
  s = battleReducer(s, { type: 'start', mode: 'direct', teamNames: ['أ', 'ب'], settings: { raidPoints: 25 } });
  s = battleReducer(s, { type: 'correct', team: 0 });
  s = battleReducer(s, { type: 'keep' });
  s = battleReducer(s, { type: 'next' });
  s = battleReducer(s, { type: 'correct', team: 1 });
  s = battleReducer(s, { type: 'raid' });
  check('الغارة على فريق عنده درع → مرحلة قرار الدرع', s.phase === 'raid-decide');
  s = battleReducer(s, { type: 'raid-accept' });
  check('raidPoints=25 → سرقة 25', s.teams[1].score === 125 && s.teams[0].score === 75);

  // السرقة بالقيمة الكاملة عند إطفاء النصف
  // (ملاحظة: السرقة تكشف مربعين إضافيين −5 لكل منهما: 100−10=90)
  s = createBattleState(null, 'direct', ['أ', 'ب']);
  s = battleReducer(s, { type: 'start', mode: 'direct', teamNames: ['أ', 'ب'], settings: { stealHalf: false } });
  s = battleReducer(s, { type: 'wrong' });
  s = battleReducer(s, { type: 'wrong' });
  check('stealHalf=false → السرقة بالقيمة الكاملة 90', s.phase === 'steal' && battleWorth(s) === 90);
  s = createBattleState(null, 'direct', ['أ', 'ب']);
  s = battleReducer(s, { type: 'start', mode: 'direct', teamNames: ['أ', 'ب'] });
  s = battleReducer(s, { type: 'wrong' });
  s = battleReducer(s, { type: 'wrong' });
  check('الافتراضي: السرقة بنصف القيمة 45', s.phase === 'steal' && battleWorth(s) === 45);

  // دروع وغارات البداية من الإعدادات
  s = createBattleState(null, 'direct', ['أ', 'ب']);
  s = battleReducer(s, { type: 'start', mode: 'direct', teamNames: ['أ', 'ب'], settings: { startShields: 2, startRaids: 3 } });
  check('دروع وغارات البداية من الإعدادات', s.teams[0].shields === 2 && s.teams[0].raids === 3);

  // سلسلة الدرع من الإعدادات
  s = createBattleState(null, 'direct', ['أ', 'ب']);
  s = battleReducer(s, { type: 'start', mode: 'direct', teamNames: ['أ', 'ب'], settings: { streakForShield: 2 } });
  s = battleReducer(s, { type: 'correct', team: 0 });
  s = battleReducer(s, { type: 'keep' });
  s = battleReducer(s, { type: 'next' });
  s = battleReducer(s, { type: 'correct', team: 0 });
  check('streakForShield=2 → درع بعد إجابتين', s.teams[0].shields === 2);
}

console.log('\n— معركة الصور: update-settings —');
{
  let s = createBattleState(null, 'direct', ['أ', 'ب']);
  s = battleReducer(s, { type: 'update-settings', settings: { rounds: 3 } });
  check('تعديل الجولات في اللوبي يعيد بناء الرزمة', s.settings.rounds === 3 && s.deck.length === 3);
  s = battleReducer(s, { type: 'start', mode: 'direct', teamNames: ['أ', 'ب'] });
  const before = s;
  s = battleReducer(s, { type: 'update-settings', settings: { roundSeconds: 30 } });
  check('تعديل الإعدادات أثناء اللعب مرفوض', s === before);
  s = battleReducer(s, { type: 'correct', team: 0 });
  s = battleReducer(s, { type: 'keep' });
  s = battleReducer(s, { type: 'update-settings', settings: { rounds: 5, roundSeconds: 30 } });
  check('بين الجولات: الثواني تُطبَّق والجولات تُرفض', s.settings.roundSeconds === 30 && s.settings.rounds === 3);

  const clamped = clampBattleSettings({ rounds: 99, roundSeconds: 5 });
  check('تقييد إعدادات المعركة', clamped.rounds === 20 && clamped.roundSeconds === 10);
}

console.log('\n— معركة الصور: تدفق كامل بإعدادات مخصصة —');
{
  let s = createBattleState(null, 'direct', ['أ', 'ب']);
  s = battleReducer(s, { type: 'start', mode: 'direct', teamNames: ['أ', 'ب'], settings: { rounds: 2 } });
  s = battleReducer(s, { type: 'correct', team: 0 });
  s = battleReducer(s, { type: 'keep' });
  s = battleReducer(s, { type: 'next' });
  check('بعد الجولة 1: النقاط 100-0', s.teams[0].score === 100 && s.teams[1].score === 0 && s.phase === 'play');
  s = battleReducer(s, { type: 'correct', team: 1 });
  s = battleReducer(s, { type: 'keep' });
  s = battleReducer(s, { type: 'next' });
  check('بعد جولتين مخصصتين → finished والفائز تعادل بالنقاط', s.phase === 'finished');
}

/* ================= النتيجة ================= */

console.log(`\nالنتيجة: ${pass} ناجح، ${fail} فاشل`);
if (fail > 0) {
  console.log('الفاشلة:', failures.join(' | '));
  process.exit(1);
}
