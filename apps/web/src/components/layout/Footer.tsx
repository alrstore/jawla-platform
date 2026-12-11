/** تذييل الصفحات العامة. */
import { Link } from 'react-router-dom';
import Logo from '../Logo';

export default function Footer() {
  return (
    <footer className="border-t border-surface bg-brand-night2">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-4 text-sm leading-7 text-muted">
            منصة ألعاب بث مباشر للستريمرز العرب — الهوست يفتح لعبة، والمتابعون
            يلعبون من هواتفهم أثناء البث.
          </p>
        </div>
        <div>
          <h4 className="font-display font-black">الألعاب</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li><Link to="/stream-games" className="hover:text-white">كل الألعاب</Link></li>
            <li><Link to="/tiktok-live-games" className="hover:text-white">ألعاب تيك توك</Link></li>
            <li><Link to="/stream-tools" className="hover:text-white">أدوات البث</Link></li>
            <li><Link to="/join" className="hover:text-white">دخول غرفة بكود</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-display font-black">المنصة</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li><Link to="/about" className="hover:text-white">من نحن</Link></li>
            <li><Link to="/pricing" className="hover:text-white">الأسعار</Link></li>
            <li><Link to="/dashboard" className="hover:text-white">لوحة التحكم</Link></li>
            <li><Link to="/tournament" className="hover:text-white">بطولة الغزو</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-display font-black">قانوني</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li><Link to="/privacy" className="hover:text-white">الخصوصية</Link></li>
            <li><Link to="/terms" className="hover:text-white">الشروط</Link></li>
            <li><Link to="/content-policy" className="hover:text-white">سياسة المحتوى</Link></li>
            <li><Link to="/refund" className="hover:text-white">الاسترداد</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-surface py-4 text-center text-xs text-muted">
        © 2026 جولة — كل المحتوى أصلي من كتابتنا ورسمنا.
      </div>
    </footer>
  );
}
