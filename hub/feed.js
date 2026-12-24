/* Made-up readings, for this demo only: nothing here was measured. The hub itself is the real one and judges them the
   way it judges any other. Every time is counted back from the moment the visitor came. What a feed looks like, and why
   the public copy ships without one: https://github.com/SwagLordPrime/mylife-hub/blob/main/feed.js */
(() => {
  const SECOND = 1000, MINUTE = 60 * SECOND, HOUR = 60 * MINUTE, DAY = 24 * HOUR;
  window.DEMO_FEED = (did) => {
    const ago = (ms) => new Date(did.since - ms).toISOString(), at = (t) => new Date(t).toISOString(), check = 'the demo';
    const channels = {
      '01': { state: 'HEALTHY', check, checked_at: did.gym ? at(did.gym) : ago(DAY - DEMO_FEED.gone) },   // it turns a day old while you look: from then on it no longer counts
      '02': { state: 'STALE', check, checked_at: ago(12 * MINUTE), last_seen: ago(2 * DAY + HOUR) },
      '03': { state: did.jellyfin ? 'HEALTHY' : 'OFFLINE', check, checked_at: did.jellyfin ? at(did.jellyfin) : ago(9 * MINUTE) },
      '04': { state: 'HEALTHY', check, checked_at: ago(26 * MINUTE) },
      '05': { state: 'HEALTHY', check, checked_at: ago(3 * DAY + HOUR) },   // three days old
      '06': { state: 'HEALTHY', check, checked_at: ago(-DAY) }               // broken on purpose: dated tomorrow
      // 07 was never checked
    };
    for (const [n, t] of Object.entries(did.checks || {})) channels[n] = { state: n === '03' && !did.jellyfin ? 'OFFLINE' : 'HEALTHY', check: 'you', checked_at: at(t) };   // the visitor has checked it
    return {
      version: 1, source: 'MADE-UP READINGS', read_at: ago(MINUTE), channels,
      directive: did.alarm ? { label: '02', line1: 'TURN ON', hero: 'JELLYFIN', route: '03', priority: 'A', done: !!did.jellyfin }
        : { label: '01', line1: "LOG TODAY'S", hero: 'WORKOUT', route: '01', priority: 'ROUTINE', done: !!did.gym }
    };
  };
  window.DEMO_FEED.gone = 2.6 * SECOND;
  window.MYLIFE_FEED = window.DEMO_FEED(window.DEMO ? window.DEMO.did : { since: Date.now() });
})();
