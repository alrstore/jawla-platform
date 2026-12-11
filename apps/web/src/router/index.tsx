/** كل مسارات المنصة — العامة والمحمية والأوفرلاي. */
import { createBrowserRouter } from 'react-router-dom';
import App from '../App';
import Home from '../pages/public/Home';
import GamesList from '../pages/public/GamesList';
import TikTokGames from '../pages/public/TikTokGames';
import StreamTools from '../pages/public/StreamTools';
import About from '../pages/public/About';
import Pricing from '../pages/public/Pricing';
import Auth from '../pages/public/Auth';
import Privacy from '../pages/public/Privacy';
import Terms from '../pages/public/Terms';
import ContentPolicy from '../pages/public/ContentPolicy';
import Refund from '../pages/public/Refund';
import Faq from '../pages/public/Faq';
import GamePlaceholder from '../pages/public/GamePlaceholder';
import BattlePicturesPage from '../games/battle-pictures/BattlePicturesPage';
import DirectPlay from '../games/battle-pictures/DirectPlay';
import LuckyNumberPage from '../games/lucky-number/LuckyNumberPage';
import LuckyDirectPlay from '../games/lucky-number/DirectPlay';
import Dashboard from '../pages/dashboard/Dashboard';
import Launch from '../pages/game/Launch';
import Room from '../pages/game/Room';
import Results from '../pages/game/Results';
import JoinRoom from '../pages/game/JoinRoom';
import Tournament from '../pages/tournament/Tournament';
import FinalPack from '../pages/tournament/FinalPack';
import Leaderboard from '../pages/tournament/Leaderboard';
import TopTappers from '../pages/overlay/TopTappers';
import OverlayScoreboard from '../pages/overlay/Scoreboard';
import OverlayCountdown from '../pages/overlay/Countdown';
import { RequireAuth } from './guards';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <Home /> },
      { path: 'stream-games', element: <GamesList /> },
      { path: 'tiktok-live-games', element: <TikTokGames /> },
      { path: 'stream-tools', element: <StreamTools /> },
      { path: 'about', element: <About /> },
      { path: 'pricing', element: <Pricing /> },
      { path: 'auth', element: <Auth /> },
      { path: 'privacy', element: <Privacy /> },
      { path: 'terms', element: <Terms /> },
      { path: 'content-policy', element: <ContentPolicy /> },
      { path: 'refund', element: <Refund /> },
      { path: 'faq', element: <Faq /> },
      { path: 'games/battle-pictures', element: <BattlePicturesPage /> },
      { path: 'games/battle-pictures/play', element: <DirectPlay /> },
      { path: 'games/lucky-number', element: <LuckyNumberPage /> },
      { path: 'games/lucky-number/play', element: <LuckyDirectPlay /> },
      { path: 'games/:slug', element: <GamePlaceholder /> },
      { path: 'games/launch', element: <RequireAuth><Launch /></RequireAuth> },
      { path: 'games/:slug/room/:code', element: <Room /> },
      { path: 'games/:slug/results', element: <Results /> },
      { path: 'join', element: <JoinRoom /> },
      { path: 'dashboard', element: <RequireAuth><Dashboard /></RequireAuth> },
      { path: 'tournament', element: <Tournament /> },
      { path: 'tournament/final-pack', element: <FinalPack /> },
      { path: 'leaderboard', element: <Leaderboard /> },
      { path: 'top-tappers-overlay', element: <TopTappers /> },
      { path: 'overlay/scoreboard', element: <OverlayScoreboard /> },
      { path: 'overlay/countdown', element: <OverlayCountdown /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <h1 className="font-display text-4xl font-black">404 — الصفحة غير موجودة</h1>
      <p className="mt-3 text-muted">تأكد من الرابط، أو ارجع للرئيسية.</p>
      <a href="/" className="mt-6 inline-block rounded-xl bg-brand-gradient px-6 py-3 font-display font-black">
        الرئيسية
      </a>
    </div>
  );
}
