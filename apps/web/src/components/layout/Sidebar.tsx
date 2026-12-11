/** الشريط الجانبي للوحة التحكم — الأقسام من الحزمة المشتركة. */
import { DASHBOARD_SECTIONS } from '@jawla/shared';
import type { DashboardSectionId } from '@jawla/shared';
import Logo from '../Logo';
import { Link } from 'react-router-dom';

export default function Sidebar({
  active,
  onSelect,
}: {
  active: DashboardSectionId;
  onSelect: (id: DashboardSectionId) => void;
}) {
  return (
    <aside className="w-full shrink-0 lg:w-64">
      <div className="rounded-2xl border border-surface bg-brand-surface p-4">
        <Link to="/">
          <Logo size={36} />
        </Link>
        <nav className="mt-5 flex flex-row flex-wrap gap-1 lg:flex-col" aria-label="أقسام لوحة التحكم">
          {DASHBOARD_SECTIONS.map((s) => (
            <button
              key={s.id}
              onClick={() => onSelect(s.id)}
              className={`rounded-lg px-3 py-2.5 text-start text-sm font-black transition ${
                active === s.id
                  ? 'bg-brand-gradient text-white'
                  : 'text-muted hover:bg-white/5 hover:text-white'
              }`}
            >
              {s.name}
            </button>
          ))}
        </nav>
      </div>
    </aside>
  );
}
