/** من نحن — فكرة المنصة بجمل أصلية. */
import Card from '../../components/ui/Card';

export default function About() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-display text-3xl font-black md:text-4xl">من نحن</h1>
      <div className="mt-6 space-y-4 leading-8 text-muted">
        <p>
          جولة منصة عربية لألعاب البث التفاعلية. الفكرة بسيطة: صانع المحتوى
          يشغّل لعبة من لوحة تحكمه، والمتابعون يشاركون من هواتفهم — بدل أن
          يشاهدوا جولة وحدهم، يصيرون جزءاً منها: فرق وتحديات ومسابقات ونقاط.
        </p>
        <p>
          نبني المنصة لعبة ورا لعبة، كل واحدة تُختبر وحدها قبل الانتقال للي
          بعدها. كل الصور مرسومة بالكود، وكل الأسئلة والكلمات من تأليفنا —
          لا ننسخ محتوى أي منصة أخرى.
        </p>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Card>
          <div className="font-latin text-3xl font-black text-brand-blue2" dir="ltr">20</div>
          <div className="text-sm text-muted">لعبة بالمكتبة</div>
        </Card>
        <Card>
          <div className="font-latin text-3xl font-black text-brand-mint" dir="ltr">4</div>
          <div className="text-sm text-muted">أيام بطولة الغزو</div>
        </Card>
        <Card>
          <div className="font-latin text-3xl font-black text-brand-gold" dir="ltr">0</div>
          <div className="text-sm text-muted">تطبيق لازم تثبّته</div>
        </Card>
      </div>
    </div>
  );
}
