/* Made-up readings, for this demo only: nothing here was measured. The hub itself is the real one and judges them the
   way it judges any other. Every time is counted back from the moment the visitor came. What a feed looks like, and why
   the public copy ships without one: https://github.com/SwagLordPrime/wyrd/blob/main/feed.js */
(() => {
  const SECOND = 1000, MINUTE = 60 * SECOND, HOUR = 60 * MINUTE, DAY = 24 * HOUR;
  window.DEMO_FEED = (did) => {
    const ago = (ms) => new Date(did.since - ms).toISOString(), at = (t) => new Date(t).toISOString(), check = 'the demo';
    const channels = {
      '01': { state: 'HEALTHY', check, checked_at: did.gym ? at(did.gym) : ago(DAY - DEMO_FEED.gone) },   // it turns a day old while you look: from then on it no longer counts
      '02': { state: 'STALE', check, checked_at: ago(12 * MINUTE), last_seen: ago(2 * DAY + HOUR) },
      '03': { state: did.server ? 'HEALTHY' : 'OFFLINE', check, checked_at: did.server ? at(did.server) : ago(9 * MINUTE) },   // asleep, until somebody wakes it
      '04': { state: 'HEALTHY', check, checked_at: ago(26 * MINUTE) },
      '05': { state: 'HEALTHY', check, checked_at: ago(3 * DAY + HOUR) },   // three days old
      '06': { state: 'HEALTHY', check, checked_at: ago(-DAY) },              // broken on purpose: dated tomorrow
      '08': { state: 'HEALTHY', check, checked_at: ago(41 * MINUTE) }
      // 07 was never checked
    };
    for (const [n, t] of Object.entries(did.checks || {})) channels[n] = { state: n === '03' && !did.server ? 'OFFLINE' : 'HEALTHY', check: 'you', checked_at: at(t) };   // the visitor has checked it
    return {
      version: 1, source: 'MADE-UP READINGS', read_at: ago(MINUTE), channels,
      directive: did.alarm ? { label: '02', line1: 'WAKE THE MINECRAFT', hero: 'SERVER', route: '03', priority: 'A', done: !!did.server }
        : { label: '01', line1: "LOG TODAY'S", hero: 'WORKOUT', route: '01', priority: 'ROUTINE', done: !!did.gym }
    };
  };
  window.DEMO_FEED.gone = 2.6 * SECOND;
  window.WYRD_FEED = window.DEMO_FEED(window.DEMO ? window.DEMO.did : { since: Date.now() });
})();
