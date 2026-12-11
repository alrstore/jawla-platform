/** اللعب المباشر لرقم الحظ — بدون غرفة وبدون خادم.
 *  المنطق كله يعمل محلياً (نفس آلة الحالات المشتركة). */
import { useLocation, useNavigate } from 'react-router-dom';
import { DEFAULT_LUCKY_SETTINGS } from '@jawla/shared';
import LuckyNumberGame from './LuckyNumberGame';
import { useLuckyLocal } from './logic';

export default function LuckyDirectPlay() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as { settings?: typeof DEFAULT_LUCKY_SETTINGS } | null;
  const settings = state?.settings ?? DEFAULT_LUCKY_SETTINGS;
  const controller = useLuckyLocal(settings);

  return (
    <LuckyNumberGame
      controller={controller}
      onExit={() => navigate('/games/lucky-number')}
    />
  );
}
