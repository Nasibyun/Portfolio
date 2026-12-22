let context;
let output;
let compressor;
let reverb;
let reverbGain;
let noiseBuffer;

const MASTER_VOLUME = 0.68;

export function soundPreference() {
  try {
    return localStorage.getItem('nasib-audio') !== 'off';
  } catch {
    return true;
  }
}

let enabled = soundPreference();

function createReverb() {
  const duration = 1.65;
  const rate = context.sampleRate;
  const length = Math.floor(rate * duration);

  const impulse = context.createBuffer(2, length, rate);

  for (let channel = 0; channel < 2; channel++) {
    const data = impulse.getChannelData(channel);

    let smooth = 0;

    for (let i = 0; i < length; i++) {
      const progress = i / length;
      const decay = Math.pow(1 - progress, 3.8);

      smooth = smooth * 0.72 + (Math.random() * 2 - 1) * 0.28;

      data[i] = smooth * decay;
    }
  }

  reverb = context.createConvolver();
  reverb.buffer = impulse;

  reverbGain = context.createGain();
  reverbGain.gain.value = 0.22;

  reverb.connect(reverbGain);
  reverbGain.connect(compressor);
}

function createNoise() {
  const length = context.sampleRate * 2;

  noiseBuffer = context.createBuffer(
    1,
    length,
    context.sampleRate
  );

  const data = noiseBuffer.getChannelData(0);

  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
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
      output.gain.value = MASTER_VOLUME;

      compressor = context.createDynamicsCompressor();

      compressor.threshold.value = -16;
      compressor.knee.value = 12;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.18;

      compressor.connect(output);
      output.connect(context.destination);

      createReverb();
      createNoise();
    }

    if (context.state !== 'running') {
      context.resume().catch(() => {});
    }

    return true;
  } catch {
    return false;
  }
}

function route(node, start, duration, pan = 0, endPan = pan, wet = 0) {
  let destination = node;

  if (context.createStereoPanner) {
    const stereo = context.createStereoPanner();

    stereo.pan.setValueAtTime(pan, start);

    stereo.pan.linearRampToValueAtTime(
      endPan,
      start + duration
    );

    node.connect(stereo);
    destination = stereo;
  }

  destination.connect(compressor);

  if (wet > 0) {
    const send = context.createGain();

    send.gain.value = wet;

    destination.connect(send);
    send.connect(reverb);
  }
}

function tone(
  start,
  frequency,
  endFrequency,
  duration,
  volume,
  type = 'sine',
  attack = 0.005,
  pan = 0,
  endPan = pan,
  wet = 0.15
) {
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = type;

  oscillator.frequency.setValueAtTime(frequency, start);

  oscillator.frequency.exponentialRampToValueAtTime(
    endFrequency,
    start + duration
  );

  gain.gain.setValueAtTime(0, start);

  gain.gain.linearRampToValueAtTime(
    volume,
    start + attack
  );

  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    start + duration
  );

  oscillator.connect(gain);

  route(gain, start, duration, pan, endPan, wet);

  oscillator.start(start);
  oscillator.stop(start + duration + 0.02);
}

function air(
  start,
  duration,
  low,
  high,
  volume,
  peak,
  pan = 0,
  endPan = pan,
  wet = 0.12,
  resonance = 1.2
) {
  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();

  source.buffer = noiseBuffer;

  filter.type = 'bandpass';
  filter.Q.value = resonance;

  filter.frequency.setValueAtTime(low, start);

  filter.frequency.exponentialRampToValueAtTime(
    high,
    start + duration
  );

  gain.gain.setValueAtTime(0, start);

  gain.gain.linearRampToValueAtTime(
    volume,
    start + peak
  );

  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    start + duration
  );

  source.connect(filter);
  filter.connect(gain);

  route(gain, start, duration, pan, endPan, wet);

  source.start(start, Math.random() * 0.4);
  source.stop(start + duration + 0.02);
}

function bass(start, strength = 1) {
  tone(
    start,
    155,
    43,
    0.48,
    0.38 * strength,
    'sine',
    0.008,
    0,
    0,
    0.04
  );

  tone(
    start + 0.008,
    95,
    38,
    0.58,
    0.19 * strength,
    'sine',
    0.015,
    0,
    0,
    0.06
  );

  tone(
    start,
    265,
    105,
    0.23,
    0.13 * strength,
    'triangle',
    0.004,
    0,
    0,
    0.08
  );
}

