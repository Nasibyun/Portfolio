import {useContext,useLayoutEffect,useRef} from 'react';
import {Motion} from '../../motion';

// Advance width followed by pen strokes. Each new path lifts the tip off the paper.
const letters={
  ' ':[11],
  O:[26,'M16 -26 C5 -31 -4 -3 8 0 C23 4 31 -30 16 -28 Q10 -27 9 -18'],
  T:[22,'M-3 -24 Q5 -29 25 -28','M12 -26 Q8 -10 9 1'],
  S:[22,'M19 -21 C28 -36 -9 -24 9 -14 C34 -2 0 7 0 -3 Q0 -5 4 -7'],
  F:[21,'M5 -24 Q4 -10 3 0','M0 -25 Q12 -29 23 -28','M0 -12 L16 -14'],
  L:[22,'M-1 -15 C15 -20 12 -37 6 -25 C2 -14 9 -5 0 0 Q5 -3 11 -1 T22 -3'],
  B:[25,'M5 -24 L3 0','M-1 -23 C19 -36 32 -20 9 -14 C31 -16 20 3 4 -1'],
  A:[25,'M-2 1 Q9 -23 16 -28 Q17 -8 22 0','M1 -9 Q13 -12 22 -12'],
  C:[24,'M19 -19 C32 -38 1 -27 2 -7 Q3 8 23 -6'],
  D:[26,'M5 -23 Q4 -13 4 0','M-1 -22 C11 -37 33 -22 20 -7 Q13 1 1 0'],
  a:[16,'M13 -12 C10 -23 -4 -3 3 0 Q8 1 13 -15 Q8 7 17 -4'],
  b:[16,'M1 -8 Q13 -30 6 -29 Q2 -28 1 -2 C2 -12 14 -21 13 -11 C12 -3 4 4 3 -2 Q3 -4 6 -6 Q12 -3 17 -7'],
  d:[17,'M12 -13 C7 -19 -3 -3 2 0 Q9 2 16 -29 Q8 9 18 -4'],
  e:[14,'M1 -6 C16 -11 9 -21 3 -12 C-3 -1 5 5 15 -5'],
  f:[13,'M0 -6 C14 -24 11 -34 6 -26 C3 -20 0 17 5 11 Q9 7 4 -2 L13 -6','M0 -13 L13 -15'],
  g:[17,'M12 -12 C8 -22 -5 -1 3 0 Q9 0 13 -15 C12 -9 14 14 5 13 Q-4 11 17 -4'],
  h:[17,'M1 -9 Q13 -31 6 -29 Q3 -28 1 0 C5 -13 15 -21 12 -9 Q10 5 17 -4'],
  i:[9,'M4 -14 Q-1 8 10 -5','M5 -22 L5 -21'],
  k:[16,'M1 -9 Q15 -34 6 -28 Q3 -26 1 0','M14 -16 Q5 -7 2 -7 Q9 -8 10 -2 T17 -4'],
  l:[9,'M0 -7 C13 -23 5 -37 2 -24 Q-2 8 10 -4'],
  m:[26,'M2 -15 L1 0 Q14 -30 10 0 C16 -17 23 -20 21 -8 Q19 5 27 -5'],
  n:[17,'M2 -14 L1 0 C6 -15 14 -20 12 -9 Q10 6 18 -5'],
  o:[16,'M10 -15 C1 -17 -4 0 5 0 C14 0 16 -18 10 -14 Q7 -10 17 -10'],
  p:[17,'M3 -14 L1 12','M2 -5 C9 -26 20 -12 9 -2 Q4 2 4 -3 Q5 -5 17 -5'],
  r:[14,'M0 -9 Q6 -20 4 -13 L2 0 Q7 -17 14 -14'],
  s:[14,'M12 -13 C13 -19 -4 -13 6 -8 C20 -2 0 4 1 -1 Q1 -3 4 -3'],
  t:[12,'M7 -24 Q-1 9 13 -5','M-1 -13 L14 -15'],
  u:[17,'M3 -14 C-4 9 8 1 13 -15 Q10 6 18 -4'],
  v:[16,'M1 -14 Q1 15 13 -14 Q13 -8 17 -10'],
  y:[17,'M2 -14 C-3 8 9 0 13 -15 C13 -7 13 15 4 12 Q-3 9 17 -4']
};

