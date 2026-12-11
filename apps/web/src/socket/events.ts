/** أسماء أحداث Socket.IO — نفسها بالواجهة والخادم. */
export const SOCKET_EVENTS = {
  join: 'room:join',
  leave: 'room:leave',
  get: 'room:get',
  state: 'room:state',
  error: 'room:error',
  battleStart: 'battle:start',
  battleAction: 'battle:action',
  battleAnswer: 'battle:answer',
  battleGetAnswer: 'battle:get-answer',
  battleState: 'battle:state',
  battleError: 'battle:error',
  battleAnswerResult: 'battle:answer-result',
  luckyStart: 'lucky:start',
  luckyAction: 'lucky:action',
  luckyState: 'lucky:state',
  luckyError: 'lucky:error',
} as const;
