/** حزمة النهائي — المرحلة 6. هيكل فقط في المرحلة 1. */
import Card from '../../components/ui/Card';

export default function FinalPack() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-display text-3xl font-black">حزمة النهائي</h1>
      <p className="mt-3 leading-8 text-muted">
        حزمة فئات مخصصة مشفرة ليوم النهائي: المنظّم يرفعها، وتُفتح بمفتاح، أو
        تُتخطّى ويُ لعب بالفئات العامة.
      </p>
      <Card className="mt-6">
        <h2 className="font-display text-lg font-black">قريباً — المرحلة 6</h2>
        <p className="mt-2 text-sm leading-7 text-muted">
          رفع الحزمة المشفرة وفتحها بالمفتاح وخيار التخطي تُبنى مع محرك
          البطولة.
        </p>
      </Card>
    </div>
  );
}
