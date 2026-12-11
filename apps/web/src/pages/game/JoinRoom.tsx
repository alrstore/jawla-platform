/** دخول الغرفة بكود — يكتب اللاعب رمزاً من 4 أحرف فينضم. */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getGame } from '@jawla/shared';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { api } from '../../api/client';

export default function JoinRoom() {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = code.trim().toUpperCase();
    if (clean.length !== 4) {
      setError('الرمز 4 أحرف');
      return;
    }
    try {
      const room = await api.getRoom(clean);
      const game = getGame(room.gameSlug);
      navigate(`/games/${game?.slug ?? room.gameSlug}/room/${room.code}`);
    } catch {
      setError('الغرفة غير موجودة — تأكد من الرمز وأن الخادم يعمل');
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <Card className="text-center">
        <h1 className="font-display text-2xl font-black">ادخل غرفة بكود</h1>
        <p className="mt-2 text-sm leading-7 text-muted">
          الهوست يعطيك رمزاً من 4 أحرف — اكتبه هنا وانضم للجولة.
        </p>
        <form onSubmit={submit} className="mt-6">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4))}
            placeholder="ABCD"
            dir="ltr"
            className="w-full rounded-xl border border-surface bg-brand-night px-4 py-4 text-center font-latin text-3xl font-black tracking-[0.4em] text-white placeholder:text-muted focus:border-brand-blue focus:outline-none"
            aria-label="رمز الغرفة"
          />
          {error && (
            <p className="mt-3 rounded-xl bg-brand-red/15 px-4 py-2.5 text-sm font-black text-brand-red">
              {error}
            </p>
          )}
          <Button type="submit" className="mt-5 w-full py-3.5">
            انضم للجولة
          </Button>
        </form>
      </Card>
    </div>
  );
}
