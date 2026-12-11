window.createHaechiWelcome = function (main) {
  const dialog = document.getElementById("welcome");
  const replay = document.getElementById("welcome-replay");
  if (typeof dialog.showModal !== "function") return () => {};

  const artwork = [
    [dialog.querySelector(".welcome-haechi"), "assets/welcome-haechi.webp"],
    [dialog.querySelector(".welcome-walk-frames"), "assets/welcome-haechi-walk.webp"],
  ];
  const portal = dialog.querySelector(".welcome-portal");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const seenKey = "haechi_welcome_seen";
  let home = false;
  let autoChecked = false;
  let request = 0;
  let fallbackTimer;
  let returnFocus;

  function hasSeenWelcome() {
    try {
      return sessionStorage.getItem(seenKey) === "1";
    } catch {
      return false;
    }
  }

  async function play(focusTarget) {
    if (motion.matches || dialog.open) return;
    const pending = ++request;
    try {
      await Promise.all(artwork.map(([image, path]) => {
        if (!image.getAttribute("src")) image.src = path;
        return image.decode();
      }));
    } catch {
      artwork.forEach(([image]) => image.removeAttribute("src"));
      return;
    }
    if (request !== pending || motion.matches || !home) return;
    returnFocus = focusTarget;
    dialog.showModal();
    fallbackTimer = setTimeout(() => dialog.close(), 4700);
    try {
      sessionStorage.setItem(seenKey, "1");
    } catch {
      // Playback also works when browser storage is unavailable.
    }
  }

  dialog.querySelector(".welcome-skip").addEventListener("click", () => dialog.close());
  portal.addEventListener("animationend", (event) => {
    if (event.target === portal && dialog.open) dialog.close();
  });
  dialog.addEventListener("close", () => {
    clearTimeout(fallbackTimer);
    returnFocus?.focus({ preventScroll: true });
    returnFocus = null;
  });
  replay.addEventListener("click", () => play(replay));
  motion.addEventListener("change", () => {
    replay.hidden = !home || motion.matches;
    if (motion.matches && dialog.open) {
      returnFocus = main;
      dialog.close();
    }
  });

  return function update(isHome, isLanding, force) {
    home = isHome;
    replay.hidden = !home || motion.matches;
    if (!isLanding) {
      request++;
      returnFocus = null;
      if (dialog.open) dialog.close();
      return;
    }
    if (!autoChecked) {
      autoChecked = true;
      if (force || !hasSeenWelcome()) play(main);
    }
  };
};
