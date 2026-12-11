/** الترويسة العامة — شعار + تنقل + دخول/لوحة تحكم. */
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import Logo from '../Logo';
import { clearSession, getSession } from '../../store/auth';
import Button from '../ui/Button';

const NAV = [
  { to: '/', label: 'الرئيسية' },
  { to: '/stream-games', label: 'الألعاب' },
  { to: '/tiktok-live-games', label: 'ألعاب تيك توك' },
  { to: '/stream-tools', label: 'أدوات البث' },
  { to: '/pricing', label: 'الأسعار' },
  { to: '/about', label: 'من نحن' },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const session = getSession();
  const navigate = useNavigate();

  const logout = () => {
    clearSession();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-surface bg-brand-night/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" aria-label="جولة — الرئيسية">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="التنقل الرئيسي">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm font-black transition ${
                  isActive ? 'bg-white/10 text-white' : 'text-muted hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {session ? (
            <>
              <Link to="/dashboard">
                <Button variant="outline">لوحة التحكم</Button>
              </Link>
              <Button variant="ghost" onClick={logout}>
                خروج
              </Button>
            </>
          ) : (
            <>
              <Link to="/auth?mode=login">
                <Button variant="ghost">دخول</Button>
              </Link>
              <Link to="/auth?mode=signup">
                <Button>إنشاء حساب</Button>
              </Link>
            </>
          )}
        </div>

        <button
          className="rounded-lg bg-white/10 px-3 py-2 text-lg lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="القائمة"
        >
          ☰
        </button>
      </div>

      {open && (
        <nav className="border-t border-surface px-4 py-3 lg:hidden" aria-label="قائمة الجوال">
          <div className="flex flex-col gap-1">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-black ${
                    isActive ? 'bg-white/10 text-white' : 'text-muted'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="mt-2 flex gap-2">
              {session ? (
                <Link to="/dashboard" onClick={() => setOpen(false)} className="flex-1">
                  <Button className="w-full">لوحة التحكم</Button>
                </Link>
              ) : (
                <>
                  <Link to="/auth?mode=login" onClick={() => setOpen(false)} className="flex-1">
                    <Button variant="outline" className="w-full">دخول</Button>
                  </Link>
                  <Link to="/auth?mode=signup" onClick={() => setOpen(false)} className="flex-1">
                    <Button className="w-full">إنشاء حساب</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
