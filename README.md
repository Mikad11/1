# Vision Social App (Instagram-like) — Web + Mobile + AI

This repository now includes a stronger MVP backend foundation (domain logic + route map + schema enhancements) on top of the original scaffolding.

## What is done now

### 1) UI / design tokens (web)
- Background: `#FFFFFF`
- Primary text: `#262626`
- Secondary text: `#8E8E8E`
- Brand gradient: purple → pink → orange → yellow

File: `apps/web/src/components/theme.ts`

### 2) Core structure (web + mobile)
- Web module map: Feed, Explore, Create, Reels, Messages, Profile, Admin
- Mobile screen map for the same modules

Files:
- `apps/web/src/app/pages.tsx`
- `apps/mobile/src/screens/index.ts`

### 3) Language support + i18n runtime
- Extended locale matrix to 30 locales with direction metadata (RTL/LTR)
- Added web i18n runtime helpers (`translate`, `i18nMeta`) and locale fallback behavior

File: `apps/web/src/config/languages.ts`

### 4) PostgreSQL schema
- Complete social schema for users/follows/posts/reels/stories/comments/reactions/messages/notifications/moderation/privacy/AI jobs/locales
- Added practical indexes for common feed/chat/notification queries

File: `database/schema.sql`

### 5) Backend service logic (MVP+)
`SocialAppService` now supports executable social behavior:
- auth: register/login
- social graph: follow/block
- content: create post/reel/story
- interactions: comment/reaction
- messaging: send message
- discovery: search users/posts/reels/hashtags
- feed: personalized feed by followed users + own content
- media pipeline baseline: upload + enqueue/process jobs + status
- local persistence snapshot (JSON file) to survive restarts

File: `backend/src/services/socialAppService.ts`

### 6) Route surface expanded
`backend/src/api/routes.ts` now maps endpoints for auth, social actions, content creation, interactions,
search/feed, media pipeline, i18n, admin stats, and AI helper endpoints.

Files:
- `backend/src/api/routes.ts`
- `backend/src/ai/assistant.ts`

## شو لسا ناقص (قبل الإنتاج الحقيقي)

1. PostgreSQL persistence production (حالياً تم إضافة persistence محلي JSON فقط).
2. Auth production-grade (JWT refresh, sessions, device control, 2FA optional).
3. Realtime chat/calls (WebSocket + WebRTC signaling).
4. Media pipeline production (object storage + transcoder workers + CDN + retry DLQ).
5. i18n coverage كاملة لكل النصوص business/UI + pluralization/formatting لكل اللغات.
6. Admin UI فعلي للبلاغات والمراجعة واللغات والإحصائيات.
7. اختبارات حقيقية (unit/integration/e2e) + CI/CD + observability.

## اقتراحات تنفيذ سريعة

- **اقتراح 1 (أسبوع 1):** تشغيل API فعلي مع Fastify + 10 endpoints الأساسية + OpenAPI.
- **اقتراح 2 (أسبوع 2):** ربط PostgreSQL + migrations + repositories + seed demo.
- **اقتراح 3 (أسبوع 3):** Web MVP pages (Feed/Create/Explore/Profile + auth).
- **اقتراح 4 (أسبوع 4):** Realtime messages + notifications + moderation dashboard v1.
- **اقتراح 5:** تفعيل AI production calls مع rate limits وaudit logs.

## اقتراحات لتجعل المنتج "فخم" (Premium UX)

### 1) هوية بصرية أرقى بدون إزعاج
- اعتماد gradient brand بشكل محدود للعناصر المهمة فقط (CTA, active tab, story ring).
- إضافة طبقة ظلال خفيفة جدًا + border subtle (`#DBDBDB`) للحفاظ على نظافة الواجهة.
- استخدام نظام مسافات ثابت (4/8/12/16/24) مع زوايا موحّدة (8px و 12px).

### 2) Motion design خفيف وسريع
- micro-interactions قصيرة (120–220ms) لأزرار like/save/follow.
- skeleton loaders متناسقة بدل spinners في feed/reels/profile.
- transitions ذكية بين الصفحات (Shared element transition لصورة البوست).

### 3) تفاصيل تُشعر المستخدم بالجودة
- Typographic scale واضح: H1/H2/body/caption مع line-height مريح.
- حالات فارغة جميلة (empty states) مع رسائل عملية + CTA مباشر.
- نظام badges وverification و"active now" بأسلوب بسيط وغير صاخب.

### 4) Reels وتجربة المحتوى
- بدء الفيديو بصمت مع preview frame ممتاز + tap لإلغاء الكتم.
- شريط تقدم ناعم + haptic feedback على الموبايل عند التفاعل.
- واجهة تعليق سريعة (bottom sheet) بدون إخراج المستخدم من reel.

### 5) تجربة ذكاء اصطناعي راقية
- زر "Improve" للكابشن مع 3 نبرات جاهزة: casual / pro / funny.
- اقتراح هاشتاغات حسب اللغة والسياق مع مؤشر جودة (relevance score).
- ترجمة فورية inline داخل التعليق/الرسالة بدون إعادة تحميل الصفحة.

### 6) لمسة ثقة وخصوصية
- privacy center واضح (block/mute/report) مع شرح بسيط للنتيجة.
- indicators للسلامة (تم فحص المحتوى، تم إخفاء الكلمات المسيئة، إلخ).
- سجل نشاط أمني (آخر تسجيل دخول/الأجهزة) داخل الإعدادات.

### 7) خارطة تنفيذ الفخامة (سريعة)
- **Sprint A:** Design system + motion tokens + polished components.
- **Sprint B:** Feed/Reels polish + loading states + empty states.
- **Sprint C:** AI writing assistant UX + inline translation + safety center.
- **Sprint D:** Performance pass (LCP/CLS), accessibility pass, visual QA على RTL/LTR.

## Arabic status
- ✅ تم توسيع المنطق الأساسي للتطبيق فعليًا.
- ✅ تم توسيع مسارات API لتغطية السيناريوهات الجوهرية.
- ✅ تم تعزيز schema بفهارس مفيدة للاستعلامات الشائعة.
- ⏳ ما زال مطلوب wiring كامل للإنتاج (HTTP + DB + Realtime + UI فعلي).


## New additions in this iteration
- Added in-memory media pipeline flow in backend service: upload, process, status retrieval.
- Added media API endpoints: `/media/upload`, `/media/process`, `/media/status`.
- Added backend i18n runtime helpers with routes: `/i18n/locales`, `/i18n/resolve`.
- Expanded locale list from 25 to 30 locales across web config, backend validation, and DB seed data.


## Local run (backend)
- Run lightweight HTTP server from `backend/src/server/httpServer.ts` by setting `START_SERVER=1`.
- It exposes JSON POST APIs for all routes in `backend/src/api/routes.ts`.
