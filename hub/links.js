/* Wyrd app and chat addresses.
   Put your own full http:// or https:// address on each channel you want the hub to open. Anything else (null, a
   blank, a typo) is ignored and that channel says NO LINK. These are links only, never probes: they don't change what
   an app reads. This public copy ships every address empty on purpose. */
window.WYRD_LINKS = {
  "01": null,   // Gym app
  "02": null,   // Finance app
  "03": null,   // Minecraft server: you join from the game, so this can stay empty
  "04": null,   // GRIMOIRE
  "05": null,   // Bone Chalice, the D&D map
  "06": null,   // Game Night
  "07": null,   // Meal (inside the gym app)
  "08": null,   // Builds
  "chat": null  // where the agents answer (TELL CLAUDE, and the morning brief)
};

/* On this site the hub runs inside the page index.html, so its own first screen is called something else here. The apps
   themselves are not here: every address opens a page that says what would be there. */
window.WYRD_HOME = 'home.html';
for (const n in window.WYRD_LINKS) window.WYRD_LINKS[n] = new URL('app.html?ch=' + n, location.href.split(/[?#]/)[0]).href;
