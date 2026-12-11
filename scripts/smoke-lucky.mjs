/** اختبار دخان إنتاجي محلي — رقم الحظ + معركة الصور بعد التعديل.
 *  يُشغَّل بـ: node scripts/smoke-lucky.mjs
 *  يشغّل الخادم المبني (dist) على منفذ اختبار، يمرّر التدفق الكامل
 *  عبر REST + Socket.IO، ثم يطفئ الخادم. لا نشر ولا حسابات. */
import { spawn } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { io } from 'socket.io-client';

const PORT = 4123;
const BASE = `http://127.0.0.1:${PORT}`;

let pass = 0;
let fail = 0;
const failures = [];

function check(name, cond, extra = '') {
  if (cond) {
    pass += 1;
    console.log(`  ✓ ${name}`);
  } else {
    fail += 1;
    failures.push(name);
    console.log(`  ✗ ${name}${extra ? ` — ${extra}` : ''}`);
  }
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitFor(fn, timeoutMs, label) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const v = await fn();
    if (v) return v;
    await sleep(100);
  }
  throw new Error(`timeout waiting for ${label}`);
}

async function main() {
  // ---- تشغيل الخادم المبني ----
  const server = spawn('node', ['apps/server/dist/index.js'], {
    cwd: new URL('..', import.meta.url).pathname,
    env: { ...process.env, PORT: String(PORT), HOST: '127.0.0.1', NODE_ENV: 'production', LUCKY_CHAT_SIMULATED: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let serverOut = '';
  server.stdout.on('data', (d) => { serverOut += d; });
  server.stderr.on('data', (d) => { serverOut += d; });

  try {
    await waitFor(async () => {
      try {
        const r = await fetch(`${BASE}/health`);
        return r.ok ? true : null;
      } catch {
        return null;
      }
    }, 15000, 'server /health');
    console.log('\n— الخادم يعمل —');
    const health = await (await fetch(`${BASE}/health`)).json();
    check('health 200 وخدمة jawla-server', health.success === true && health.service === 'jawla-server');

    const games = await (await fetch(`${BASE}/api/game/games`)).json();
    const lucky = games.data.find((g) => g.slug === 'lucky-number');
    check('رقم الحظ جاهزة في /api/game/games', lucky?.status === 'ready');

    // ---- إنشاء غرفة رقم الحظ ----
    console.log('\n— غرفة رقم الحظ —');
    const roomRes = await fetch(`${BASE}/api/game/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameSlug: 'lucky-number', hostId: 'host-1', hostName: 'الهوست' }),
    });
    check('إنشاء الغرفة 201', roomRes.status === 201);
    const room = (await roomRes.json()).data;
    const code = room.code;
    console.log(`  رمز الغرفة: ${code}`);

    const host = io(BASE, { transports: ['websocket'] });
    const player = io(BASE, { transports: ['websocket'] });
    let lastLucky = null;
    let lastRoom = null;
    const errors = [];
    host.on('lucky:state', (s) => { lastLucky = s; });
    host.on('room:state', (r) => { lastRoom = r; });
    host.on('lucky:error', (e) => errors.push(e.message));
    player.on('lucky:state', (s) => { lastLucky = s; });
    player.on('lucky:error', (e) => errors.push(e.message));
    player.on('room:error', (e) => errors.push(e.message));

    host.emit('room:join', { code, userId: 'host-1', name: 'الهوست' });
    player.emit('room:join', { code, userId: 'player-1', name: 'مشاهد' });
    await waitFor(() => (lastRoom?.players?.length === 2 ? lastRoom : null), 5000, 'room with 2 players');
    check('الهوست واللاعب انضما للغرفة', lastRoom.players.length === 2 && lastRoom.hostId === 'host-1');
    check('حالة اللوبي وصلت', lastLucky?.phase === 'lobby');

    // لاعب عادي يحاول يبدأ → مرفوض
    player.emit('lucky:action', { code, action: { type: 'start', mode: 'stream' } });
    await sleep(400);
    check('لاعب عادي لا يبدأ اللعبة', errors.some((m) => m.includes('الهوست')));

    // الهوست يبدأ عبر حدث lucky:start بإعدادات موقّت قصير
    host.emit('lucky:start', { code, mode: 'stream', settings: { pickSeconds: 5 } });
    await waitFor(() => (lastLucky?.phase === 'play' ? lastLucky : null), 5000, 'play phase');
    check('البدء: 4 أساسيين + 2 احتياط لكل فريق', lastLucky.teams[0].players.filter((p) => p.status === 'main').length === 4 && lastLucky.teams[0].players.filter((p) => p.status === 'reserve').length === 2);
    check('موقّت الاختيار من الإعدادات (5)', lastLucky.settings.pickSeconds === 5);

    // 7 واحدة → اختيار 1
    host.emit('lucky:action', { code, action: { type: 'spin', machine: 1, reels: [7, 2, 3] } });
    await waitFor(() => (lastLucky?.phase === 'pick' ? lastLucky : null), 8000, 'pick phase after 7');
    check('7 → مرحلة اختيار بباقٍ 1', lastLucky.pickRemaining === 1 && lastLucky.outcome?.sevens === 1);
    errors.length = 0;
    host.emit('lucky:action', { code, action: { type: 'pick', number: 99 } });
    await sleep(400);
    check('رقم غير موجود يُرفض بخطأ', errors.length > 0);
    host.emit('lucky:action', { code, action: { type: 'pick', number: 5 } });
    await waitFor(() => (lastLucky?.phase === 'reveal' ? lastLucky : null), 5000, 'reveal after pick');
    check('اختيار 5 يُقصي كريم', lastLucky.teams[1].players.find((p) => p.number === 5)?.status === 'out');

    host.emit('lucky:action', { code, action: { type: 'next' } });
    await waitFor(() => (lastLucky?.phase === 'play' && lastLucky?.turnTeam === 1 ? lastLucky : null), 5000, 'sea turn');
    check('الدور انتقل لفريق البحر', lastLucky.turnTeam === 1);

    // زوج 55 → احتياط يدخل
    host.emit('lucky:action', { code, action: { type: 'spin', machine: 2, reels: [5, 5, 2] } });
    await waitFor(() => (lastLucky?.phase === 'reveal' ? lastLucky : null), 8000, 'reveal after pair');
    const sea = lastLucky.teams[1];
    check('الزوج أدخل احتياطياً برقم 9', sea.players.filter((p) => p.status === 'main').length === 4 && sea.players.some((p) => p.number === 9 && p.status === 'main'));
    check('بقي احتياط واحد للبحر', sea.players.filter((p) => p.status === 'reserve').length === 1);

    host.emit('lucky:action', { code, action: { type: 'next' } });
    await waitFor(() => (lastLucky?.phase === 'play' && lastLucky?.turnTeam === 0 ? lastLucky : null), 5000, 'fire turn again');

    // 77 → اختيار 2
    host.emit('lucky:action', { code, action: { type: 'spin', machine: 3, reels: [7, 7, 4] } });
    await waitFor(() => (lastLucky?.phase === 'pick' ? lastLucky : null), 8000, 'pick phase after 77');
    check('77 → باقٍ 2', lastLucky.pickRemaining === 2);
    host.emit('lucky:action', { code, action: { type: 'pick', number: 6 } });
    await waitFor(() => (lastLucky?.pickRemaining === 1 ? lastLucky : null), 5000, 'one pick left');
    host.emit('lucky:action', { code, action: { type: 'pick', number: 7 } });
    await waitFor(() => (lastLucky?.phase === 'reveal' ? lastLucky : null), 5000, 'reveal after 2 picks');
    check('77 أقصت لاعبين (6 و7)', lastLucky.teams[1].players.find((p) => p.number === 6)?.status === 'out' && lastLucky.teams[1].players.find((p) => p.number === 7)?.status === 'out');

    // 777 → انتهاء الموقّت يُقصي المُقصي نفسه
    host.emit('lucky:action', { code, action: { type: 'next' } });
    await waitFor(() => (lastLucky?.phase === 'play' && lastLucky?.turnTeam === 1 ? lastLucky : null), 5000, 'sea turn 2');
    const pickerId = lastLucky.turnPlayerId;
    host.emit('lucky:action', { code, action: { type: 'spin', machine: 1, reels: [7, 7, 7] } });
    await waitFor(() => (lastLucky?.phase === 'pick' ? lastLucky : null), 8000, 'pick phase after 777');
    check('777 → باقٍ 3', lastLucky.pickRemaining === 3);
    await waitFor(() => (lastLucky?.phase === 'reveal' || lastLucky?.phase === 'finished' ? lastLucky : null), 10000, 'timeout reveal');
    const picker = [...lastLucky.teams[0].players, ...lastLucky.teams[1].players].find((p) => p.id === pickerId);
    check('انتهاء الموقّت أقصى المُقصي نفسه', picker?.status === 'out');

    host.disconnect();
    player.disconnect();

    // ---- رقم الحظ: شات TikTok محاكى (عبر /api/game/dev/lucky-chat) ----
    console.log('\n— رقم الحظ: شات TikTok محاكى —');
    async function chat(code, uniqueId, nickname, comment) {
      const r = await fetch(`${BASE}/api/game/dev/lucky-chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, uniqueId, nickname, comment }),
      });
      return { status: r.status, body: await r.json().catch(() => null) };
    }
    const badChat = await chat('ZZZZ', 'u', 'x', 'حظ');
    check('حقن شات لغرفة غير موجودة → 404', badChat.status === 404);

    const room3 = (await (await fetch(`${BASE}/api/game/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameSlug: 'lucky-number', hostId: 'host-4', hostName: 'الهوست' }),
    })).json()).data;
    const host4 = io(BASE, { transports: ['websocket'] });
    let lastLucky3 = null;
    const errors3 = [];
    host4.on('lucky:state', (s) => { lastLucky3 = s; });
    host4.on('lucky:error', (e) => errors3.push(e.message));
    host4.emit('room:join', { code: room3.code, userId: 'host-4', name: 'الهوست' });
    await waitFor(() => (lastLucky3?.phase === 'lobby' ? lastLucky3 : null), 5000, 'room3 lobby');
    // الهوست يربط TikTok من الإعدادات في اللوبي
    host4.emit('lucky:action', { code: room3.code, action: { type: 'update-settings', settings: { tiktokUsername: 'streamer1', joinKeyword: 'حظ', pickSeconds: 5 } } });
    await waitFor(() => (lastLucky3?.chatStatus === 'simulated' ? lastLucky3 : null), 5000, 'chat simulated');
    check('ربط TikTok في اللوبي → chatStatus simulated', lastLucky3.chatEntry === true && lastLucky3.chatUsername === 'streamer1');
    check('التشكيلة فارغة في وضع الشات', lastLucky3.teams[0].players.length === 0 && lastLucky3.teams[1].players.length === 0);

    // الدخول من الشات: 8 لاعبين بكلمة «حظ»
    const chatNames = ['أ', 'ب', 'ج', 'د', 'هـ', 'و', 'ز', 'ح'];
    for (let i = 0; i < 8; i += 1) {
      const r = await chat(room3.code, `user${i}`, chatNames[i], 'حظ');
      if (r.status !== 200) check(`حقن «حظ» من user${i} → 200`, false, `status ${r.status}`);
    }
    await waitFor(() => (lastLucky3?.teams[0].players.filter((p) => p.status === 'main').length === 4 && lastLucky3?.teams[1].players.filter((p) => p.status === 'main').length === 4 ? lastLucky3 : null), 5000, '8 joined');
    check('ترتيب الدخول من الشات: النار 1-4 والبحر 5-8', JSON.stringify(lastLucky3.teams[0].players.filter((p) => p.status === 'main').map((p) => p.number)) === '[1,2,3,4]' && JSON.stringify(lastLucky3.teams[1].players.filter((p) => p.status === 'main').map((p) => p.number)) === '[5,6,7,8]');
    check('أسماء TikTok في التشكيلة', lastLucky3.teams[0].players[0].name === 'أ' && lastLucky3.teams[0].players[0].tiktokId === 'user0');

    // البدء من الشات
    host4.emit('lucky:start', { code: room3.code, mode: 'stream', settings: { tiktokUsername: 'streamer1', joinKeyword: 'حظ', pickSeconds: 5 } });
    await waitFor(() => (lastLucky3?.phase === 'play' ? lastLucky3 : null), 5000, 'room3 play');
    check('البدء من الشات → play وحالة الشات تبقى simulated', lastLucky3.turnPlayerId === 'c0' && lastLucky3.chatStatus === 'simulated');

    // ضغطة هوست أثناء اتصال الشات مرفوضة
    errors3.length = 0;
    host4.emit('lucky:action', { code: room3.code, action: { type: 'spin', machine: 1 } });
    await sleep(400);
    check('ضغطة spin من الهوست مرفوضة والشات متصل', errors3.some((m) => m.includes('تلقائي')));

    // دوران من الشات: صاحب الدور يكتب 1
    let s3 = lastLucky3;
    let turn3 = s3.teams.flatMap((t) => t.players).find((p) => p.id === s3.turnPlayerId);
    const spinRes = await chat(room3.code, turn3.tiktokId, turn3.name, '1');
    check('حقن 1 من صاحب الدور → spin فوراً', spinRes.body?.data?.phase === 'spin');
    await waitFor(() => (lastLucky3?.phase === 'pick' || lastLucky3?.phase === 'reveal' ? lastLucky3 : null), 10000, 'spin resolves');
    check('الدولاب يحسم من الشات', lastLucky3.phase === 'pick' || lastLucky3.phase === 'reveal');
    if (lastLucky3.phase === 'pick') {
      const picker3 = lastLucky3.teams.flatMap((t) => t.players).find((p) => p.id === lastLucky3.pickerId);
      const target3 = lastLucky3.teams[1 - lastLucky3.turnTeam].players.find((p) => p.status === 'main');
      await chat(room3.code, picker3.tiktokId, picker3.name, String(target3.number));
      await waitFor(() => (lastLucky3?.phase === 'reveal' || lastLucky3?.phase === 'finished' ? lastLucky3 : null), 5000, 'reveal after chat pick');
      check('اختيار من الشات يُقصي الهدف', lastLucky3.teams[1 - lastLucky3.turnTeam].players.find((p) => p.number === target3.number)?.status === 'out');
    } else {
      await waitFor(() => (lastLucky3?.phase === 'play' ? lastLucky3 : null), 10000, 'reveal auto-advance');
      check('reveal ينتقل تلقائياً من الشات', lastLucky3.phase === 'play');
    }

    // مهلة الاختيار من الشات: نصل لـ pick ثم لا نختار
    let picked3 = false;
    for (let attempt = 0; attempt < 12 && !picked3; attempt += 1) {
      s3 = lastLucky3;
      if (s3.phase === 'finished') break;
      if (s3.phase === 'reveal') {
        await waitFor(() => (lastLucky3?.phase === 'play' ? lastLucky3 : null), 10000, 'reveal advance');
        continue;
      }
      if (s3.phase === 'pick') { picked3 = true; break; }
      if (s3.phase === 'play') {
        turn3 = s3.teams.flatMap((t) => t.players).find((p) => p.id === s3.turnPlayerId);
        await chat(room3.code, turn3.tiktokId, turn3.name, '2');
        await waitFor(() => (lastLucky3?.phase === 'pick' || lastLucky3?.phase === 'reveal' ? lastLucky3 : null), 10000, 'spin for timeout test');
        if (lastLucky3.phase === 'pick') picked3 = true;
      } else break;
    }
    check('وصلنا لـ pick لاختبار المهلة من الشات', picked3);
    if (picked3) {
      const pickerId3 = lastLucky3.pickerId;
      await waitFor(() => (lastLucky3?.phase === 'reveal' || lastLucky3?.phase === 'finished' ? lastLucky3 : null), 12000, 'pick timeout');
      const picker3 = [...lastLucky3.teams[0].players, ...lastLucky3.teams[1].players].find((p) => p.id === pickerId3);
      check('مهلة 5 ثوانٍ بلا اختيار تُقصي المُقصي', picker3?.status === 'out');
    }

    // إكمال اللعبة حتى الفوز — كل شيء من الشات
    let guard3 = 0;
    while (lastLucky3.phase !== 'finished' && guard3 < 40) {
      guard3 += 1;
      s3 = lastLucky3;
      if (s3.phase === 'play') {
        turn3 = s3.teams.flatMap((t) => t.players).find((p) => p.id === s3.turnPlayerId);
        await chat(room3.code, turn3.tiktokId, turn3.name, '1');
        await waitFor(() => (lastLucky3?.phase === 'pick' || lastLucky3?.phase === 'reveal' || lastLucky3?.phase === 'finished' ? lastLucky3 : null), 10000, 'spin to finish');
      } else if (s3.phase === 'pick') {
        const picker3 = s3.teams.flatMap((t) => t.players).find((p) => p.id === s3.pickerId);
        const opp3 = s3.teams[1 - s3.turnTeam].players.filter((p) => p.status === 'main');
        if (opp3.length === 0) break;
        await chat(room3.code, picker3.tiktokId, picker3.name, String(opp3[0].number));
        await sleep(300);
      } else if (s3.phase === 'reveal') {
        await waitFor(() => (lastLucky3?.phase === 'play' || lastLucky3?.phase === 'finished' ? lastLucky3 : null), 10000, 'reveal to finish');
      } else break;
    }
    check('اللعبة تنتهي بفائز عبر الشات فقط', lastLucky3.phase === 'finished' && lastLucky3.winner !== null);
    host4.disconnect();

    // ---- الفوز في غرفة ثانية (فريقان من 2) ----
    console.log('\n— الفوز —');
    const room2 = (await (await fetch(`${BASE}/api/game/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameSlug: 'lucky-number', hostId: 'host-2', hostName: 'الهوست' }),
    })).json()).data;
    const host2 = io(BASE, { transports: ['websocket'] });
    let lastLucky2 = null;
    host2.on('lucky:state', (s) => { lastLucky2 = s; });
    host2.emit('room:join', { code: room2.code, userId: 'host-2', name: 'الهوست' });
    await waitFor(() => (lastLucky2?.phase === 'lobby' ? lastLucky2 : null), 5000, 'room2 lobby');
    host2.emit('lucky:action', { code: room2.code, action: { type: 'start', mode: 'stream', settings: { mainPerTeam: 2, reservesPerTeam: 0, pickSeconds: 5 } } });
    await waitFor(() => (lastLucky2?.phase === 'play' ? lastLucky2 : null), 5000, 'room2 play');
    check('فريقان من 2 بلا احتياط من الإعدادات', lastLucky2.teams[0].players.length === 2);
    host2.emit('lucky:action', { code: room2.code, action: { type: 'spin', machine: 1, reels: [7, 7, 3] } });
    await waitFor(() => (lastLucky2?.phase === 'finished' ? lastLucky2 : null), 8000, 'room2 finished');
    check('77 أقصت كل الخصم → فوز النار', lastLucky2.winner === 0);
    host2.disconnect();

    // ---- رمز غرفة خاطئ ----
    console.log('\n— رمز خاطئ —');
    const bad = await fetch(`${BASE}/api/game/rooms/ZZZZ`);
    check('REST رمز خاطئ → 404', bad.status === 404);
    const badSock = io(BASE, { transports: ['websocket'] });
    const badErr = await new Promise((resolve) => {
      badSock.on('room:error', (e) => resolve(e.message));
      badSock.emit('room:join', { code: 'ZZZZ', userId: 'x', name: 'x' });
      setTimeout(() => resolve(null), 3000);
    });
    check('Socket رمز خاطئ → room:error', typeof badErr === 'string' && badErr.length > 0);
    badSock.disconnect();

    // ---- معركة الصور بعد التعديل ----
    console.log('\n— معركة الصور (بعد إضافة الإعدادات) —');
    const broom = (await (await fetch(`${BASE}/api/game/rooms`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameSlug: 'battle-pictures', hostId: 'host-3', hostName: 'الهوست' }),
    })).json()).data;
    const bhost = io(BASE, { transports: ['websocket'] });
    const bplayer = io(BASE, { transports: ['websocket'] });
    let lastBattle = null;
    const berrors = [];
    bhost.on('battle:state', (s) => { lastBattle = s; });
    bplayer.on('battle:state', (s) => { lastBattle = s; });
    bhost.on('battle:error', (e) => berrors.push(e.message));
    bplayer.on('battle:error', (e) => berrors.push(e.message));
    bhost.emit('room:join', { code: broom.code, userId: 'host-3', name: 'الهوست' });
    bplayer.emit('room:join', { code: broom.code, userId: 'player-3', name: 'مشاهد' });
    await waitFor(() => (lastBattle?.phase === 'lobby' ? lastBattle : null), 5000, 'battle lobby');
    bplayer.emit('battle:action', { code: broom.code, action: { type: 'reveal' } });
    await sleep(400);
    check('لاعب عادي لا يتحكم بمعركة الصور', berrors.length > 0);
    bhost.emit('battle:action', {
      code: broom.code,
      action: { type: 'start', mode: 'stream', teamNames: ['فريق النار', 'فريق البحر'], settings: { rounds: 2, roundSeconds: 10 } },
    });
    await waitFor(() => (lastBattle?.phase === 'play' ? lastBattle : null), 5000, 'battle play');
    check('الإعدادات المخصصة: رزمة 2 وموقّت 10', lastBattle.deck.length === 2 && lastBattle.timeLeft === 10);
    bhost.emit('battle:action', { code: broom.code, action: { type: 'correct', team: 0 } });
    await waitFor(() => (lastBattle?.phase === 'raid-choice' ? lastBattle : null), 5000, 'raid-choice');
    check('إجابة صحيحة → 100 نقطة', lastBattle.lastPts === 100);
    bhost.emit('battle:action', { code: broom.code, action: { type: 'keep' } });
    await waitFor(() => (lastBattle?.phase === 'reveal' ? lastBattle : null), 5000, 'reveal');
    // تعديل إعدادات بين الجولات
    bhost.emit('battle:action', { code: broom.code, action: { type: 'update-settings', settings: { roundSeconds: 20 } } });
    await sleep(400);
    check('تعديل الإعدادات بين الجولات', lastBattle.settings.roundSeconds === 20);
    bhost.emit('battle:action', { code: broom.code, action: { type: 'next' } });
    await waitFor(() => (lastBattle?.phase === 'play' && lastBattle?.round === 1 ? lastBattle : null), 5000, 'round 2');
    check('الجولة الثانية بموقّت 20', lastBattle.timeLeft === 20);
    bhost.emit('battle:action', { code: broom.code, action: { type: 'correct', team: 1 } });
    await waitFor(() => (lastBattle?.phase === 'raid-choice' ? lastBattle : null), 5000, 'raid-choice 2');
    bhost.emit('battle:action', { code: broom.code, action: { type: 'keep' } });
    await waitFor(() => (lastBattle?.phase === 'reveal' ? lastBattle : null), 5000, 'reveal 2');
    bhost.emit('battle:action', { code: broom.code, action: { type: 'next' } });
    await waitFor(() => (lastBattle?.phase === 'finished' ? lastBattle : null), 5000, 'battle finished');
    check('مباراة من جولتين انتهت', lastBattle.phase === 'finished');
    bhost.disconnect();
    bplayer.disconnect();

    // ---- الصفحات والرزمة ----
    console.log('\n— الصفحات والرزمة —');
    for (const p of ['/games/lucky-number', '/games/lucky-number/play', '/games/battle-pictures']) {
      const r = await fetch(`${BASE}${p}`);
      check(`${p} → 200`, r.status === 200);
    }
    const assets = readdirSync(new URL('../apps/web/dist/assets', import.meta.url).pathname);
    const js = assets.filter((f) => f.endsWith('.js')).map((f) => readFileSync(new URL(`../apps/web/dist/assets/${f}`, import.meta.url).pathname, 'utf8')).join('\n');
    check('الرزمة تحتوي شاشة رقم الحظ', js.includes('دولاب الحظ') && js.includes('lucky:state'));
    check('الرزمة تحتوي لوحة الإعدادات', js.includes('إعدادات الستريمر'));
  } finally {
    server.kill();
  }

  console.log(`\nالنتيجة: ${pass} ناجح، ${fail} فاشل`);
  if (fail > 0) {
    console.log('الفاشلة:', failures.join(' | '));
    process.exit(1);
  }
}

main().catch((e) => {
  console.error('خطأ في اختبار الدخان:', e);
  process.exit(1);
});
