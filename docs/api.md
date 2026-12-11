# توثيق API — خادم جولة (المرحلة 1)

الأساس: `http://localhost:4000`

## الصحة

```
GET /health
→ { success: true, service: "jawla-server", version: "0.1.0", phase: "1-foundation", database: "not-configured", time }
```

## الألعاب

```
GET /api/game/games
→ { success: true, data: GameInfo[] }   # الألعاب الـ 20
```

## الغرف (ذاكرة مؤقتة — بلا قاعدة بيانات بعد)

```
POST /api/game/rooms
Body: { gameSlug, hostId, hostName, settings? }
→ 201 { success: true, data: Room }     # Room.code رمز من 4 أحرف

GET /api/game/rooms/:code
→ { success: true, data: Room }

POST /api/game/rooms/:code/join
Body: { userId, name, team? }
→ { success: true, data: Room }

GET /api/game/rooms
→ { success: true, data: Room[] }       # الغرف النشطة (للمشرفين لاحقاً)
```

## أحداث Socket.IO

| الحدث | الاتجاه | الوصف |
|---|---|---|
| `room:join` `{ code, userId, name }` | عميل ← خادم | الانضمام إلى غرفة |
| `room:leave` `code` | عميل ← خادم | مغادرة الغرفة |
| `room:get` `code` | عميل ← خادم | طلب حالة الغرفة |
| `room:state` `Room` | خادم ← عميل | حالة الغرفة بعد كل تغيير |
| `room:error` `{ message }` | خادم ← عميل | خطأ (غرفة غير موجودة…) |

## لم تُبنَ بعد — ترجع 501

`/api/auth/*` و`/api/user/*` و`/api/team/*` و`/api/tournament/*`
و`/api/overlay/*` و`/api/partner/*` و`/api/coins/*` و`/api/admin/*`
— تأتي في المراحل اللاحقة حسب الدليل الشامل.
