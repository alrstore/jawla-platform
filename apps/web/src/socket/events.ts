/** أسماء أحداث Socket.IO — نفسها بالواجهة والخادم. */
export const SOCKET_EVENTS = {
  join: 'room:join',
  leave: 'room:leave',
  get: 'room:get',
  state: 'room:state',
  error: 'room:error',
} as const;
