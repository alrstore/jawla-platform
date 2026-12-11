/** لوحة نقاط — ترتيب الفرق بالنقاط ثم الإقصاءات. */
import { rankTeams } from '@jawla/shared';
import type { TeamScore } from '@jawla/shared';

export default function Scoreboard({ scores }: { scores: TeamScore[] }) {
  const ranked = rankTeams(scores);
  if (ranked.length === 0) {
    return <p className="text-sm text-muted">لا نقاط بعد — ابدأ الجولة!</p>;
  }
  return (
    <ol className="space-y-2">
      {ranked.map((t, i) => (
        <li
          key={t.teamId}
          className="flex items-center justify-between rounded-xl border border-surface bg-brand-night px-4 py-3"
        >
          <span className="flex items-center gap-3">
            <span className="font-latin text-lg font-black text-brand-blue2" dir="ltr">
              #{i + 1}
            </span>
            <span className="font-display font-black">{t.teamName}</span>
          </span>
          <span className="text-sm text-muted">
            <span className="font-latin font-black text-white" dir="ltr">
              {t.points}
            </span>{' '}
            نقطة ·{' '}
            <span className="font-latin font-black text-white" dir="ltr">
              {t.eliminations}
            </span>{' '}
            إقصاء
          </span>
        </li>
      ))}
    </ol>
  );
}
