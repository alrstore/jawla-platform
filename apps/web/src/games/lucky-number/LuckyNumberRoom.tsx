/** غرفة بث رقم الحظ — الهوست واللاعبون ينضمون برمز الغرفة،
 *  والحالة اللحظية تأتي من الخادم عبر Socket.IO. */
import LuckyNumberGame from './LuckyNumberGame';
import { getPlayerId, getPlayerName, useLuckyRoom } from './logic';

export default function LuckyNumberRoom({ code }: { code: string }) {
  const userId = getPlayerId();
  const name = getPlayerName();
  const controller = useLuckyRoom(code, userId, name);

  return <LuckyNumberGame controller={controller} />;
}
