// Twilight. An original, optional 88-second musical phrase, synthesized on the device.
(() => {
  'use strict';
  const control = document.getElementById('sound');
  const Audio = window.AudioContext || window.webkitAudioContext;
  let session = null;

  function label(on) {
    control.setAttribute('aria-pressed', String(on));
    control.title = on ? 'Turn ambient sound off' : 'Turn ambient sound on';
    control.setAttribute('aria-label', control.title);
  }
  label(false);
  if (!Audio) {
    control.hidden = true;
    return;
  }

  // Low notes, sustained upper voices, then the times and pitches of the felt keys.
  const bars = [
    [[38, 54, 57, 64], [[1.2, 69], [4.5, 74], [6.1, 71]]],
    [[43, 50, 59, 66], [[2.8, 66], [8.4, 69]]],
    [[47, 54, 62, 69], [[3.4, 74], [5, 76], [7.8, 69]]],
    [[45, 52, 59, 62], [[4.1, 64]]],
    [[47, 54, 57, 64], [[1.7, 66], [5, 71], [6.8, 69]]],
    [[42, 50, 57, 69], [[3, 62], [8.35, 66]]],
    [[43, 50, 59, 64], [[2.4, 71], [4.1, 69], [7.6, 66]]],
    [[45, 52, 59, 66], [[2.5, 64], [7.2, 57]]]
  ];
  const pitch = midi => 440 * Math.pow(2, (midi - 69) / 12);

  function build(track) {
    const ctx = track.ctx, now = ctx.currentTime;
    function gain(value, target) {
      const node = ctx.createGain();
      node.gain.value = value;
      node.connect(target);
      return node;
    }
    function start(source, time, end) {
      track.sources.add(source);
      source.onended = () => { source.disconnect(); track.sources.delete(source); };
      source.start(time);
      if (end) source.stop(end);
    }

    const master = track.master = gain(0, ctx.destination);
    master.gain.setTargetAtTime(.79, now, .36);
    const room = ctx.createConvolver();
    const bus = gain(.72, master);
    bus.connect(room);
    room.connect(gain(1.15, master));

    // Smooth independent noise channels form the room reflections and mountain air.
    function stereoNoise(seconds, reflections) {
      const rate = ctx.sampleRate;
      const buffer = ctx.createBuffer(2, Math.ceil(rate * seconds), rate);
      for (let side = 0; side < 2; side++) {
        const samples = buffer.getChannelData(side);
        let smooth = 0;
        for (let i = 0; i < samples.length; i++) {
          const t = i / rate;
          smooth += .22 * (2 * Math.random() - 1 - smooth);
          samples[i] = reflections ? smooth * Math.min(1, t * 38) * Math.exp(-1.88 * t) : smooth;
        }
      }
      return buffer;
    }
    room.buffer = stereoNoise(3.8, true);
    const breeze = ctx.createBufferSource(), air = ctx.createBiquadFilter(), swell = ctx.createOscillator();
    breeze.buffer = stereoNoise(6.1, false);
    breeze.loop = true;
    air.type = 'bandpass';
    air.frequency.value = 385;
    air.Q.value = .62;
    swell.frequency.value = .061;
    swell.connect(gain(195, air.frequency));
    breeze.connect(air);
    air.connect(gain(.053, master));
    start(swell, now);
    start(breeze, now);

    // The pair of slightly detuned waves per pitch gives a slow, diffuse stereo motion.
    const wave = ctx.createPeriodicWave(new Float32Array(6), new Float32Array([0, 1, .32, .12, .04, .021]));
    function voice(hz, time, length, attack, level, pan, pad) {
      const osc = ctx.createOscillator();
      const spatial = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain();
      if (spatial.pan) spatial.pan.value = pan;
      spatial.connect(bus);
      const amp = gain(0, spatial), env = amp.gain;
      if (pad) osc.setPeriodicWave(wave);
      osc.frequency.value = hz;
      env.setValueAtTime(0, time);
      env.linearRampToValueAtTime(level, time + attack);
      if (pad) {
        env.linearRampToValueAtTime(level * .84, time + 10);
        env.linearRampToValueAtTime(0, time + length);
      } else {
        env.exponentialRampToValueAtTime(.00001, time + length);
      }
      osc.connect(amp);
      start(osc, time, time + length + .02);
    }

    let index = 0, next = ctx.currentTime + .04;
    function schedule() {
      if (track !== session) return;
      if (next < ctx.currentTime) next = ctx.currentTime + .03;
      if (next > ctx.currentTime + .8) return;
      const [chord, melody] = bars[index++ % bars.length];
      chord.forEach((midi, i) => {
        for (const side of [-1, 1]) {
          const drift = side * (.1 + i * .051);
          voice(pitch(midi) + drift, next + i * .063, 15, index === 1 ? 1.9 : 4,
            [.033,.027,.023,.016][i], side * (.17 + i * .16), true);
        }
      });
      melody.forEach(([delay, midi], n) => {
        const pan = (midi - 66) * .025;
        [1, 2.001, 3.006, 4.017].forEach((ratio, i) => {
          voice(pitch(midi) * ratio, next + delay, [7.4,4.5,2.2,1.45][i], .025,
            [.057,.018,.008,.003][i] * (n === 0 ? 1 : .76), pan, false);
        });
      });
      next += 11;
    }
    schedule();
    track.timer = setInterval(schedule, 450);
  }

  function stop(track = session) {
    if (!track || track !== session) return;
    session = null;
    label(false);
    clearInterval(track.timer);
    const {ctx, master} = track, now = ctx.currentTime;
    if (master) {
      const level = master.gain.value;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(level, now);
      master.gain.linearRampToValueAtTime(0, now + .18);
    }
    for (const node of track.sources) node.stop(now + .2);
    setTimeout(() => {
      if (ctx.state !== 'closed') ctx.close().catch(() => {});
    }, 240);
  }

  control.addEventListener('click', () => {
    if (session) return stop();
    if (document.hidden) return;
    let track;
    try {
      track = session = {ctx: new Audio(), sources: new Set()};
      label(true);
      // Call resume inside the user gesture, including on mobile Safari.
      track.ctx.resume().then(() => {
        if (track === session) build(track);
      }).catch(() => stop(track));
    } catch (_) {
      stop(track);
      label(false);
    }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.addEventListener('pagehide', () => stop());
})();
