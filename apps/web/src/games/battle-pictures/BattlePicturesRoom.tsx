/** غرفة بث معركة الصور — الهوست واللاعبون ينضمون برمز الغرفة،
 *  والحالة اللحظية تأتي من الخادم عبر Socket.IO. */
import BattlePicturesGame from './BattlePicturesGame';
import { getPlayerId, getPlayerName, useBattleRoom } from './logic';

export default function BattlePicturesRoom({ code }: { code: string }) {
  const userId = getPlayerId();
  const name = getPlayerName();
  const controller = useBattleRoom(code, userId, name);

  return <BattlePicturesGame controller={controller} />;
}
