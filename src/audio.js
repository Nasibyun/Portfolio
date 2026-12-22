const rate = 32000;

const seconds = {
  tap: .08,
  slide: .16,
  flip: .34,
  back: .31,
  burst: .29,
  intro: .68
};

const cache = new Map();

let context, output, active, pending = 0;

export function soundPreference() {
  try {
    return localStorage.getItem('nasib-audio') !== 'off';
  } catch {
    return true;
  }
}

let enabled = soundPreference();

function render(kind) {
  const length = Math.ceil(seconds[kind] * rate);
  const buffer = context.createBuffer(2, length, rate);

  const left = buffer.getChannelData(0);
  const right = buffer.getChannelData(1);

  let seed = 59701;

  function noise() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2147483648 - 1;
  }

  function contact(at, level, pitch, pan = 0) {
    const start = Math.round(at * rate);
    const end = Math.min(length, start + Math.round(.052 * rate));

    const modes = [
      [458, .006, .54],
      [837, .004, .39],
      [1574, .003, .28],
      [2649, .002, .20],
      [4230, .0017, .12]
    ];

    for (const [hz, decay, weight] of modes) {
      const radius = Math.exp(-1 / (rate * decay));
      const phase = 2 * Math.PI * hz * pitch / rate;
      const feedback = 2 * radius * Math.cos(phase);

      let y = 0;
      let previous = 0;

      for (let i = start; i < end; i++) {
        const strike = i - start < 18 ? noise() * .55 : 0;

        const sample =
          strike * Math.sin(phase) +
          feedback * y -
          radius * radius * previous;

        previous = y;
        y = sample;

        const v = sample * weight * level;

        left[i] += v * (1 - pan);
        right[i] += v * (1 + pan);
      }
    }
  }

  function rustle(at, duration, intensity, direction, speed) {
    const start = Math.round(at * rate);
    const n = Math.round(duration * rate);

    let broad = 0;
    let dark = 0;
    let grain = 0;
    let target = 0;

    for (let j = 0; j < n && j + start < length; j++) {
      const u = j / n;
      const env = Math.sin(Math.PI * u);

      if (j % 104 === 0) target = noise();

      grain += .035 * (target - grain);

      const cutoff = speed * (.15 + .39 * u + .075 * grain);

      broad += cutoff * (noise() - broad);
      dark += (.045 + .09 * u) * (broad - dark);

      const v =
        (broad - dark) *
        intensity *
        env *
        env *
        (1 + .65 * grain);

      const pan = direction * (u - .5);

      left[start + j] += v * (1 - pan);
      right[start + j] += v * (1 + pan);
    }
  }

  if (kind === 'burst') {
    contact(.001, .36, 1.45, -.18);
    contact(.009, .68, .84, -.1);

    rustle(.003, .061, .32, .5, 1.5);

    contact(.026, .31, 1.73, .09);

    rustle(.053, .088, .16, -.5, .84);

    contact(.108, .62, .72, .14);
    contact(.114, .38, 1.21, .12);
    contact(.127, .2, 1.65);
    contact(.152, .065, .84);
  }

  else if (kind === 'tap') {
    contact(0, .55, .76);
    contact(.006, .26, 1.16);

    rustle(0, .016, .12, 0, 1.15);
  }

  else {
    const intro = kind === 'intro';
    const slide = kind === 'slide';

    const direction = kind === 'back' ? -1 : 1;

    const land = intro
      ? .49
      : slide
        ? .087
        : direction > 0
          ? .224
          : .183;

    const strength = slide ? .42 : 1;
    const start = intro ? .17 : 0;
    const travel = land - start;

    if (intro) {
      rustle(.035, .2, .12, -.65, .68);
      rustle(.122, .19, .13, .6, .82);
    }

    contact(
      start,
      .12 * strength,
      1.18,
      -.16 * direction
    );

    rustle(
      start,
      travel,
      .23 * strength,
      direction,
      .74
    );

    rustle(
      start + travel * .28,
      travel * .45,
      .17 * strength,
      direction,
      1.32
    );

    rustle(
      land - .032,
      .065,
      .19 * strength,
      -.3 * direction,
      1.05
    );

    contact(
      land,
      (intro ? .14 : direction > 0 && !slide ? .225 : .34)
        * strength,
      .64,
      .15 * direction
    );

    contact(
      land + .008,
      .12 * strength,
      1.05
    );
  }

  let peak = 0;

  for (let i = 0; i < length; i++) {
    if (i > 217) left[i] += .105 * right[i - 217];
    if (i > 321) right[i] += .09 * left[i - 321];
    if (i > 593) left[i] -= .054 * right[i - 593];
    if (i > 811) right[i] += .044 * left[i - 811];

    const edge = Math.min(
      1,
      i / 8,
      (length - 1 - i) / 320
    );

    left[i] *= edge;
    right[i] *= edge;

    peak = Math.max(
      peak,
      Math.abs(left[i]),
      Math.abs(right[i])
    );
  }

  const levels = {
    tap: .14,
    slide: .17,
    flip: .32,
    back: .25,
    burst: .38,
    intro: .35
  };

  const trim = levels[kind] / Math.max(.001, peak);

  for (let i = 0; i < length; i++) {
    left[i] *= trim;
    right[i] *= trim;
  }

  return buffer;
}