function crystal(start, frequency, volume, pan = 0) {
  tone(
    start,
    frequency,
    frequency * 0.998,
    0.85,
    volume,
    'sine',
    0.009,
    pan,
    pan * 0.4,
    0.65
  );

  tone(
    start + 0.008,
    frequency * 1.003,
    frequency,
    0.68,
    volume * 0.32,
    'sine',
    0.018,
    -pan,
    -pan,
    0.55
  );

  tone(
    start + 0.012,
    frequency * 2,
    frequency * 1.996,
    0.42,
    volume * 0.13,
    'sine',
    0.006,
    pan,
    -pan,
    0.45
  );
}

function echo(start, frequency, volume, pan = 0) {
  for (let i = 1; i <= 3; i++) {
    tone(
      start + i * 0.115,
      frequency,
      frequency * 0.997,
      0.38,
      volume * Math.pow(0.38, i),
      'sine',
      0.012,
      i % 2 === 0 ? pan : -pan,
      0,
      0.5
    );
  }
}

function opening(t) {
  air(t, 0.95, 160, 5200, 0.29, 0.49, -0.85, 0.85, 0.32);

  air(
    t + 0.08,
    0.75,
    340,
    3200,
    0.16,
    0.38,
    0.65,
    -0.65,
    0.25
  );

  tone(t, 65, 220, 0.65, 0.12, 'sine', 0.36, 0, 0, 0.12);

  tone(
    t + 0.07,
    125,
    620,
    0.59,
    0.075,
    'sine',
    0.34,
    -0.45,
    0.45,
    0.22
  );

  const hit = t + 0.5;

  bass(hit, 1.05);

  air(hit, 0.14, 6800, 1100, 0.26, 0.004, 0, 0, 0.18);

  air(
    hit + 0.02,
    0.72,
    4400,
    380,
    0.16,
    0.055,
    0.72,
    -0.72,
    0.35
  );

  crystal(hit + 0.015, 293.66, 0.105, -0.35);
  crystal(hit + 0.065, 440, 0.085, 0.35);
  crystal(hit + 0.125, 587.33, 0.072, -0.25);
  crystal(hit + 0.195, 880, 0.042, 0.45);

  echo(hit + 0.125, 587.33, 0.068, 0.6);
}

function flip(t, reverse = false) {
  const direction = reverse ? -1 : 1;

  air(
    t,
    0.49,
    reverse ? 4200 : 240,
    reverse ? 240 : 4200,
    0.25,
    0.16,
    -0.85 * direction,
    0.85 * direction,
    0.22
  );

  air(
    t + 0.045,
    0.35,
    reverse ? 2600 : 460,
    reverse ? 460 : 2600,
    0.13,
    0.12,
    0.5 * direction,
    -0.5 * direction,
    0.16
  );

  tone(
    t,
    reverse ? 440 : 110,
    reverse ? 90 : 520,
    0.32,
    0.075,
    'sine',
    0.12,
    -0.5 * direction,
    0.5 * direction,
    0.22
  );

  const hit = t + 0.19;

  bass(hit, 0.72);

  air(hit, 0.085, 5400, 920, 0.20, 0.003);

  tone(
    hit,
    980,
    210,
    0.085,
    0.082,
    'triangle',
    0.002
  );

  const notes = reverse
    ? [587.33, 440, 293.66]
    : [392, 587.33, 783.99];

  notes.forEach((frequency, i) => {
    crystal(
      hit + 0.018 + i * 0.047,
      frequency,
      0.077 - i * 0.014,
      (i - 1) * 0.42 * direction
    );
  });

  echo(hit + 0.1, notes[2], 0.035, 0.45);
}

