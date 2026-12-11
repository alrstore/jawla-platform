/** شاشة الفائز / النتائج — المرحلة 1: شكل فقط ببيانات تجريبية.
 *  النتائج الحقيقية تأتي مع منطق كل لعبة. */
import { Link } from 'react-router-dom';
import Card from '../../components/ui/Card';
import Scoreboard from '../../components/ui/Scoreboard';
import Button from '../../components/ui/Button';

export default function Results() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 text-center">
      <h1 className="font-display text-4xl font-black">الفائز</h1>
      <p className="mt-2 text-muted">شاشة النتائج — مثال للشكل النهائي</p>
      <Card className="mt-8 text-start">
        <Scoreboard
          scores={[
            { teamId: 'fire', teamName: 'فريق النار', points: 310, eliminations: 9 },
            { teamId: 'sea', teamName: 'فريق البحر', points: 245, eliminations: 6 },
          ]}
        />
      </Card>
      <Link to="/stream-games" className="mt-8 inline-block">
        <Button>العب جولة جديدة</Button>
      </Link>
    </div>
  );
}