function compose(label){
  let x=0;
  const strokes=[];
  for(const char of label){
    const [advance,...lines]=letters[char];
    for(const d of lines)strokes.push({x,d});
    x+=advance;
  }
  return {strokes,left:250-x/2};
}

const park={x:538,y:108,angle:9};
const pose=({x,y,angle})=>'translate('+x+' '+y+') rotate('+angle+')';
const mix=(a,b,t)=>a+(b-a)*t;

function animate(svg,delay){
  const pencil=svg.querySelector('.lead');
  const ink=svg.querySelector('.ink-paths');
  const root=svg.getScreenCTM()?.inverse();
  if(!root)return;
  // Express the tip in page coordinates, including the slant of the handwriting.
  const strokes=[...ink.children].map(path=>{
    const length=path.getTotalLength();
    const matrix=root.multiply(path.getScreenCTM());
    path.style.strokeDasharray=length+' '+(length+1);
    path.style.strokeDashoffset=length;
    return {path,length,at:d=>path.getPointAtLength(d).matrixTransform(matrix)};
  });
  const speed=strokes.reduce((n,s)=>n+s.length,0)/1250;
  const timeline=[];
  let time=delay,previous=park;
  function lift(next,ms,height){
    const from=previous;
    timeline.push({start:time,ms,draw:t=>{
      const u=t*t*(3-2*t);
      pencil.setAttribute('transform',pose({x:mix(from.x,next.x,u),y:mix(from.y,next.y,u)-height*4*u*(1-u),angle:mix(from.angle,next.angle,u)}));
    }});
    time+=ms;
  }
  for(const [i,{path,length,at}] of strokes.entries()){
    const start=at(0),end=at(length),angle=212+3*Math.sin(i);
    lift({x:start.x,y:start.y,angle},i?Math.min(74,20+Math.hypot(previous.x-start.x,previous.y-start.y)):510,i?4:48);
    const ms=Math.max(18,length/speed);
    timeline.push({start:time,ms,draw:t=>{
      const {x,y}=at(length*t);
      path.style.strokeDashoffset=length*(1-t);
      pencil.setAttribute('transform',pose({x,y,angle:angle+2*Math.sin(Math.PI*t)}));
    }});
    previous={x:end.x,y:end.y,angle};
    time+=ms;
  }
  lift(park,540,75);
  let frame,step=0;
  const begin=performance.now();
  function tick(now){
    const elapsed=now-begin;
    while(step<timeline.length){
      const {start,ms,draw}=timeline[step];
      if(elapsed<start)break;
      const fraction=Math.min(1,(elapsed-start)/ms);
      draw(fraction);
      if(fraction<1)break;
      step++;
    }
    if(step<timeline.length)frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
  return ()=>{
    cancelAnimationFrame(frame);
    for(const {path} of strokes){path.style.strokeDashoffset='0';path.style.strokeDasharray='none'}
    pencil.setAttribute('transform',pose(park));
  };
}

export default function Handwriting({caption,active,delay}){
  const ref=useRef(null);
  const paused=useContext(Motion);
  const {left,strokes}=compose(caption);
  useLayoutEffect(()=>{
    if(!active||paused)return;
    return animate(ref.current,delay);
  },[caption,paused,active,delay]);
  return <svg ref={ref} className="hand-caption" viewBox="0 0 500 500" aria-hidden="true">
    <g className="ink-paths" transform={'translate('+left+' 471) skewX(-12)'} fill="none" stroke="currentColor" strokeWidth="2.65" strokeLinecap="round" strokeLinejoin="round">
      {strokes.map(({d,x},i)=><path key={i} d={d} transform={'translate('+x+' 0)'}/>)}
    </g>
    <g className="lead" transform={pose(park)}>
      <path d="M0 0L-10 37H10Z" fill="#dcaf87"/>
      <path d="M0 0L-2.6 10H2.6Z" fill="#21171c"/>
      <rect x="-10" y="36" width="20" height="322" rx="2" fill="#720921"/>
      <path d="M-6 36H4V358H-6Z" fill="#c42759"/>
      <path d="M-9 37H-6V357H-9Z" fill="#ed7294"/>
      <rect x="-10" y="351" width="20" height="28" rx="3" fill="#2c0107"/>
      <path d="M-10 352h20M-10 358h20" stroke="#d8d6d7" strokeWidth="3"/>
    </g>
  </svg>
}
