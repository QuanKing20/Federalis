"use strict";
// Optional, offline chamber ambience. No game-state changes or network services.
function createChamberAmbience(makeMedia) {
  let media = null, active = false;
  let frame=0;
  function fade(target) {
    const start=performance.now(), from=media.volume;
    function step(now) {
      const progress=Math.max(0,Math.min(1,(now-start)/220));
      media.volume=from+(target-from)*progress;
      frame=progress<1?requestAnimationFrame(step):0;
      if(!frame && !active)media.pause();
    }
    frame=requestAnimationFrame(step);
  }
  return {
    sync(wanted, smooth=false) {
      wanted = !!wanted;
      if(wanted===active && !(frame && !active && !smooth))return;
      if(frame){cancelAnimationFrame(frame);frame=0;}
      active = wanted;
      if (!wanted) {
        try { if(media){if(smooth)fade(0);else media.pause();} } catch (_) {}
        return;
      }
      try {
        if (!media) {
          media = makeMedia();
          media.loop = true;
          media.preload = "none";
          media.volume = 0;
        }
        // Playback may be denied by the browser until an explicit gesture.
        // Stay silent; a later chamber visit can retry without a render-loop storm.
        if(smooth)fade(.6);else media.volume=.6;
        const played = media.play();
        if (played && typeof played.then === "function") {
          Promise.resolve(played).then(() => {
            if (!active && !frame) { try { media.pause(); } catch (_) {} }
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
  window.syncScore?.();
}
let chamberAmbience = null;
function syncChamberAmbience() {
  if (typeof Audio !== "function" || typeof document === "undefined") return;
  const wanted = typeof ST !== "undefined" && !ST.streamMute && ST.amb === 1 &&
    typeof G !== "undefined" && !!G && typeof MN !== "undefined" && !MN.on &&
    typeof tab !== "undefined" && tab === "Legislature" && !document.hidden && !document.querySelector?.(".night");
  if (!chamberAmbience && wanted) chamberAmbience = createChamberAmbience(() => new Audio("assets/audio/chamber-ambience.ogg"));
  const smooth=typeof requestAnimationFrame==="function" && !document.hidden &&
    typeof ST!=="undefined" && !ST.streamMute && ST.music===1 && ST.musicVolume>0;
  if (chamberAmbience) chamberAmbience.sync(wanted,smooth);
}
if (typeof module !== "undefined" && module.exports) module.exports = { createChamberAmbience };

if (typeof document !== "undefined" && document.addEventListener) {
  document.addEventListener("visibilitychange", syncChamberAmbience);
  window.addEventListener("pagehide", () => chamberAmbience?.sync(false));
  window.addEventListener("pageshow", syncChamberAmbience);
}
