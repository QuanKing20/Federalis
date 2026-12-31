"use strict";
// Four original scores. Music follows the interface and never touches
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
  // Each line holds one bar: bass, two inner parts, then the melody.
  // Canvass alternates a clipped 3+3+2 pattern and longer replies over a moving bass.
  const canvass = [
    [33,52,60,69,72,76],[36,55,64,79,76,72],[38,57,65,74,69,77],[40,59,68,76,71,68],
    [33,52,60,72,76,81],[31,55,59,79,74,71],[29,53,60,69,72,77],[40,56,59,76,71,68],
    [38,53,57,74,77,81],[35,53,62,77,74,71],[36,55,64,79,76,72],[33,57,64,76,72,69],
    [29,53,60,77,72,69],[38,57,65,69,74,77],[40,56,59,80,76,71],[33,52,60,72,69,64]
  ];
  function playCanvass(bar, beat, shape) {
    const c = canvass[bar % 16], accent = [0,3,6].includes(beat);
    if (accent) {
      voice("bass",c[0] + (beat===3 ? 12 : 0),at,.88,.137*shape,0);
      voice("pluck",c[beat===6 ? 2 : 1],at+.012,.76,.093,-.39);
    }
    const line = bar%2 ? [3,0,0,4,0,5,0,0] : [3,0,4,0,0,0,5,0];
    if (line[beat]) voice("reed",c[line[beat]],at,beat===6 ? .66 : .96,.081*shape,.21);
    if (beat===1 || beat===4 || (beat===7 && bar%4===3))
      voice("pluck",c[2],at+.02,.63,.062,.43);
    if (beat===0 && bar%4>=2) voice("bow",c[1]+12,at,2.8,.033,-.18,-4);
  }

  // A rocking six-eight for the quieter walks between districts.
  const river = [
    [31,50,59,74,71,69],[35,55,62,67,69,71],[36,52,60,76,74,71],[38,54,57,69,66,62],
    [40,55,59,71,74,76],[36,52,60,79,76,72],[33,52,60,69,71,72],[38,54,62,74,69,66],
    [35,54,62,78,74,71],[40,55,59,76,71,67],[33,52,60,72,76,81],[38,54,57,78,74,69],
    [36,55,64,76,72,71],[31,50,59,74,71,67],[38,54,62,69,74,66],[31,55,59,67,71,74]
  ];
  function playRiver(bar,beat,shape) {
    const c=river[bar % 16];
    if (beat===0) {
      voice("bass",c[0],at,2.7,.117,0);
      voice("bow",c[2],at+.04,2.97,.057,.28,3);
      voice("flute",c[3],at,1.6,.104*shape,-.19);
    }
    if (beat===3) voice("flute",c[4],at,.98,.08*shape,-.19);
    if (beat===5 && bar%2===0) voice("flute",c[5],at,.74,.058,-.19);
    const arp = [1,2,1,2,1,2][beat];
    if (beat!==5 || bar%4===3) voice("harp",c[arp]+(beat===2||beat===3 ? 12 : 0),at,1.62,beat%3===0 ? .096 : .056,.32);
  }

  // After Hours: a three-beat nocturne with a widely spaced left hand.
  const hours = [
    [36,55,63,70,74,75],[32,51,60,67,70,72],[41,56,63,72,75,77],[31,53,59,74,71,67],
    [36,55,63,79,75,74],[34,53,62,77,74,70],[32,55,60,72,70,67],[31,53,59,71,74,77],
    [39,58,67,79,82,77],[38,56,65,77,80,75],[36,55,63,75,79,74],[34,53,62,74,77,70],
    [32,55,60,72,75,79],[41,56,63,80,77,72],[31,53,59,74,71,67],[36,55,63,72,67,63]
  ];
  function playHours(bar,beat,shape) {
    const c=hours[bar % 16];
    if (beat===0) {
      voice("felt",c[0],at,3.2,.172,0);
      voice("bow",c[1],at,3.6,.043,-.29,-3);
    }
    if (beat===2 || beat===4) {
      voice("felt",c[1],at,1.9,.063,-.27);
      voice("felt",c[2],at+.028,1.78,.059,-.14);
    }
    const line = bar%2 ? [3,0,4,0,5,0] : [0,3,0,4,0,5];
    if (line[beat] && !(beat===4 && bar%4===3))
      voice("glass",c[line[beat]],at+.042,2.64,.122*shape,.27);
  }
  const pieces = {
    record: {bpm:76, beats:8, play:playRecord},
    canvass: {bpm:102, beats:8, play:playCanvass},
    river: {bpm:82, beats:6, play:playRiver},
    hours: {bpm:64, beats:6, play:playHours}
  };
  const automatic = {
    Menu:"record",Office:"record",Legislature:"record",Laws:"record",
    Elections:"canvass",News:"canvass",Executive:"canvass",Economy:"canvass",
    People:"river",State:"river",Energy:"river",Stories:"river",
    Draft:"hours",History:"hours",Courts:"hours",Justice:"hours"
  };
  // Repeated renders within a piece leave its transport untouched. A change
  // releases the old voices together while the next ensemble fades up.
  let current, bus;
  function arrange() {
    const key = Object.hasOwn(pieces, ST.soundtrack) ? ST.soundtrack : automatic[scene];
    if (current===pieces[key]) return;
    const now=engine.currentTime;
    if (bus) {
      const level=bus.gain.value;
      bus.gain.cancelScheduledValues(now);
      bus.gain.setValueAtTime(level,now);
      bus.gain.linearRampToValueAtTime(0,now+.42);
    }
    bus=engine.createGain();
    bus.gain.setValueAtTime(0,now);
    bus.gain.linearRampToValueAtTime(1,now+.36);
    bus.connect(master);
    bus.connect(room);
    current=pieces[key];
    at=now+.045;
    step=0;
  }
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
      bass: wave([0,1,.38,.08,.025]),
      pluck: wave([0,1,.44,.24,.16,.07,.04,.029]),
      reed: wave([0,1,.04,.32,.018,.082,.008,.021]),
      flute: wave([0,1,.112,.03,.004]),
      harp: wave([0,1,.26,.05,.16,.016,.01]),
      glass: wave([0,1,.094,.045,.21,.006,.014,.021])
    };
  }
  function voice(kind, note, when, seconds, level, pan, detune = 0) {
    const osc = engine.createOscillator(), env = engine.createGain(), stereo = engine.createStereoPanner();
    osc.setPeriodicWave(waves[kind]);
    osc.frequency.value = 440 * 2 ** ((note - 69) / 12);
    osc.detune.value = detune;
    stereo.pan.value = pan;
    const attack = kind === "bow" ? .47 : ["felt","pluck","harp","glass"].includes(kind) ? .009 : .09;
    env.gain.setValueAtTime(0, when);
    env.gain.linearRampToValueAtTime(level, when + attack);
    if (kind === "bow") env.gain.linearRampToValueAtTime(level * .75, when + seconds - 1.1);
    env.gain.exponentialRampToValueAtTime(.0001, when + seconds);
    env.gain.linearRampToValueAtTime(0, when + seconds + .025);
    osc.connect(env).connect(stereo);
    stereo.connect(bus);
    osc.start(when);
    osc.stop(when + seconds + .03);
  }
  function schedule() {
    if (!active) return;
    const now = engine.currentTime;
    if (at < now) at = now + .02; // Do not replay missed beats after a slow render.
    while (at < now + .24) {
      const beat=step%current.beats, bar=Math.floor(step/current.beats);
      current.play(bar,beat,.82+.14*Math.sin(step*Math.PI/(4*current.beats)));
      at += 30/current.bpm;
      step = (step + 1) % (48*current.beats);
    }
  }
  function playRecord(bar,beat,intensity) {
    const chord = harmony[bar % harmony.length];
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
      arrange();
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