function burst(t) {
  air(t, 0.22, 340, 6800, 0.27, 0.072, -0.7, 0.7, 0.24);

  tone(
    t,
    130,
    790,
    0.19,
    0.085,
    'sine',
    0.065,
    -0.4,
    0.4,
    0.3
  );

  const hit = t + 0.085;

  bass(hit, 0.95);

  air(hit, 0.13, 7500, 1500, 0.28, 0.003, 0, 0, 0.25);

  air(
    hit + 0.018,
    0.68,
    5500,
    260,
    0.21,
    0.055,
    -0.9,
    0.9,
    0.32
  );

  air(
    hit + 0.025,
    0.61,
    3900,
    440,
    0.15,
    0.05,
    0.9,
    -0.9,
    0.28
  );

  const notes = [
    [440, -0.65],
    [659.25, 0.55],
    [880, -0.4],
    [1318.51, 0.7]
  ];

  notes.forEach(([frequency, pan], i) => {
    crystal(
      hit + 0.025 + i * 0.038,
      frequency,
      0.072 - i * 0.013,
      pan
    );
  });

  echo(hit + 0.12, 880, 0.047, 0.75);
}

function slide(t) {
  air(
    t,
    0.32,
    420,
    3200,
    0.13,
    0.075,
    -0.6,
    0.6,
    0.12
  );

  air(
    t + 0.045,
    0.25,
    2200,
    480,
    0.085,
    0.045,
    0.4,
    -0.4,
    0.1
  );

  tone(
    t + 0.085,
    260,
    82,
    0.21,
    0.14,
    'sine',
    0.006
  );

  tone(
    t + 0.105,
    660,
    620,
    0.14,
    0.032,
    'sine',
    0.004,
    0.2,
    0,
    0.2
  );
}

function tap(t) {
  const variation = 0.97 + Math.random() * 0.06;

  tone(
    t,
    880 * variation,
    320,
    0.072,
    0.09,
    'triangle',
    0.002,
    0,
    0,
    0.04
  );

  tone(
    t + 0.004,
    290,
    145,
    0.09,
    0.075,
    'sine',
    0.002,
    0,
    0,
    0.03
  );

  air(t, 0.036, 4800, 1200, 0.105, 0.002, 0, 0, 0.025);
}

const lastPlayed = {};

const cooldowns = {
  tap: 45,
  slide: 95,
  burst: 300,
  flip: 180,
  back: 180,
  intro: 1000
};

function play(kind) {
  const now = performance.now();

  if (
    lastPlayed[kind] !== undefined &&
    now - lastPlayed[kind] < (cooldowns[kind] || 50)
  ) {
    return;
  }

  lastPlayed[kind] = now;

  const t = context.currentTime + 0.008;

  switch (kind) {
    case 'intro':
      opening(t);
      break;

    case 'flip':
      flip(t);
      break;

    case 'back':
      flip(t, true);
      break;

    case 'burst':
      burst(t);
      break;

    case 'slide':
      slide(t);
      break;

    default:
      tap(t);
  }
}

let requestId = 0;

export function cue(kind = 'tap') {
  if (!boot()) return;

  const id = ++requestId;

  if (context.state === 'running') {
    play(kind);
    return;
  }

  const start = performance.now();

  context.resume().then(() => {
    if (
      enabled &&
      id === requestId &&
      performance.now() - start < 240
    ) {
      play(kind);
    }
  }).catch(() => {});
}

export function setSound(on) {
  enabled = on;
  requestId++;

  try {
    localStorage.setItem(
      'nasib-audio',
      on ? 'on' : 'off'
    );
  } catch {
    // Storage unavailable
  }

  if (output) {
    output.gain.cancelScheduledValues(context.currentTime);

    output.gain.setTargetAtTime(
      on ? MASTER_VOLUME : 0,
      context.currentTime,
      0.012
    );
  }

  if (on) cue('tap');
}

export function installAudio() {
  if (
    document.body.dataset.page === 'index' &&
    enabled &&
    document.visibilityState === 'visible'
  ) {
    cue('intro');
  }

  document.addEventListener(
    'pointerdown',
    boot,
    { passive: true }
  );

  document.addEventListener('keydown', boot);

  document.addEventListener('click', e => {
    const button = e.target.closest('a,button');

    if (
      button &&
      !button.closest('[data-cue],.book-controls,.print-front')
    ) {
      cue('tap');
    }
  }, true);

  window.addEventListener('pageshow', () => {
    enabled = soundPreference();

    if (output) {
      output.gain.value = enabled ? MASTER_VOLUME : 0;
    }
  });
}
