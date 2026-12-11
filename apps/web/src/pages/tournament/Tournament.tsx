/** إدارة البطولة — المرحلة 6. هيكل فقط في المرحلة 1. */
import Card from '../../components/ui/Card';

export default function Tournament() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-display text-3xl font-black md:text-4xl">بطولة الغزو</h1>
      <p className="mt-3 leading-8 text-muted">
        بطولة فرق من 4 أيام: كل يوم فئات صور ونقاط، والفائزون يتأهلون للنهائي.
        النهائي بحد أقصى 6 فرق، وفائز كل يوم يدخل النهائي بدرع.
      </p>
      <Card className="mt-6">
        <h2 className="font-display text-lg font-black">قريباً — المرحلة 6</h2>
        <p className="mt-2 text-sm leading-7 text-muted">
          إدارة البطولة (إنشاء بطولة من عدة أيام، تأهيل الفرق للنهائي، اعتماد
          المتأهلين، ربط حزمة النهائي) تُبنى بعد اكتمال الألعاب والغرف
          والأوفرلاي.
        </p>
      </Card>
      <div className="mt-6 grid grid-cols-4 gap-3 text-center">
        {[1, 2, 3, 4].map((d) => (
          <Card key={d}>
            <div className="font-latin text-2xl font-black text-brand-blue2" dir="ltr">
              {d}
            </div>
            <div className="text-xs text-muted">اليوم {d}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}
