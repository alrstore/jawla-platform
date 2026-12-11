/** اختبار تدفق شات TikTok لرقم الحظ — توجيه الرسائل (نقي) + تكامل
 *  المحرك مع شات محاكى (LUCKY_CHAT_SIMULATED=1). لا يمس TikTok
 *  الحقيقي إلا في فحص الاتصال الأخير: حساب وهمي واضح، بمهلة
 *  20 ثانية، ونتيجته «غير متحقق» لا فشل.
 *  تُشغَّل بـ: npx tsx scripts/lucky-chat-test.ts
 *  (لا إطار اختبار في المشروع — عدّاد نجاح/فشل صريح ورمز خروج). */
process.env.LUCKY_CHAT_SIMULATED = '1';

import {
  aliveMains,
  aliveReserves,
  clampLuckySettings,
  createLuckyState,
  findLuckyPlayer,
  luckyReducer,
  luckyWinner,
} from '../packages/shared/src/lucky-number';
import type { LuckyGameState } from '../packages/shared/src/lucky-number';
import { routeLuckyChatMessage } from '../apps/server/src/games/lucky-chat';
import type { TikTokChatMessage } from '../apps/server/src/tiktok/chat-source';
import { SimulatedChatSource } from '../apps/server/src/tiktok/simulated-chat';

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

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

function tickFor(s: LuckyGameState, secs: number): LuckyGameState {
  const steps = Math.round(secs / 0.25);
  for (let i = 0; i < steps; i += 1) {
    s = luckyReducer(s, { type: 'tick', dt: 0.25 });
  }
  return s;
}

function msg(uniqueId: string, nickname: string, comment: string): TikTokChatMessage {
  return { uniqueId, nickname, comment, receivedAt: Date.now() };
}

/** حالة شات في اللوبي مع 8 لاعبين منضمين من الشات. */
function chatLobbyWithPlayers(keyword = 'حظ'): LuckyGameState {
  let s = createLuckyState(
    null,
    'stream',
    clampLuckySettings({ tiktokUsername: 'streamer1', joinKeyword: keyword }),
  );
  const names = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح'];
  for (let i = 0; i < 8; i += 1) {
    s = luckyReducer(s, { type: 'chat-join', tiktokId: `user${i}`, name: names[i] });
  }
  return s;
}

/** حالة لعب: بدأت من اللوبي. */
function chatPlaying(keyword = 'حظ'): LuckyGameState {
  const lobby = chatLobbyWithPlayers(keyword);
  return luckyReducer(lobby, { type: 'start', mode: 'stream', settings: lobby.settings });
}

/** حالة اختيار: دولاب 777 ثم انتظار المُقصي. */
function chatPicking(): LuckyGameState {
  let s = chatPlaying();
  s = luckyReducer(s, { type: 'spin', machine: 1, reels: [7, 7, 7] });
  s = tickFor(s, 2.5);
  return s;
}

