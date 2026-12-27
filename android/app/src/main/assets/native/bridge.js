// Runs before the game's own scripts, in the Android app only.
(() => {
  // The game's panels are made for a screen at least this tall. Phones on their side are shorter, so the page is
  // zoomed out to fit: every phone gets the same layout, only wider or narrower.
  const MIN_HEIGHT = 500;
  let fitted = 0;
  const fitPage = () => {
    const meta = document.querySelector('meta[name=viewport]');
    // The keyboard changes the height but never the width, and must not change the zoom.
    if (!meta) return;
    // On some starts the page runs before the WebView has a size, and no resize event follows. Try again until it has one.
    if (!outerWidth) return void setTimeout(fitPage, 16);
    if (outerWidth === fitted) return;
    fitted = outerWidth;
    const zoom = Math.min(1, outerHeight / MIN_HEIGHT);
    meta.content = `width=${Math.round(outerWidth / zoom)},initial-scale=${zoom},minimum-scale=${zoom},maximum-scale=${zoom}`;
  };
  new MutationObserver((_, watcher) => {
    if (!document.querySelector('meta[name=viewport]')) return;
    watcher.disconnect();
    fitPage();
  }).observe(document, { childList: true, subtree: true });
  addEventListener('resize', fitPage);

  // Music would keep playing after leaving the app, so remember every audio context and pause it with the page.
  const contexts = new Set();
  const Base = window.AudioContext;
  window.AudioContext = class extends Base {
    constructor(...args) {
      super(...args);
      contexts.add(this);
    }
  };
  document.addEventListener('visibilitychange', () => {
    for (const ac of contexts) document.hidden ? ac.suspend() : ac.resume();
  });

  document.addEventListener('DOMContentLoaded', () => {
    document.body.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="/native/app.css">');
  });

  // Labels of the buttons that decline or go back.
  const SAFE = /^(Cancel|Keep|Not yet|Leave it|Step back)/;

  const press = key => {
    for (const type of ['keydown', 'keyup']) dispatchEvent(new KeyboardEvent(type, { key }));
  };

  window.NativeApp = {
    // Parts of the screen's width taken by the camera and the round corners, from 0 to 1.
    safeArea(left, right) {
      document.documentElement.style.setProperty('--safe-l', `${left * 100}vw`);
      document.documentElement.style.setProperty('--safe-r', `${right * 100}vw`);
    },

    // The system Back gesture. Returns false when the app itself should close.
    back() {
      const G = window.G;
      if (!G?.scene) return false;
      if (/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) document.activeElement.blur();

      // The box where you talk a price down listens for Escape in its own text field.
      const haggle = document.querySelector('.hagv input');
      if (haggle) {
        haggle.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        return true;
      }

      // A dialog or conversation: press its safe answer. One that needs a real choice stays open.
      const open = [...document.querySelectorAll('.modalwrap, .dlg')].pop();
      if (open) {
        const buttons = [...open.querySelectorAll('[data-i], [data-j]')];
        const safe = buttons.find(b => SAFE.test(b.textContent)) ?? (buttons.length === 1 ? buttons[0] : null);
        if (safe) safe.click();
        else if (!buttons.length) open.click(); // a line of talk: go to the next one
        return true;
      }

      const map = document.querySelector('.wbig [data-back]');
      if (map) {
        map.click();
        return true;
      }

      const { title, starter, world } = G.scenes;
      if ([title, starter, world].includes(G.scene)) return false;
      press('Escape');
      return true;
    },
  };
})();
