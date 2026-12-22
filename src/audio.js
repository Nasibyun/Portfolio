// All cues are built locally. Only a user gesture can unlock audio in some browsers.
let context,output;
export function soundPreference(){
  try {return localStorage.getItem('nasib-audio')!=='off'}catch{return true}
}
let enabled=soundPreference();
function boot(){
  if(!enabled)return false;
  try {
    if(!context){
      const Engine=window.AudioContext||window.webkitAudioContext;
      if(!Engine)return false;
      context=new Engine();
      output=context.createGain();
      output.gain.value=.46;
      output.connect(context.destination);
    }
    if(context.state!=='running')context.resume().catch(()=>{});
    return true;
  }catch{return false}
}
function tone(start,freq,end,hz,volume,type='sine',attack=.005){
  const osc=context.createOscillator(), gain=context.createGain();
  osc.type=type;
  osc.frequency.setValueAtTime(freq,start);
  osc.frequency.exponentialRampToValueAtTime(hz,start+end);
  gain.gain.setValueAtTime(.00001,start);
  gain.gain.exponentialRampToValueAtTime(volume,start+attack);
  gain.gain.exponentialRampToValueAtTime(.00001,start+end);
  osc.connect(gain).connect(output);
  osc.start(start);osc.stop(start+end+.01);
}
function air(start,duration,lo,hi,vol,peak){
  const buffer=context.createBuffer(1,Math.ceil(context.sampleRate*duration),context.sampleRate);
  const samples=buffer.getChannelData(0);
  for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  const node=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
  node.buffer=buffer;
  filter.type='bandpass';filter.Q.value=1.3;
  filter.frequency.setValueAtTime(lo,start);filter.frequency.exponentialRampToValueAtTime(hi,start+duration);
  gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(vol,start+peak);
  gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
  node.connect(filter).connect(gain).connect(output);node.start(start);
}
function play(kind){
  const t=context.currentTime+.006;
  if(kind==='tap'){
    tone(t,1000,.06,340,.115,'triangle',.002);
    air(t,.042,4200,1100,.14,.001);
  }else if(kind==='burst'){
    air(t,.35,600,6500,.2,.065);
    tone(t+.06,164,.32,48,.31);
    air(t+.12,.62,4400,240,.16,.08);
    [1174,1568,2349].forEach((f,i)=>tone(t+.086+i*.048,f,.43,f*.991,.046));
  }else if(kind==='slide'){
    air(t,.31,500,3400,.11,.07);
    tone(t+.085,270,.16,85,.16);
    tone(t+.095,730,.1,710,.042);
  }else{
    const up=kind!=='back',intro=kind==='intro';
    const snap=t+(intro?.50:.18);
    air(t,intro?.79:.46,up?290:3200,up?5200:290,.21,snap-t);
    tone(t,up?80:490,snap-t+.14,up?720:70,.08,'sine',(snap-t)*.75);
    tone(snap,184,.40,46,.44);
    air(snap,.07,6400,910,.37,.002);
    tone(snap+.024,1320,.067,185,.13,'triangle',.002);
    (up?[392,587.33,783.99]:[587.33,392,293.66]).forEach((f,i)=>{
      tone(snap+.027+i*.052,f,.53+i*.084,f*.997,.095-i*.018);
      tone(snap+.084+i*.052,f*2,.52,f*2,.018);
    });
  }
}
export function cue(kind='tap'){
  if(!boot())return;
  if(context.state==='running')play(kind);
  else {
    const start=performance.now();
    context.resume().then(()=>{
      if(enabled && performance.now()-start<240)play(kind);
    }).catch(()=>{});
  }
}
export function setSound(on){
  enabled=on;
  try{localStorage.setItem('nasib-audio',on?'on':'off')}catch{ /* optional */ }
  if(output)output.gain.setTargetAtTime(on?.46:0,context.currentTime,.006);
  if(on)cue('flip');
}
export function installAudio(){
  // Never queue an autoplay-blocked opening sound over a later interaction.
  if(document.body.dataset.page==='index'&&enabled&&document.visibilityState==='visible')cue('intro');
  document.addEventListener('pointerdown',boot,{passive:true});
  document.addEventListener('keydown',boot);
  document.addEventListener('click',e=>{
    const button=e.target.closest('a,button');
    if(button&&!button.closest('[data-cue]'))cue();
  },true);
  window.addEventListener('pageshow',()=>{enabled=soundPreference();if(output)output.gain.value=enabled?.46:0});
}