/* ================= توجيه رسائل الشات (وحدة) ================= */
console.log('\n— توجيه رسائل شات TikTok (routeLuckyChatMessage) —');
{
  // كلمة الدخول في اللوبي
  let s = chatLobbyWithPlayers();
  const before = s;
  const a = routeLuckyChatMessage(s, msg('user8', 'ط', 'حظ'));
  check('كلمة الدخول في اللوبي → chat-join', a?.type === 'chat-join' && a.tiktokId === 'user8' && a.name === 'ط');
  s = a ? luckyReducer(s, a) : s;
  check('المنضم التاسع يذهب للاحتياط', aliveReserves(s.teams[0]).length === 1);
  check('كلمة دخول أثناء اللعب تُتجاهل', routeLuckyChatMessage(chatPlaying(), msg('user9', 'ي', 'حظ')) === null);
  check('رسالة عادية في اللوبي تُتجاهل', routeLuckyChatMessage(before, msg('user9', 'ي', 'هلا بالجميع')) === null);
  check('رسالة فارغة تُتجاهل', routeLuckyChatMessage(before, msg('user9', 'ي', '   ')) === null);
  check('بلا chatEntry تُتجاهل كل الرسائل', routeLuckyChatMessage(createLuckyState(null, 'direct'), msg('u1', 'مشاهد', 'حظ')) === null);

  // كلمة لاتينية: مطابقة بلا حساسية لحالة الأحرف
  const latin = chatLobbyWithPlayers('Lucky');
  const b = routeLuckyChatMessage(latin, msg('u1', 'Fan', 'lucky'));
  check('كلمة لاتينية صغيرة تطابق الكبيرة', b?.type === 'chat-join');
  const c = routeLuckyChatMessage(latin, msg('u2', 'Fan2', '  LUCKY  '));
  check('مسافات وحالة أحرف حول الكلمة تُقبل', c?.type === 'chat-join');

  // الدوران: صاحب الدور فقط
  s = chatPlaying();
  const turn = findLuckyPlayer(s, s.turnPlayerId);
  check('صاحب الدور يكتب 1 → spin ماكينة 1', (() => {
    const act = routeLuckyChatMessage(s, msg(turn!.tiktokId!, turn!.name, '1'));
    return act?.type === 'spin' && act.machine === 1;
  })());
  check('صاحب الدور يكتب 3 → spin ماكينة 3', (() => {
    const act = routeLuckyChatMessage(s, msg(turn!.tiktokId!, turn!.name, '3'));
    return act?.type === 'spin' && act.machine === 3;
  })());
  check('رقم 4 ليس ماكينة', routeLuckyChatMessage(s, msg(turn!.tiktokId!, turn!.name, '4')) === null);
  check('لاعب آخر يكتب 1 يُتجاهل', routeLuckyChatMessage(s, msg('user4', 'هـ', '1')) === null);
  check('مشاهد غير لاعب يكتب 1 يُتجاهل', routeLuckyChatMessage(s, msg('stranger', 'غريب', '2')) === null);

  // الاختيار: المُقصي فقط، والرقم يُمرَّر للمختزِل للتحقق
  s = chatPicking();
  check('وصلنا مرحلة pick بعد 777', s.phase === 'pick');
  const picker = findLuckyPlayer(s, s.pickerId);
  check('المُقصي يكتب 5 → pick', (() => {
    const act = routeLuckyChatMessage(s, msg(picker!.tiktokId!, picker!.name, '5'));
    return act?.type === 'pick' && act.number === 5;
  })());
  check('لاعب آخر يكتب رقماً يُتجاهل', routeLuckyChatMessage(s, msg('user4', 'هـ', '5')) === null);
  check('المُقصي يكتب نصاً يُتجاهل', routeLuckyChatMessage(s, msg(picker!.tiktokId!, picker!.name, 'خمسة')) === null);
  check('المُقصي يكتب 0 يُتجاهل', routeLuckyChatMessage(s, msg(picker!.tiktokId!, picker!.name, '0')) === null);
  const pick99 = routeLuckyChatMessage(s, msg(picker!.tiktokId!, picker!.name, '99'));
  check('رقم غير موجود يُمرَّر للمختزِل', pick99?.type === 'pick' && pick99.number === 99);
  check('المختزِل يرفض رقماً غير موجود', pick99 ? luckyReducer(s, pick99) === s : false);
  const picked = luckyReducer(s, { type: 'pick', number: 5 });
  check('اختيار 5 يُقصي أول أساسيي البحر', picked.teams[1].players[0].status === 'out' && picked.teams[1].players[0].number === 5);

  // انتهاء مهلة الاختيار تُقصي المُقصي نفسه
  s = chatPicking();
  const pickerId = s.pickerId;
  s = tickFor(s, s.settings.pickSeconds + 0.5);
  check('بعد مهلة الاختيار: المُقصي نفسه مقصى', findLuckyPlayer(s, pickerId)?.status === 'out');
  check('بعد المهلة نخرج من pick', s.phase !== 'pick');
}

