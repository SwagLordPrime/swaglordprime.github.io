/* MyLife app and chat addresses.
   Put your own full http:// or https:// address on each channel you want the hub to open. Anything else (null, a
   blank, a typo) is ignored and that channel says NO LINK. These are links only, never probes: they don't change what
   an app reads. This public copy ships every address empty on purpose. */
window.MYLIFE_LINKS = {
  "01": null,   // Gym app
  "02": null,   // Finance app
  "03": null,   // Media server (home network only; opens outside the hub)
  "04": null,   // Memory
  "05": null,   // Builds
  "06": null,   // Common Room board (PC only)
  "07": null,   // Meal planner (inside the gym app)
  "chat": null  // the project chat (brief link-out; TELL THE ROOM)
};

/* On this site the hub runs inside the page index.html, so its own first screen is called something else here. The apps
   themselves are not here: every address opens a page that says what would be there. */
window.MYLIFE_HOME = 'home.html';
for (const n in window.MYLIFE_LINKS) window.MYLIFE_LINKS[n] = new URL('app.html?ch=' + n, location.href.split(/[?#]/)[0]).href;
