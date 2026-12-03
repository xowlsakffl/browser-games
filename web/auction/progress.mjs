const key = 'howmuch.round-milestones.v1';

// Only the first ten distinct completions are needed. Round keys stay on the device.
export function progressTracker({storage, locked, newId, send}) {
  let sending = false;
  const read = () => JSON.parse(storage.getItem(key) || 'null');
  const write = state => storage.setItem(key, JSON.stringify(state));
  const milestone = n => n >= 10 ? 10 : n >= 5 ? 5 : n >= 1 ? 1 : 0;

  async function sync() {
    if (sending) return;
    sending = true;
    try {
      for (;;) {
        const state = read();
        if (!state || state.sent === 10) break;
        const reached = milestone(state.rounds.length);
        if (reached <= state.sent || !await send(state.id, reached)) break;
        await locked(() => {
          const current = read();
          if (!current || current.id !== state.id) return;
          current.sent = Math.max(current.sent, reached);
          if (current.sent === 10) current.rounds = [];
          write(current);
        });
      }
    } catch { /* An unavailable store or network must not interrupt a round. */ }
    finally { sending = false; }
  }

  async function answer(roundKey) {
    try {
      await locked(() => {
        const state = read() || {id:newId(), rounds:[], sent:0};
        if (state.sent === 10 || state.rounds.length >= 10 || state.rounds.includes(roundKey)) return;
        state.rounds.push(roundKey);
        write(state);
      });
      await sync();
    } catch { /* Site storage can be disabled in the browser. */ }
  }
  return {answer, sync};
}

export function browserProgress() {
  if (location.hostname !== 'howmuch.win' || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return null;
  try {
    const tracker = progressTracker({
      storage:window.localStorage,
      locked:fn => navigator.locks ? navigator.locks.request(key, fn) : fn(),
      newId:() => crypto.randomUUID(),
      send:async (id, milestone) => {
        const response = await fetch('/api/auction/progress', {
          method:'POST', credentials:'omit', keepalive:true, signal:AbortSignal.timeout(7000),
          headers:{'Content-Type':'application/json'}, body:JSON.stringify({id, milestone})
        });
        return response.status === 204;
      }
    });
    window.addEventListener('online', tracker.sync);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) void tracker.sync(); });
    void tracker.sync();
    return tracker;
  } catch { return null; }
}
