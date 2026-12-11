/** ألعاب تيك توك لايف — دليل الربط وخطوات أول جولة. */
import { Link } from 'react-router-dom';
import { GAMES } from '@jawla/shared';
import GameCard from '../../components/game/GameCard';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';

const STEPS = [
  { n: '1', title: 'أنشئ حسابك', text: 'سجّل في جولة وراجع باقتك في صفحة الأسعار.' },
  { n: '2', title: 'اربط قناتك', text: 'اربط حساب تيك توك من لوحة التحكم وتأكد من حالة الاتصال قبل الجولة.' },
  { n: '3', title: 'اختر اللعبة واضبطها', text: 'حدد كلمة الانضمام ووقت الإجابة وعدد المشاركين.' },
  { n: '4', title: 'اعرضها في البث', text: 'افتح شاشة اللعبة في برنامج البث واشرح كلمة الانضمام لجمهورك.' },
  { n: '5', title: 'جرّب قبل الجميع', text: 'اطلب تعليقاً تجريبياً وتأكد من ظهوره باللعبة قبل بدء المنافسة.' },
];

export default function TikTokGames() {
  const broadcast = GAMES.filter((g) => g.kind !== 'gathering');
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="font-display text-3xl font-black md:text-4xl">ألعاب تيك توك لايف</h1>
      <p className="mt-3 max-w-2xl leading-8 text-muted">
        ألعاب البث تعتمد على تفاعل المتابعين في شات تيك توك. المتابع لا يحتاج
        حساب جولة للمشاركة من الشات — يكتب كلمة الانضمام أو الرقم، وتظهر
        مشاركته في اللعبة. جولة منصة مستقلة ولا تعني التبعية لتيك توك.
      </p>

      <h2 className="mb-5 mt-10 font-display text-2xl font-black">خطوات أول جولة</h2>
      <div className="grid gap-4 md:grid-cols-5">
        {STEPS.map((s) => (
          <Card key={s.n}>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-gradient font-latin text-lg font-black">
              {s.n}
            </div>
            <h3 className="mt-3 font-display font-black">{s.title}</h3>
            <p className="mt-1 text-sm leading-6 text-muted">{s.text}</p>
          </Card>
        ))}
      </div>

      <h2 className="mb-5 mt-10 font-display text-2xl font-black">ألعاب البث</h2>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {broadcast.map((g) => (
          <GameCard key={g.slug} game={g} />
        ))}
      </div>

      <div className="mt-10 text-center">
        <Link to="/auth?mode=signup">
          <Button className="px-8 py-4 text-base">أنشئ حسابك وابدأ</Button>
        </Link>
      </div>
    </div>
  );
}
