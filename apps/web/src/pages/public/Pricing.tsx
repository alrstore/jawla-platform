/** الأسعار — الباقات الثلاث من الحزمة المشتركة. */
import { Link } from 'react-router-dom';
import { PLANS } from '@jawla/shared';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';

export default function Pricing() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-center font-display text-3xl font-black md:text-4xl">الباقات</h1>
      <p className="mx-auto mt-3 max-w-xl text-center leading-8 text-muted">
        ابدأ مجاناً، وارتقِ عندما يكبر بثّك. الأسعار بالدولار، وتُعرض الرسوم
        والضرائب قبل إتمام الدفع.
      </p>
      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {PLANS.map((p) => (
          <Card
            key={p.id}
            className={p.id === 'full' ? 'border-2 border-brand-blue' : ''}
          >
            {p.id === 'full' && (
              <span className="mb-3 inline-block rounded-full bg-brand-gradient px-3 py-1 text-xs font-black">
                الأكثر اختياراً
              </span>
            )}
            <h2 className="font-display text-xl font-black">{p.name}</h2>
            <div className="mt-2 font-latin text-4xl font-black text-brand-blue2" dir="ltr">
              {p.priceLabel}
            </div>
            <ul className="mt-5 space-y-2.5 text-sm leading-6 text-muted">
              {p.features.map((f) => (
                <li key={f}>✓ {f}</li>
              ))}
            </ul>
            <Link to="/auth?mode=signup" className="mt-6 block">
              <Button
                variant={p.id === 'full' ? 'primary' : 'outline'}
                className="w-full"
              >
                {p.id === 'free' ? 'ابدأ مجاناً' : 'اختر هذه الباقة'}
              </Button>
            </Link>
          </Card>
        ))}
      </div>
      <p className="mt-8 text-center text-sm text-muted">
        الدفع: Visa وMastercard وApple Pay وInstaPay وVodafone Cash وBinance Pay.
        الدعم عبر واتساب وتيليجرام.
      </p>
    </div>
  );
}
