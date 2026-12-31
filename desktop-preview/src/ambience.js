"use strict";
// Optional, offline chamber ambience. No game-state changes or network services.
function createChamberAmbience(makeMedia) {
  let media = null, active = false;
  return {
    sync(wanted) {
      wanted = !!wanted;
      if (wanted === active) return;
      active = wanted;
      if (!wanted) {
        try { if (media) media.pause(); } catch (_) {}
        return;
      }
      try {
        if (!media) {
          media = makeMedia();
          media.loop = true;
          media.preload = "none";
          media.volume = 0.6;
        }
        // Playback may be denied by the browser until an explicit gesture.
        // Stay silent; a later chamber visit can retry without a render-loop storm.
        const played = media.play();
        if (played && typeof played.then === "function") {
          Promise.resolve(played).then(() => {
            if (!active) { try { media.pause(); } catch (_) {} }
          }).catch(() => {});
        }
      } catch (_) {}
    }
  };
}
// Update in place to retain keyboard focus in Settings.
function toggleAmbience(button) {
  stSet("amb", ST.amb ? 0 : 1, true);
  button.setAttribute("aria-checked", String(!!ST.amb));
  button.classList.toggle("on", !!ST.amb);
  syncChamberAmbience();
}
let chamberAmbience = null;
function syncChamberAmbience() {
  if (typeof Audio !== "function" || typeof document === "undefined") return;
  const wanted = typeof ST !== "undefined" && !ST.streamMute && ST.amb === 1 &&
    typeof G !== "undefined" && !!G && typeof MN !== "undefined" && !MN.on &&
    typeof tab !== "undefined" && tab === "Legislature" && !document.hidden && !document.querySelector?.(".night");
  if (!chamberAmbience && wanted) chamberAmbience = createChamberAmbience(() => new Audio("assets/audio/chamber-ambience.ogg"));
  if (chamberAmbience) chamberAmbience.sync(wanted);
}
if (typeof module !== "undefined" && module.exports) module.exports = { createChamberAmbience };

if (typeof document !== "undefined" && document.addEventListener) {
  document.addEventListener("visibilitychange", syncChamberAmbience);
  window.addEventListener("pagehide", () => chamberAmbience?.sync(false));
  window.addEventListener("pageshow", syncChamberAmbience);
}
