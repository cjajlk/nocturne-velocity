(function () {
  const UI_OPTIONS_KEY = "nv_options_ui";

  function safeParse(raw) {
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  let fulfilled = false, requesting = false;

  function fullscreenWanted() {
    const raw = localStorage.getItem(UI_OPTIONS_KEY);
    const parsed = raw ? safeParse(raw) : null;
    return Boolean(parsed && parsed.fullscreen);
  }

  function isFullscreenActive() {
    return Boolean(document.fullscreenElement);
  }

  async function requestFullscreenIfNeeded() {
    if (!fullscreenWanted() || fulfilled || requesting) return;
    if (isFullscreenActive()) {fulfilled = true; return;}
    if (!document.documentElement.requestFullscreen) return;

    try {
      requesting = true;
      await document.documentElement.requestFullscreen();
      fulfilled = true;
    } catch {
      // Some browsers require a gesture for this page.
    } finally { requesting = false; }
  }

  function bindReentryOnUserGesture() {
    const tryReenter = (event) => {
      if(event.target?.closest?.("#ui-fullscreen")) return;
      requestFullscreenIfNeeded();
    };

    document.addEventListener("pointerdown", tryReenter, { passive: true });
    document.addEventListener("touchstart", tryReenter, { passive: true });
    document.addEventListener("keydown", tryReenter);
  }

  document.addEventListener("fullscreenchange",()=>{if(isFullscreenActive()) fulfilled=true;});
  bindReentryOnUserGesture();
})();
