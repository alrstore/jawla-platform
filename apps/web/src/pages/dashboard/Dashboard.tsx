/** لوحة التحكم — هيكل المرحلة 1: كل الأقسام، ومحتوى تجريبي واضح.
 *  البيانات الحقيقية (حساب، فرق، نتائج) تأتي مع المرحلة 2. */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { DASHBOARD_SECTIONS, PLANS, READY_GAMES } from '@jawla/shared';
import type { DashboardSectionId } from '@jawla/shared';
import Sidebar from '../../components/layout/Sidebar';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { useAuth } from '../../hooks/useAuth';

function MockNote() {
  return (
    <p className="mb-4 rounded-xl border border-brand-gold/40 bg-brand-gold/10 px-4 py-2.5 text-sm font-black text-brand-gold">
      بيانات تجريبية للعرض فقط — تُستبدل ببياناتك الحقيقية في المرحلة 2.
    </p>
  );
}

function SectionContent({ id }: { id: DashboardSectionId }) {
  const { session } = useAuth();

  switch (id) {
    case 'overview':
      return (
        <div>
          <MockNote />
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <div className="font-latin text-3xl font-black text-brand-blue2" dir="ltr">0</div>
              <div className="text-sm text-muted">جولات هذا الأسبوع</div>
            </Card>
            <Card>
              <div className="font-latin text-3xl font-black text-brand-mint" dir="ltr">0</div>
              <div className="text-sm text-muted">لاعبون انضموا</div>
            </Card>
            <Card>
              <div className="font-latin text-3xl font-black text-brand-gold" dir="ltr">1</div>
              <div className="text-sm text-muted">المستوى</div>
            </Card>
          </div>
          <Card className="mt-4">
            <h3 className="font-display font-black">ابدأ أول جولة</h3>
            <p className="mt-2 text-sm leading-7 text-muted">
              اختر لعبة جاهزة، افتح غرفة، وشارك الرمز مع جمهورك.
            </p>
            <Link to="/stream-games" className="mt-4 inline-block">
              <Button>اختر لعبة</Button>
            </Link>
          </Card>
        </div>
      );
    case 'profile':
      return (
        <Card>
          <MockNote />
          <h3 className="font-display text-lg font-black">الملف الشخصي</h3>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between border-b border-surface pb-2">
              <dt className="text-muted">الاسم</dt>
              <dd className="font-black">{session?.name ?? '—'}</dd>
            </div>
            <div className="flex justify-between border-b border-surface pb-2">
              <dt className="text-muted">البريد</dt>
              <dd className="font-black" dir="ltr">{session?.email ?? '—'}</dd>
            </div>
            <div className="flex justify-between border-b border-surface pb-2">
              <dt className="text-muted">المعرّف (Q-ID)</dt>
              <dd className="font-latin font-black" dir="ltr">{session?.qId ?? '—'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">المستوى</dt>
              <dd className="font-black">1 — 0 / 1000 XP</dd>
            </div>
          </dl>
          <p className="mt-4 text-sm leading-7 text-muted">
            الصورة الرمزية تُبنى من قطع جاهزة (بدون رفع صور) — تأتي في المرحلة 2.
          </p>
        </Card>
      );
    case 'games':
      return (
        <div>
          <MockNote />
          <div className="grid gap-4 sm:grid-cols-2">
            {READY_GAMES.map((g) => (
              <Card key={g.slug}>
                <h3 className="font-display font-black">{g.name}</h3>
                <p className="mt-1 text-sm text-muted">{g.tagline}</p>
                <Link to={`/games/launch?game=${g.slug}`} className="mt-3 inline-block">
                  <Button>تشغيل</Button>
                </Link>
              </Card>
            ))}
          </div>
        </div>
      );
    case 'wallet':
      return (
        <div>
          <MockNote />
          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <div className="font-latin text-3xl font-black text-brand-gold" dir="ltr">0</div>
              <div className="text-sm text-muted">رصيد العملات</div>
            </Card>
            <Card>
              <h3 className="font-display font-black">الباقة الحالية</h3>
              <p className="mt-2 text-sm text-muted">{PLANS[0].name} — {PLANS[0].priceLabel}</p>
              <Link to="/pricing" className="mt-3 inline-block">
                <Button variant="outline">ترقية الباقة</Button>
              </Link>
            </Card>
          </div>
        </div>
      );
    case 'rewards':
      return (
        <Card>
          <MockNote />
          <h3 className="font-display text-lg font-black">مكافآت الشركاء</h3>
          <p className="mt-2 text-sm leading-7 text-muted">
            أرصدة الشركاء والمطالبة بالمكافآت وتفعيل الشركاء بالمعرّف — تأتي في
            المرحلة 7.
          </p>
        </Card>
      );
    default: {
      const section = DASHBOARD_SECTIONS.find((s) => s.id === id);
      return (
        <Card>
          <h3 className="font-display text-lg font-black">{section?.name ?? 'قسم'}</h3>
          <p className="mt-2 text-sm leading-7 text-muted">
            هذا القسم من هيكل لوحة التحكم — محتواه الكامل يُبنى في المراحل
            اللاحقة (الفرق والمشرفون والأوفرلاي والموسوعة وغيرها).
          </p>
        </Card>
      );
    }
  }
}

export default function Dashboard() {
  const [section, setSection] = useState<DashboardSectionId>('overview');
  const { session } = useAuth();
  const title = DASHBOARD_SECTIONS.find((s) => s.id === section)?.name ?? '';

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5 px-4 py-8 lg:flex-row">
      <Sidebar active={section} onSelect={setSection} />
      <main className="min-w-0 flex-1">
        <h1 className="mb-1 font-display text-2xl font-black md:text-3xl">{title}</h1>
        <p className="mb-5 text-sm text-muted">
          أهلاً {session?.name ?? 'بك'} — هذه لوحة تحكمك.
        </p>
        <SectionContent id={section} />
      </main>
    </div>
  );
}