/* ================= تكامل المحرك مع شات محاكى ================= */
console.log('\n— تكامل المحرك: شات محاكى من اللوبي حتى الفوز —');
async function integration(): Promise<void> {
  const engine = await import('../apps/server/src/games/lucky-number');
  const rooms = await import('../apps/server/src/socket/rooms');
  const { SimulatedChatSource: SimSource } = await import('../apps/server/src/tiktok/simulated-chat');

  const emitted: LuckyGameState[] = [];
  const errors: string[] = [];
  const io = {
    to: (_code: string) => ({
      emit: (event: string, state: LuckyGameState) => {
        if (event === 'lucky:state') emitted.push(state);
      },
    }),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any;
  const hostSocket = {
    data: { userId: 'host1' },
    emit: (event: string, payload: { message: string }) => {
      if (event === 'lucky:error') errors.push(payload.message);
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any;
  engine.setLuckySocket(io);
  const last = (): LuckyGameState => emitted[emitted.length - 1];
  const push = (source: SimulatedChatSource, uid: string, nick: string, comment: string): void => {
    source.push({ uniqueId: uid, nickname: nick, comment });
  };
  async function waitFor(
    pred: (s: LuckyGameState) => boolean,
    timeoutMs: number,
  ): Promise<LuckyGameState | null> {
    const end = Date.now() + timeoutMs;
    while (Date.now() < end) {
      if (pred(last())) return last();
      await sleep(100);
    }
    return pred(last()) ? last() : null;
  }

  // غرفة ثانية: البدء بلا لاعبين مرفوض
  const emptyRoom = rooms.createRoom({ gameSlug: 'lucky-number', hostId: 'host1', hostName: 'الهوست' });
  engine.ensureLuckyGame(emptyRoom.code);
  engine.handleLuckyAction(io, hostSocket, {
    code: emptyRoom.code,
    action: { type: 'update-settings', settings: { tiktokUsername: 'streamer1', joinKeyword: 'حظ' } },
  });
  engine.handleLuckyStart(io, hostSocket, {
    code: emptyRoom.code,
    mode: 'stream',
    settings: { tiktokUsername: 'streamer1', joinKeyword: 'حظ' },
  });
  check('البدء بلا لاعبين من الشات مرفوض بخطأ', errors.length > 0 && /لاعب أساسي/.test(errors[errors.length - 1]));

  // الغرفة الرئيسية
  const room = rooms.createRoom({ gameSlug: 'lucky-number', hostId: 'host1', hostName: 'الهوست' });
  engine.ensureLuckyGame(room.code);
  engine.handleLuckyAction(io, hostSocket, {
    code: room.code,
    action: {
      type: 'update-settings',
      settings: { tiktokUsername: 'streamer1', joinKeyword: 'حظ', pickSeconds: 6 },
    },
  });
  const source = engine.getLuckyChatSource(room.code);
  check('ربط TikTok في اللوبي ينشئ مصدر شات محاكى', source instanceof SimSource);
  check('حالة الشات simulated بعد الربط', last().chatStatus === 'simulated' && last().chatEntry === true);

  // ضغطة هوست أثناء اتصال الشات مرفوضة
  const errBefore = errors.length;
  engine.handleLuckyAction(io, hostSocket, {
    code: room.code,
    action: { type: 'spin', machine: 1 },
  });
  check('ضغطة spin من الهوست مرفوضة والشات متصل', errors.length === errBefore + 1 && /تلقائي من الشات/.test(errors[errors.length - 1]));

  // الدخول من الشات: 8 لاعبين
  const names = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح'];
  for (let i = 0; i < 8; i += 1) push(source as SimulatedChatSource, `user${i}`, names[i], 'حظ');
  check('8 منضمين من الشات: أساسيو النار 1-4', JSON.stringify(aliveMains(last().teams[0]).map((p) => p.number)) === '[1,2,3,4]');
  check('8 منضمين من الشات: أساسيو البحر 5-8', JSON.stringify(aliveMains(last().teams[1]).map((p) => p.number)) === '[5,6,7,8]');
  check('أسماء TikTok ظاهرة في التشكيلة', last().teams[0].players[0].name === 'أ' && last().teams[0].players[0].tiktokId === 'user0');
  const rosterBefore = last();
  push(source as SimulatedChatSource, 'user0', 'أ', 'حظ');
  check('دخول مكرر من نفس الحساب يُتجاهل', last() === rosterBefore);

  // البدء من الشات
  engine.handleLuckyStart(io, hostSocket, {
    code: room.code,
    mode: 'stream',
    settings: { tiktokUsername: 'streamer1', joinKeyword: 'حظ', pickSeconds: 6 },
  });
  check('البدء بعد انضمام الفريقين → play', last().phase === 'play');
  check('بعد البدء: حالة الشات تبقى simulated (لا ترجع «بيتصل»)', last().chatStatus === 'simulated');
  check('الدور الأول لأول منضم', last().turnPlayerId === 'c0');
  // ضغطة هوست بعد البدء مرفوضة أيضاً — حالة الشات مزامَنة لا قديمة
  const errAfterStart = errors.length;
  engine.handleLuckyAction(io, hostSocket, {
    code: room.code,
    action: { type: 'spin', machine: 1 },
  });
  check('ضغطة spin من الهوست مرفوضة بعد البدء', errors.length === errAfterStart + 1 && /تلقائي من الشات/.test(errors[errors.length - 1]));

  // دوران من الشات: صاحب الدور يكتب 1
  let state = last();
  let turn = findLuckyPlayer(state, state.turnPlayerId)!;
  push(source as SimulatedChatSource, turn.tiktokId!, turn.name, '1');
  check('كتابة 1 من صاحب الدور → spin', last().phase === 'spin');
  const resolved = await waitFor((s) => s.phase === 'pick' || s.phase === 'reveal', 10000);
  check('الدولاب يحسم خلال 10 ثوانٍ', resolved !== null);
  state = last();
  if (state.phase === 'pick') {
    const picker = findLuckyPlayer(state, state.pickerId)!;
    const target = aliveMains(state.teams[(1 - state.turnTeam) as 0 | 1])[0];
    push(source as SimulatedChatSource, picker.tiktokId!, picker.name, String(target.number));
    await sleep(200);
    check('كتابة رقم الهدف من المُقصي تُقصيه', findLuckyPlayer(last(), target.id)?.status === 'out');
  } else {
    const revealed = await waitFor((s) => s.phase === 'play', 10000);
    check('reveal ينتقل تلقائياً للدور التالي خلال 10 ثوانٍ', revealed !== null);
  }

  // مهلة الاختيار: نصل لـ pick ثم لا نختار
  let picked = false;
  let pairSeen = false;
  let reservesBefore = 0;
  for (let attempt = 0; attempt < 12 && !picked; attempt += 1) {
    state = last();
    if (state.phase === 'finished') break;
    if (state.phase === 'reveal') {
      await waitFor((s) => s.phase === 'play', 10000);
      continue;
    }
    if (state.phase === 'play') {
      turn = findLuckyPlayer(state, state.turnPlayerId)!;
      reservesBefore = aliveReserves(state.teams[0]).length + aliveReserves(state.teams[1]).length;
      push(source as SimulatedChatSource, turn.tiktokId!, turn.name, '2');
      const done = await waitFor((s) => s.phase === 'pick' || s.phase === 'reveal', 10000);
      if (!done) break;
      if (done.phase === 'reveal') continue;
      picked = true;
      const nowReserves = aliveReserves(done.teams[0]).length + aliveReserves(done.teams[1]).length;
      if (nowReserves > reservesBefore) pairSeen = true;
    } else if (state.phase === 'pick') {
      picked = true;
    }
  }
  check('وصلنا لمرحلة pick لاختبار المهلة', picked);
  if (picked) {
    state = last();
    const picker = findLuckyPlayer(state, state.pickerId)!;
    const pickerId = picker.id;
    await sleep(7000);
    check('مهلة 6 ثوانٍ بلا اختيار تُقصي المُقصي', findLuckyPlayer(last(), pickerId)?.status === 'out');
    check('بعد المهلة نخرج من pick', last().phase !== 'pick');
  }

  // إكمال اللعبة حتى الفوز — كل شيء من الشات
  let guard = 0;
  while (last().phase !== 'finished' && guard < 40) {
    guard += 1;
    state = last();
    if (state.phase === 'play') {
      turn = findLuckyPlayer(state, state.turnPlayerId)!;
      const r0 = aliveReserves(state.teams[0]).length + aliveReserves(state.teams[1]).length;
      push(source as SimulatedChatSource, turn.tiktokId!, turn.name, '1');
      const done = await waitFor((s) => s.phase === 'pick' || s.phase === 'reveal' || s.phase === 'finished', 10000);
      if (!done) break;
      const r1 = aliveReserves(done.teams[0]).length + aliveReserves(done.teams[1]).length;
      if (r1 > r0) pairSeen = true;
    } else if (state.phase === 'pick') {
      const picker = findLuckyPlayer(state, state.pickerId)!;
      const opp = aliveMains(state.teams[(1 - state.turnTeam) as 0 | 1]);
      if (opp.length === 0) break;
      push(source as SimulatedChatSource, picker.tiktokId!, picker.name, String(opp[0].number));
      await sleep(300);
    } else if (state.phase === 'reveal') {
      await waitFor((s) => s.phase === 'play' || s.phase === 'finished', 10000);
    } else {
      break;
    }
  }
  state = last();
  check('اللعبة تنتهي بفائز عبر الشات فقط', state.phase === 'finished' && luckyWinner(state) !== null);
  console.log(`  (معلومة: ${pairSeen ? 'ظهر زوج أثناء اللعب ودخل احتياط' : 'لم يظهر زوج في هذه الجولة — دخول الاحتياط مغطى باختبارات المختزِل'})`);
}

/* ================= فحص اتصال TikTok الحقيقي (غير متحقق إن فشل) ================= */
async function connectorCheck(): Promise<void> {
  console.log('\n— فحص اتصال TikTok الحقيقي (حساب وهمي — لا فشل هنا) —');
  try {
    const { TikTokLiveConnection } = await import('tiktok-live-connector');
    const conn = new TikTokLiveConnection('definitely-not-a-real-user-xyz123');
    const outcome = await Promise.race([
      conn
        .connect()
        .then(() => 'connected')
        .catch((e: unknown) => `failed:${(e as Error)?.constructor?.name ?? 'Error'}`),
      sleep(20000).then(() => 'timeout-20s'),
    ]);
    console.log(`  اتصال TikTok: ${outcome} — غير متحقق (يحتاج بثاً حياً)`);
    try {
      await conn.disconnect();
    } catch {
      // تجاهل
    }
  } catch (e) {
    console.log(`  اتصال TikTok: خطأ أثناء الفحص (${(e as Error)?.message ?? e}) — غير متحقق`);
  }
}

void (async () => {
  try {
    await integration();
  } catch (e) {
    fail += 1;
    failures.push(`تكامل المحرك: ${(e as Error)?.message ?? e}`);
    console.log(`  ✗ تكامل المحرك — ${(e as Error)?.stack ?? e}`);
  }
  await connectorCheck();
  console.log(`\nالنتيجة: ${pass} ناجح، ${fail} فاشل`);
  if (failures.length > 0) console.log(`الفاشلة: ${failures.join(' | ')}`);
  process.exit(fail === 0 ? 0 : 1);
})();
