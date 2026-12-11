/** الرئيسية — بطل + ألعاب + كيف تلعب + أسعار + أسئلة شائعة. */
import { Link } from 'react-router-dom';
import { COMING_GAMES, GAMES, PLANS, READY_GAMES } from '@jawla/shared';
import GameCard from '../../components/game/GameCard';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { BRAND_TAGLINE } from '../../theme';

const STEPS = [
  {
    n: '1',
    title: 'اختر لعبة',
    text: 'تصفّح الألعاب الـ 20 واختر اللعبة المناسبة لبثّك الليلة.',
  },
  {
    n: '2',
    title: 'افتح غرفة',
    text: 'اضبط المدة والفرق، وخذ رمز غرفة من 4 أحرف وشاركه مع جمهورك.',
  },
  {
    n: '3',
    title: 'العب مع جمهورك',
    text: 'المتابعون ينضمون من هواتفهم، والنقاط تظهر لحظياً على البث.',
  },
];

const FAQ = [
  {
    q: 'هل يحتاج المشاهد حساباً ليلعب؟',
    a: 'لا — المشاهد ينضم برمز الغرفة من هاتفه مباشرة، بدون حساب وبدون تطبيق.',
  },
  {
    q: 'هل الألعاب مربوطة بشات تيك توك تلقائياً؟',
    a: 'لا في البداية — التحكيم يدوي من الهوست، والربط التلقائي مرحلة لاحقة.',
  },
  {
    q: 'كم لعبة جاهزة الآن؟',
    a: '5 ألعاب جاهزة (معركة الصور، رقم الحظ، روليت وإقصاء، المافيا، فئات)، والباقي يُبنى لعبة ورا لعبة.',
  },
];

export default function Home() {
  return (
    <div>
      {/* البطل */}
      <section className="mx-auto max-w-7xl px-4 pb-10 pt-16 text-center md:pt-24">
        <span className="inline-block rounded-full border border-brand-blue/40 bg-brand-blue/10 px-4 py-1.5 text-sm font-black text-brand-blue2">
          منصة ألعاب البث المباشر
        </span>
        <h1 className="mx-auto mt-6 max-w-3xl font-display text-4xl font-black leading-snug md:text-6xl md:leading-snug">
          {BRAND_TAGLINE}
          <span className="mt-2 block bg-brand-gradient bg-clip-text text-transparent">
            20 لعبة… وبثّ واحد يشتعل
          </span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-8 text-muted md:text-lg md:leading-9">
          الهوست يفتح لعبة، والمتابعون يلعبون معه من هواتفهم أثناء البث — فرق
          ونقاط وتصفيات ونهائي، بدون تطبيق وبدون تعقيد.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link to="/stream-games">
            <Button className="px-8 py-4 text-base">ابدأ اللعب</Button>
          </Link>
          <Link to="/tiktok-live-games">
            <Button variant="outline" className="px-8 py-4 text-base">
              ألعاب تيك توك
            </Button>
          </Link>
        </div>
        <div className="mx-auto mt-12 grid max-w-3xl grid-cols-3 gap-3">
          <Card>
            <div className="font-latin text-3xl font-black text-brand-blue2 md:text-4xl" dir="ltr">
              {GAMES.length}
            </div>
            <div className="mt-1 text-sm text-muted">لعبة</div>
          </Card>
          <Card>
            <div className="font-latin text-3xl font-black text-brand-mint md:text-4xl" dir="ltr">
              {READY_GAMES.length}
            </div>
            <div className="mt-1 text-sm text-muted">جاهزة الآن</div>
          </Card>
          <Card>
            <div className="font-latin text-3xl font-black text-brand-gold md:text-4xl" dir="ltr">
              {COMING_GAMES.length}
            </div>
            <div className="mt-1 text-sm text-muted">قريباً</div>
          </Card>
        </div>
      </section>

      {/* ألعاب مختارة */}
      <section className="mx-auto max-w-7xl px-4 py-10">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="font-display text-2xl font-black md:text-3xl">ألعاب جاهزة تلعبها الليلة</h2>
          <Link to="/stream-games" className="text-sm font-black text-brand-blue2 hover:underline">
            كل الألعاب ←
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {READY_GAMES.map((g) => (
            <GameCard key={g.slug} game={g} />
          ))}
          <Link
            to="/stream-games"
            className="flex min-h-64 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-brand-blue/40 p-6 text-center transition hover:border-brand-blue"
          >
            <span className="font-display text-4xl font-black text-brand-blue2">+{COMING_GAMES.length}</span>
            <span className="mt-2 font-display font-black">لعبة قريباً</span>
            <span className="mt-1 text-sm text-muted">شوف القائمة الكاملة</span>
          </Link>
        </div>
      </section>

      {/* كيف تلعب */}
      <section className="mx-auto max-w-7xl px-4 py-10">
        <h2 className="mb-6 text-center font-display text-2xl font-black md:text-3xl">كيف تلعب؟</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {STEPS.map((s) => (
            <Card key={s.n} className="text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gradient font-latin text-2xl font-black">
                {s.n}
              </div>
              <h3 className="mt-4 font-display text-lg font-black">{s.title}</h3>
              <p className="mt-2 text-sm leading-7 text-muted">{s.text}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* الأسعار */}
      <section className="mx-auto max-w-7xl px-4 py-10">
        <h2 className="mb-6 text-center font-display text-2xl font-black md:text-3xl">الباقات</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {PLANS.map((p) => (
            <Card key={p.id} className={p.id === 'full' ? 'border-brand-blue' : ''}>
              <h3 className="font-display text-lg font-black">{p.name}</h3>
              <div className="mt-2 font-latin text-3xl font-black text-brand-blue2" dir="ltr">
                {p.priceLabel}
              </div>
              <ul className="mt-4 space-y-2 text-sm text-muted">
                {p.features.map((f) => (
                  <li key={f}>✓ {f}</li>
                ))}
              </ul>
              <Link to="/pricing" className="mt-5 block">
                <Button variant={p.id === 'full' ? 'primary' : 'outline'} className="w-full">
                  شوف التفاصيل
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      </section>

      {/* أسئلة شائعة */}
      <section className="mx-auto max-w-7xl px-4 py-10">
        <h2 className="mb-6 text-center font-display text-2xl font-black md:text-3xl">أسئلة شائعة</h2>
        <div className="mx-auto max-w-3xl space-y-3">
          {FAQ.map((f) => (
            <Card key={f.q}>
              <h3 className="font-display font-black">{f.q}</h3>
              <p className="mt-2 text-sm leading-7 text-muted">{f.a}</p>
            </Card>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link to="/stream-games">
            <Button className="px-8 py-4 text-base">تصفّح الألعاب الـ 20</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
