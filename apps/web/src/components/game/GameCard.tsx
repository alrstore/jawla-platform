/** بطاقة لعبة واحدة في قائمة الألعاب. */
import { Link } from 'react-router-dom';
import type { GameInfo } from '@jawla/shared';
import GameArt from './GameArt';

export default function GameCard({ game }: { game: GameInfo }) {
  const ready = game.status === 'ready';
  return (
    <article className="group overflow-hidden rounded-2xl border border-surface bg-brand-surface transition hover:-translate-y-1 hover:border-brand-blue">
      <div className="relative aspect-[5/3] overflow-hidden">
        <GameArt game={game} />
        <span
          className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-black ${
            ready ? 'bg-brand-mint text-brand-night' : 'bg-black/60 text-white'
          }`}
        >
          {ready ? 'جاهزة' : 'قريباً'}
        </span>
      </div>
      <div className="p-4">
        <h3 className="font-display text-lg font-black text-white">{game.name}</h3>
        <p className="mt-1 min-h-10 text-sm leading-6 text-muted">{game.tagline}</p>
        <div className="mt-3 flex items-center justify-between text-xs text-muted">
          <span>
            اللاعبون: {game.minPlayers} – {game.maxPlayers}
          </span>
          <span>{game.kind === 'gathering' ? 'تجمعات' : 'بث مباشر'}</span>
        </div>
        <Link
          to={`/games/${game.slug}`}
          className={`mt-4 block rounded-xl py-2.5 text-center font-display text-sm font-black transition ${
            ready
              ? 'bg-brand-gradient text-white hover:opacity-90'
              : 'bg-white/10 text-muted hover:bg-white/15'
          }`}
        >
          {ready ? 'العب الآن' : 'شوف التفاصيل'}
        </Link>
      </div>
    </article>
  );
}
