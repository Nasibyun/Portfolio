// Short stereo samples synthesized once per cue. No downloads or audio assets.
const rate = 24000;
const seconds = { tap: .10, slide: .29, flip: .59, back: .53, burst: .91, intro: 1.24 };
const cache = new Map();
let context, output, active, pending = 0;

export function soundPreference() {
  try { return localStorage.getItem('nasib-audio') !== 'off'; }
  catch { return true; }
}
let enabled = soundPreference();

function render(kind) {
  const length = Math.ceil(seconds[kind] * rate);
  const buffer = context.createBuffer(2, length, rate);
  const left = buffer.getChannelData(0), right = buffer.getChannelData(1);
  const tau = 2 * Math.PI;

  // Decaying resonances, with a little extra tension at the instant of impact.
  function body(at, hz, level, decay, attack = .002, bend = 0, pan = 0) {
    const start = Math.round(at * rate);
    const end = Math.min(length, start + Math.ceil(7 * decay * rate));
    for (let i = start; i < end; i++) {
      const t = (i - start) / rate;
      const phase = hz * t + bend * .014 * (1 - Math.exp(-t / .014));
      const amp = level * Math.min(1, t / attack) * Math.exp(-t / decay);
      const v = amp * Math.sin(tau * phase);
      left[i] += v * (1 - pan);
      right[i] += v * (1 + pan);
    }
  }

  // Sweep a band of filtered noise across the stereo field like brushed fabric.
  function brush(at, duration, crest, level, direction, brightness = 1) {
    const start = Math.round(at * rate), n = Math.round(duration * rate);
    let low = 0, high = 0;
    for (let j = 0; j < n && start + j < length; j++) {
      const u = j / n;
      const env = u < crest ? u / crest : (1 - u) / (1 - crest);
      const noise = Math.random() * 2 - 1;
      high += (.12 + .32 * env) * brightness * (noise - high);
      low += .055 * brightness * (high - low);
      const pan = direction * (u - .5);
      const v = level * env * env * (high - low);
      left[start + j] += v * (1 - pan);
      right[start + j] += v * (1 + pan);
    }
  }

  function click(at, strength) {
    body(at, 322, .19 * strength, .014, .001, 64);
    body(at, 739, .082 * strength, .009, .001, 20);
    body(at + .009, 495, .074 * strength, .012);
    brush(at, .026, .09, .115 * strength, 0, 1.5);
  }

  if (kind === 'tap') {
    click(0, .82);
  } else if (kind === 'slide') {
    brush(0, .23, .34, .115, .7);
    click(.164, .46);
  } else if (kind === 'flip' || kind === 'back') {
    const forward = kind === 'flip';
    const land = forward ? .24 : .19;
    click(0, .48);
    brush(.008, land + .11, .48, .18, forward ? 1 : -1, .85);
    brush(.074, land, .53, .105, forward ? .6 : -.6, .58);
    body(land, forward ? 147 : 110, .25, .056, .004, 49);
    body(land, forward ? 294 : 220, .086, .041, .003, 15);
    click(land + .006, .69);
  } else {
    // The opening lands with the lettering. The burst lands as the foil spreads.
    const intro = kind === 'intro';
    const hit = intro ? .5 : .11;
    brush(0, hit + .27, hit / (hit + .27), .22, .9, .74);
    brush(hit, .42, .18, .125, -.85, .5);
    body(hit, 73.42, .34, .103, .006, 88);
    body(hit, 146.83, .16, .074, .005, 43);
    click(hit, .61);
    // A soft D add9 chord blooms together and fades into the tail.
    body(hit + .004, 220, .093, .154, .018, 0, -.24);
    body(hit + .006, 329.63, .068, .146, .025, 0, .31);
    body(hit + .008, 369.99, .048, .122, .028, 0, -.19);
    body(hit + .016, 440.8, .031, .118, .036, 0, .38);
  }

  // Fade the last few milliseconds to avoid clicks on short buffers.
  for (let i = 0; i < length; i++) {
    const gain = Math.min(1, (length - 1 - i) / (rate * .024));
    left[i] *= gain;
    right[i] *= gain;
  }
  return buffer;
}

function boot() {
  if (!enabled) return false;
  try {
    if (!context) {
      const Engine = window.AudioContext || window.webkitAudioContext;
      if (!Engine) return false;
      context = new Engine();
      output = context.createGain();
      output.gain.value = .58;
      output.connect(context.destination);
    }
    return true;
  } catch { return false; }
}

function fadeOut() {
  if (!active) return;
  const now = context.currentTime;
  active.gain.gain.setTargetAtTime(0, now, .004);
  active.source.stop(now + .024);
  active = null;
}

function play(kind) {
  if (!cache.has(kind)) cache.set(kind, render(kind));
  const source = context.createBufferSource();
  const gain = context.createGain();
  source.buffer = cache.get(kind);
  source.connect(gain).connect(output);
  // Crossfade repeated interactions instead of stacking their peaks.
  fadeOut();
  active = {source, gain};
  source.onended = () => {
    if (active?.source === source) active = null;
    source.disconnect();
    gain.disconnect();
  };
  source.start();
}

export function cue(kind = 'tap') {
  if (!boot()) return;
  const id = ++pending;
  if (context.state === 'running') return play(kind);
  const start = performance.now();
  context.resume().then(() => {
    // Drop delayed autoplay requests when the visitor unlocks audio later.
    if (enabled && id === pending && performance.now() - start < 180) play(kind);
  }).catch(() => {});
}

export function setSound(on) {
  enabled = on;
  try { localStorage.setItem('nasib-audio', on ? 'on' : 'off'); } catch { /* optional */ }
  if (on) cue('tap');
  else { pending++; fadeOut(); }
}

export function installAudio() {
  if (document.body.dataset.page === 'index' && document.visibilityState === 'visible') cue('intro');
  function unlock() {
    if (boot() && context.state !== 'running') context.resume().catch(() => {});
  }
  document.addEventListener('pointerdown', unlock, {passive: true});
  document.addEventListener('keydown', unlock);
  document.addEventListener('click', e => {
    const button = e.target.closest('a,button');
    if (button && !button.closest('[data-cue]')) cue();
  }, true);
  window.addEventListener('pagehide', () => { pending++; fadeOut(); });
  window.addEventListener('pageshow', () => { enabled = soundPreference(); });
}

