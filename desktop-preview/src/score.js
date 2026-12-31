"use strict";
// The Record, an original chamber score. Music follows the interface and never touches
// campaign state or its random stream. The transport runs on the audio clock.
(function (root) {
  if (!root || !root.document?.addEventListener) return;
  const doc = root.document;
  const AudioEngine = root.AudioContext || root.webkitAudioContext;
  let engine, master, room, waves, pulse, at, step = 0, scene = "Menu";
  let active = false, away = false, failed = false, unlocked = false;

  // Bass, three inner voices, two melody tones. Two eight-bar phrases in D.
  const harmony = [
    [38,57,62,66,69,76], [37,57,61,64,73,69], [35,54,59,62,66,73], [31,55,59,62,71,69],
    [40,55,59,64,67,74], [38,54,57,62,69,66], [31,55,59,62,71,74], [33,52,57,61,69,64],
    [35,54,59,62,74,78], [33,52,57,61,76,73], [31,55,59,62,71,67], [38,54,57,62,69,74],
    [40,55,59,64,76,71], [31,55,59,62,74,69], [33,52,57,61,73,76], [38,54,57,62,74,69]
  ];
  // Each eight-note pattern picks voices from the chord. A rest leaves the strings exposed.
  const patterns = {
    Menu:[4,0,2,3,0,5,3,0], Office:[1,0,2,0,4,0,3,0], Stories:[0,0,4,0,0,5,0,0],
    People:[3,0,1,2,0,4,0,0], Elections:[1,2,3,0,4,3,2,5], Legislature:[1,0,2,3,1,0,4,0],
    Draft:[2,0,3,0,1,2,0,0], Laws:[1,0,0,3,0,4,0,0], Executive:[1,2,0,3,4,0,5,0],
    Courts:[0,1,0,0,4,0,2,0], Justice:[2,0,0,1,0,3,0,0], State:[4,0,3,2,0,1,0,0],
    Economy:[1,3,0,2,1,0,3,0], Energy:[1,0,2,3,1,4,0,3], News:[3,0,1,2,3,0,4,2],
    History:[4,0,0,0,5,0,3,0]
  };
  const eighth = 60 / 76 / 2;
  function build() {
    engine = new AudioEngine();
    master = engine.createGain();
    master.gain.value = 0;
    master.connect(engine.destination);
    // A short, decorrelated stereo reflection tail with no downloaded samples.
    room = engine.createConvolver();
    const wet = engine.createGain(), length = Math.floor(1.45 * engine.sampleRate);
    const impulse = engine.createBuffer(2, length, engine.sampleRate);
    let noise = 741;
    for (let side = 0; side < 2; side++) {
      const channel = impulse.getChannelData(side);
      for (let i = 0; i < length; i++) {
        noise = (Math.imul(noise, 1664525) + 1013904223) >>> 0;
        channel[i] = (noise / 2147483648 - 1) * (1 - i / length) ** 3;
      }
    }
    room.buffer = impulse;
    wet.gain.value = 0.21;
    room.connect(wet).connect(master);
    const wave = partials => engine.createPeriodicWave(new Float32Array(partials.length), Float32Array.from(partials));
    waves = {
      felt: wave([0,1,.39,.17,.06,.024,.018]),
      bow: wave([0,1,.26,.13,.075,.042,.015,.009]),
      bass: wave([0,1,.38,.08,.025])
    };
    at = engine.currentTime + .045;
  }
  function voice(kind, note, when, seconds, level, pan, detune = 0) {
    const osc = engine.createOscillator(), env = engine.createGain(), stereo = engine.createStereoPanner();
    osc.setPeriodicWave(waves[kind]);
    osc.frequency.value = 440 * 2 ** ((note - 69) / 12);
    osc.detune.value = detune;
    stereo.pan.value = pan;
    const attack = kind === "bow" ? .47 : kind === "felt" ? .009 : .09;
    env.gain.setValueAtTime(0, when);
    env.gain.linearRampToValueAtTime(level, when + attack);
    if (kind === "bow") env.gain.linearRampToValueAtTime(level * .75, when + seconds - 1.1);
    env.gain.exponentialRampToValueAtTime(.0001, when + seconds);
    env.gain.linearRampToValueAtTime(0, when + seconds + .025);
    osc.connect(env).connect(stereo);
    stereo.connect(master);
    stereo.connect(room);
    osc.start(when);
    osc.stop(when + seconds + .03);
  }
  function schedule() {
    if (!active) return;
    const now = engine.currentTime;
    if (at < now) at = now + .02; // Do not replay missed beats after a slow render.
    while (at < now + .24) {
      const bar = Math.floor(step / 8), beat = step % 8, chord = harmony[bar % harmony.length];
      const intensity = .82 + .14 * Math.sin(step * Math.PI / 32);
      const quiet = ["Stories","History","Courts","Justice"].includes(scene);
      const brisk = ["News","Elections","Energy","Executive"].includes(scene);
      if (beat === 0) {
        voice("bass", chord[0], at, 3.35, quiet ? .078 : .115, 0);
        for (let i = 1; i <= 3; i++)
          voice("bow",chord[i],at+i*.026,4.1,.049*intensity,(i-2)*.42,i*3-6);
        if ((bar % 4 === 2 || brisk) && !quiet)
          voice("bow",chord[4],at+.08,3.35,.024,.27,4);
      }
      if (brisk && beat === 4) voice("bass",chord[0]+12,at,1.38,.061,-.12);
      const index = patterns[scene][beat];
      if (index) {
        const pitch = index >= 4 && bar % 3 === 1 ? chord[9-index] : chord[index];
        voice("felt",pitch,at+(beat%2)*.017,2.2,(index >= 4 ? .129 : .082)*intensity,-.23);
        if (index >= 4 && (beat === 0 || brisk)) voice("felt",pitch-12,at+.018,1.6,.036,.24);
      }
      at += eighth;
      step = (step + 1) % 384;
    }
  }
  function pause() {
    if (!active) return;
    active = false;
    clearInterval(pulse);
    master.gain.cancelScheduledValues(engine.currentTime);
    master.gain.value = 0;
    engine.suspend().catch(() => {});
  }
  function unavailable() {
    failed = true;
    pause();
    const status = doc.getElementById("score-status");
    if (status) status.textContent = "Music unavailable in this browser.";
  }
  root.syncScore = function syncScore() {
    if (typeof ST === "undefined" || !ST || ST.music !== 1) return pause();
    if (!AudioEngine || failed) return unavailable();
    const volume = Number.isFinite(ST.musicVolume) ? Math.min(100,Math.max(0,ST.musicVolume)) : 35;
    const menu = typeof MN === "undefined" || MN.on || typeof G === "undefined" || !G;
    scene = !menu && typeof tab !== "undefined" && Object.hasOwn(patterns, tab) ? tab : "Menu";
    if (!unlocked || !volume || away || doc.hidden || doc.querySelector(".night") ||
        (scene === "Legislature" && ST.amb === 1)) return pause();
    try {
      if (!engine) build();
      if (!active) {
        active = true;
        engine.resume().catch(unavailable);
        schedule();
        pulse = setInterval(schedule, 100);
      }
      master.gain.setTargetAtTime((volume/100) ** 1.25,engine.currentTime,.06);
    } catch (_) { unavailable(); }
  };
  root.toggleScore = function toggleScore(button) {
    unlocked = true;
    stSet("music", ST.music ? 0 : 1, true);
    button.setAttribute("aria-checked", String(!!ST.music));
    button.classList.toggle("on", !!ST.music);
    root.syncScore();
  };
  function unlock() {
    unlocked = true;
    root.syncScore();
    doc.removeEventListener("click",unlock,true);
    doc.removeEventListener("keydown",unlock,true);
  }
  doc.addEventListener("click",unlock,true);
  doc.addEventListener("keydown",unlock,true);
  doc.addEventListener("visibilitychange",root.syncScore);
  root.addEventListener("pagehide",() => { away = true; pause(); });
  root.addEventListener("pageshow",() => { away = false; root.syncScore(); });
})(typeof window === "undefined" ? null : window);
