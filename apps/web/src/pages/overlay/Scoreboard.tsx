/** أوفرلاي النقاط — صفحة عرض خفيفة لـ OBS. */
import Scoreboard from '../../components/ui/Scoreboard';

export default function OverlayScoreboard() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-brand-night p-6">
      <h1 className="font-display text-3xl font-black">النقاط</h1>
      <div className="mt-8 w-full max-w-lg">
        <Scoreboard
          scores={[
            { teamId: 'fire', teamName: 'فريق النار', points: 310, eliminations: 9 },
            { teamId: 'sea', teamName: 'فريق البحر', points: 245, eliminations: 6 },
          ]}
        />
      </div>
      <p className="mt-6 text-xs text-muted">أوفرلاي جولة — بيانات تجريبية</p>
    </div>
  );
}
