/** قائمة الألعاب الـ 20 — مع فلترة بالحالة والنوع. */
import { useMemo, useState } from 'react';
import { GAMES } from '@jawla/shared';
import GameCard from '../../components/game/GameCard';

type Filter = 'all' | 'ready' | 'soon' | 'broadcast' | 'gathering';

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'كل الألعاب' },
  { id: 'ready', label: 'جاهزة' },
  { id: 'soon', label: 'قريباً' },
  { id: 'broadcast', label: 'ألعاب بث' },
  { id: 'gathering', label: 'ألعاب تجمعات' },
];

export default function GamesList() {
  const [filter, setFilter] = useState<Filter>('all');

  const list = useMemo(() => {
    switch (filter) {
      case 'ready':
        return GAMES.filter((g) => g.status === 'ready');
      case 'soon':
        return GAMES.filter((g) => g.status === 'soon');
      case 'broadcast':
        return GAMES.filter((g) => g.kind !== 'gathering');
      case 'gathering':
        return GAMES.filter((g) => g.kind !== 'broadcast');
      default:
        return GAMES;
    }
  }, [filter]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="font-display text-3xl font-black md:text-4xl">ألعاب البث</h1>
      <p className="mt-3 max-w-2xl leading-8 text-muted">
        20 لعبة بأنماط مختلفة — سباق وحظ وفرق واختباء وأسئلة ومواجهات. 5 جاهزة
        الآن، والباقي يُبنى لعبة ورا لعبة. كل الصور مرسومة بالكود بهوية جولة.
      </p>

      <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="فلترة الألعاب">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`rounded-full px-4 py-2 text-sm font-black transition ${
              filter === f.id
                ? 'bg-brand-gradient text-white'
                : 'bg-white/10 text-muted hover:text-white'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <p className="mt-6 text-sm text-muted">
        معروض: <span className="font-latin font-black text-white" dir="ltr">{list.length}</span> لعبة
      </p>

      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {list.map((g) => (
          <GameCard key={g.slug} game={g} />
        ))}
      </div>
    </div>
  );
}