function boot() {
  if (!enabled) return false;

  try {
    if (!context) {
      const Engine =
        window.AudioContext || window.webkitAudioContext;

      if (!Engine) return false;

      context = new Engine();

      output = context.createGain();
      output.gain.value = .58;
      output.connect(context.destination);
    }

    return true;
  } catch {
    return false;
  }
}

function fadeOut() {
  if (!active) return;

  const now = context.currentTime;

  active.gain.gain.setTargetAtTime(0, now, .004);
  active.source.stop(now + .024);

  active = null;
}

function play(kind) {
  if (!cache.has(kind)) {
    cache.set(kind, render(kind));
  }

  const source = context.createBufferSource();
  const gain = context.createGain();

  source.buffer = cache.get(kind);

  source.connect(gain).connect(output);

  fadeOut();

  active = { source, gain };

  source.onended = () => {
    if (active?.source === source) {
      active = null;
    }

    source.disconnect();
    gain.disconnect();
  };

  source.start();
}

export function cue(kind = 'tap') {
  if (!boot()) return;

  const id = ++pending;

  if (context.state === 'running') {
    return play(kind);
  }

  const start = performance.now();

  context.resume().then(() => {
    if (
      enabled &&
      id === pending &&
      performance.now() - start < 180
    ) {
      play(kind);
    }
  }).catch(() => {});
}

export function setSound(on) {
  enabled = on;

  try {
    localStorage.setItem(
      'nasib-audio',
      on ? 'on' : 'off'
    );
  } catch {
    // Storage unavailable
  }

  if (on) {
    cue('tap');
  } else {
    pending++;
    fadeOut();
  }
}

export function installAudio() {
  if (
    document.body.dataset.page === 'index' &&
    document.visibilityState === 'visible'
  ) {
    cue('intro');
  }

  function unlock() {
    if (boot() && context.state !== 'running') {
      context.resume().catch(() => {});
    }
  }

  document.addEventListener(
    'pointerdown',
    unlock,
    { passive: true }
  );

  document.addEventListener('keydown', unlock);

  document.addEventListener('click', e => {
    const button = e.target.closest('a,button');

    if (
      button &&
      !button.closest('[data-cue],.book-controls,.print-front')
    ) {
      cue();
    }
  }, true);

  window.addEventListener('pagehide', () => {
    pending++;
    fadeOut();
  });

  window.addEventListener('pageshow', () => {
    enabled = soundPreference();
  });
}
