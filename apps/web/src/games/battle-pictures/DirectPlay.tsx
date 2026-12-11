/** اللعب المباشر لمعركة الصور — بدون غرفة وبدون خادم.
 *  المنطق كله يعمل محلياً (نفس آلة الحالات المشتركة). */
import { useLocation, useNavigate } from 'react-router-dom';
import BattlePicturesGame from './BattlePicturesGame';
import { useBattleLocal } from './logic';

export default function DirectPlay() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as { teamNames?: [string, string] } | null;
  const teamNames: [string, string] = state?.teamNames ?? [
    'فريق النار',
    'فريق البحر',
  ];
  const controller = useBattleLocal(teamNames);

  return (
    <BattlePicturesGame
      controller={controller}
      onExit={() => navigate('/games/battle-pictures')}
    />
  );
}
