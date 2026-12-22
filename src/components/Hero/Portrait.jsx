import {useContext,useLayoutEffect,useRef} from 'react';
import {Motion} from '../../motion';
import {cue} from '../../audio';
import {folds,paths} from './foil';

const finishes={
  ruby:['#31000b','#870027','#f53a6d','#8e002c','#2c0107','#63021c','#c42759','#ff638b','#790022','#38000c'],
  wine:['#520111','#27000b','#790520','#b41147','#4d0013','#96052c','#ff4078','#ad002c','#540116'],
  chrome:['#454047','#f6f5f6','#85838a','#29272c','#ababab','#fff','#d8d6d7','#797878','#27262b','#fff','#c3c3c3'],
  gloss:['#ffbaca00','#ff9da180','#fff','#ffbdc6a8','#ffffff08','#fff1','#fff8','#fff','#ff95b433'],
  flare:['#fff0','#fff0','#fff0','#ffffff08','#fff9','#fff','#fff2','#fff0','#fff0','#fff0','#fff0']
};
const paints=['ruby','wine','ruby','gloss','gloss','chrome','gloss','chrome','gloss','ruby'];
const initial=folds(0,0,0,0).map((fold,i)=>paths(fold,i===2));

function Foil({n}){
  return <g className="foil" data-fold={n}>
    {paints.map((paint,i)=><path key={i} d={initial[n][i]} fill={'url(#'+paint+')'}/>)}
    {['#870027','#690029','#fff9','#fff9','#fff'].map((color,i)=>
      <path key={i} d={initial[n][10+i]} fill="none" stroke={color} strokeWidth={i<2?1.6:1}/>)}
    <path className="sweep" d={initial[n][0]} fill="url(#flare)"/>
  </g>;
}

// Shards of reflected light, concentrated in the wake of each bend.
const fragments=Array.from({length:42},(_,i)=>{
  const r=n=>(Math.sin((i+8)*n)*4000%1+1)%1;
  const side=i%2?1:-1;
  return {x:500+side*(332+r(9)*187),y:side>0?114+r(11)*511:380+r(11)*485,
    size:3+Math.pow(r(12),3)*23,turn:r(3)*46-51,side};
});
function run(svg,pulse,point){
  const groups=Array.from(svg.querySelectorAll('[data-fold]'),g=>Array.from(g.children));
  const chips=svg.querySelector('.splinters').children;
  const trim=svg.querySelector('clipPath path'),flare=svg.querySelector('#flare');
  const image=svg.querySelector('image');
  let x=0,y=0,t=0,frame=0,prev=0,visible=false;
  function draw(now){
    const dt=Math.min(48,now-prev);
    prev=now;
    const follow=1-Math.exp(-dt/155);
    x+=(point.current.x-x)*follow;
    y+=(point.current.y-y)*follow;
    t+=dt*.00122;
    const age=Math.max(0,now-pulse.current)/1000;
    const hit=age<1.6?Math.sin(age*10)*Math.exp(-age*3.5)*1.65:0;
    const split=age<1.6?Math.sin(Math.min(1,age*4)*Math.PI/2)*Math.pow(1-age/1.6,3):0;
    const sheets=folds(t+hit*.84,x,y,hit);
    for(const [i,fold] of sheets.entries()){
      const parts=paths(fold,i===2,split*(i===2?.58:.92));
      const nodes=groups[i];
      for(let k=0;k<15;k++)nodes[k].setAttribute('d',parts[k]);
      nodes[15].setAttribute('d',parts[0]);
      if(i===2)trim.setAttribute('d',parts[15]);
    }
    image.setAttribute('transform','translate('+(-x*13)+' '+(-y*10)+')');
    const shine=(((t*.21+.41)%1)*2050-1040)+x*170+split*560;
    flare.setAttribute('gradientTransform','translate('+shine+' 0)');
    for(let i=0;i<chips.length;i++){
      const {x:cx,y:cy,turn,size,side}=fragments[i];
      const shift=split*(150+i%9*24);
      const px=cx+side*(shift+Math.sin(t+i)*16)+x*size*2;
      const opacity=Math.max(0,Math.min(1,(px+41)/42,(1130-px)/65));
      chips[i].setAttribute('opacity',opacity);
      const py=cy+Math.sin(t*1.3+i)*28+y*size*3+(cy-500)*shift*.0025;
      const s=size*(.76+.28*Math.sin(i+t*1.7)+split*1.25);
      chips[i].setAttribute('transform','translate('+px+' '+py+') rotate('+(turn+12*Math.sin(t+i)+split*90)+') scale('+s+')');
    }
    if(visible)frame=requestAnimationFrame(draw);
  }
  function update(){
    cancelAnimationFrame(frame);
    if(visible&&!document.hidden){
      prev=performance.now();
      frame=requestAnimationFrame(draw);
    }
  }
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update()});
  observer.observe(svg);
  document.addEventListener('visibilitychange',update);
  return ()=>{
    observer.disconnect();
    visible=false;
    pulse.current=-Infinity;
    point.current={x:0,y:0};
    x=0;y=0;t=0;prev=0;
    draw(0);
    document.removeEventListener('visibilitychange',update);
    cancelAnimationFrame(frame);
  };
}

export default function Portrait({kinetic}){
  const paused=useContext(Motion),svg=useRef(null),pulse=useRef(-Infinity),point=useRef({x:0,y:0});
  const active=!paused&&!kinetic;
  useLayoutEffect(()=>{
    if(active)return run(svg.current,pulse,point);
  },[active]);
  function move(e){
    if(!active)return;
    const box=e.currentTarget.getBoundingClientRect();
    point.current={x:2*(e.clientX-box.left)/box.width-1,y:2*(e.clientY-box.top)/box.height-1};
  }
  function burst(){
    if(!active||performance.now()-pulse.current<280)return;
    pulse.current=performance.now();
    cue('burst');
  }
  return <button className="print" data-cue type="button" title={active?'Tap for a burst':undefined} disabled={!active}
    aria-label={active?"Nasib — burst the ribbons":"Nasib"}
    onPointerMove={move} onPointerLeave={()=>{point.current={x:0,y:0}}} onClick={burst}>
    <svg className="portrait" viewBox="0 0 1000 1000" ref={svg} aria-hidden="true">
      <defs>
        {Object.entries(finishes).map(([id,colors])=>
          <linearGradient key={id} id={id} gradientUnits="userSpaceOnUse" x1="0" x2="960" y1="0" y2={id==='flare'?270:100}>
            {colors.map((color,i)=><stop key={i} offset={i/(colors.length-1)} stopColor={color}/>)}
          </linearGradient>)}
        <clipPath id="shirt"><path d={initial[2].at(-1)}/></clipPath>
      </defs>
      <g className="splinters">{fragments.map(({x,y,turn,size},i)=>
        <path key={i} d={i%4?'M-1 0 .7 -.19 1 0 -.6 .2Z':'M-1 0Q0 0 0 -1Q0 0 1 0Q0 0 0 1Q0 0 -1 0'}
          fill={['#c42759','#550416','#797878','#2c0107'][i%4]} transform={'translate('+x+' '+y+') rotate('+turn+') scale('+size+')'}/>
      )}</g>
      <Foil n={1}/><Foil n={0}/>
      <g clipPath="url(#shirt)"><image href="/nasib-black.webp" x="25" y="43" width="960" height="960"/></g>
      <Foil n={2}/>
    </svg>
  </button>;
}
