import {useLayoutEffect,useRef,useState} from 'react';
import {projects} from '../../data/portfolio';
import {cue} from '../../audio';
import {clamp,frameAt,wrap,distance,smooth,ribbonSize} from './geometry';

const n=projects.length;
export const link=i=>'/projects/'+projects[wrap(i,n)].id+'.html';

// Page scroll provides the baseline. Dragging adds an offset so the next
// scroll continues from the user's choice without moving the page for them.
export default function useReel(paused,archive,paint){
  const section=useRef(null);
  const stage=useRef(null);
  const api=useRef(null);
  const [active,setActive]=useState(0);
  const [stack,setStack]=useState(false);
  const saved=useRef({offset:0,current:0,fold:0});
  useLayoutEffect(()=>{
    const root=section.current,el=stage.current;
    const s=saved.current;
    let raf,drag,last=0,previous=-1,previousMode,scrollStart,travel,limit,goal;
    let folded=s.fold;
    let manual=false,previousScroll,settle;
    const start=archive?1.15:0;
    let scroll=0;
    function draw(time){
      raf=null;
      const delta=Math.min(65,time-last||16);
      last=time;
      const k=paused||drag?1:1-Math.exp(-delta/95);
      s.current+=(goal-s.current)*k;
      s.fold+=(folded-s.fold)*k;
      if(Math.abs(s.current-goal)<.0007)s.current=goal;
      if(Math.abs(s.fold-folded)<.0007)s.fold=folded;
      const index=wrap(Math.round(s.current),n);
      if(index!==previous){setActive(index);previous=index}
      const mode=s.fold>.5;
      if(mode!==previousMode){setStack(mode);previousMode=mode}
      paint(el,s.current,s.fold);
      if(s.current!==goal||s.fold!==folded)request();
    }
    function request(){
      if(!raf){if(performance.now()-last>100)last=performance.now()-16;raf=requestAnimationFrame(draw)}
    }
    function update(){
      if(paused||!travel)return;
      const value=clamp((window.scrollY-scrollStart)/travel)*limit;
      if(previousScroll===value)return;
      previousScroll=value;
      const next=frameAt(Math.max(0,Math.min(n-1,value-start)));
      if(archive&&!manual)folded=smooth(value/start);
      if(!drag)goal=next+s.offset;
      scroll=next;
      clearTimeout(settle);
      settle=setTimeout(()=>{
        if(drag)return;
        goal=Math.round(goal);
        folded=Math.round(folded);
        request();
      },185);
      request();
    }
    function measure(){
      const panel=root.firstElementChild;
      scrollStart=root.getBoundingClientRect().top+window.scrollY;
      travel=Math.max(0,root.offsetHeight-panel.offsetHeight);
      limit=n-1+start;
      if(s.travel&&!travel){
        const delta=window.scrollY-scrollStart;
        if(delta>0)window.scrollTo({top:scrollStart+Math.max(0,delta-s.travel),behavior:'instant'});
      }else if(s.travel===0&&travel&&!paused){
        const delta=window.scrollY-scrollStart;
        if(delta>=0)window.scrollTo({top:scrollStart+delta+(delta>panel.offsetHeight?travel:Math.round(s.fold)*travel*start/limit),behavior:'instant'});
      }
      s.travel=travel;
      goal=s.current;
      previousScroll=undefined;
      if(travel&&!paused)update();
      else{scroll=0;goal=Math.round(s.current);s.offset=goal;folded=Math.round(s.fold)}
      request();
    }
    function step(amount){
      goal=Math.round(goal)+amount;
      s.offset=goal-scroll;
      request();
      cue('slide');
    }
    function pick(i){step(distance(i-Math.round(goal),n))}
    function changeMode(){
      const next=folded<.5;
      const index=Math.round(goal);
      if(travel&&!paused){
        // Reposition to the matching point without scrubbing past other titles.
        const jump=next?start:0;
        s.offset=index;
        manual=false;
        window.scrollTo({top:scrollStart+travel*jump/limit,behavior:'instant'});
        previousScroll=undefined;
        update();
      }else{manual=true;folded=Number(next);request()}
      cue(next?'flip':'back');
    }
    function down(e){
      if(!e.isPrimary||e.button!==0)return;
      suppress=false;
      drag={x:e.clientX,y:e.clientY,origin:s.current,at:performance.now(),id:e.pointerId};
    }
    function move(e){
      if(!drag||drag.id!==e.pointerId)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!drag.started&&Math.max(Math.abs(dx),Math.abs(dy))<6)return;
      if(!drag.started&&e.pointerType==='touch'&&Math.abs(dx)<Math.abs(dy))return;
      if(!drag.started){
        drag.started=true;
        el.setPointerCapture(e.pointerId);
        el.classList.add('pulling');
      }
      const axis=archive&&Math.abs(dy)>Math.abs(dx)?dy:dx;
      const length=archive?Math.min(el.clientWidth,el.clientHeight)*.37:ribbonSize(el.clientWidth,el.clientHeight).pitch;
      drag.moved=-axis/Math.max(1,length);
      goal=drag.origin+drag.moved;
      if(!paused)request();
    }
    let suppress=false;
    function up(e){
      if(!drag||drag.id!==e.pointerId)return;
      const g=drag;
      drag=null;
      el.classList.remove('pulling');
      if(g.started){
        suppress=true;
        clearTimeout(release);
        release=setTimeout(()=>{suppress=false},300);
        const boost=performance.now()-g.at<350 ? .33 : .18;
        const amount=g.moved+Math.sign(g.moved)*boost;
        goal=e.type==='pointercancel'?Math.round(g.origin):Math.round(g.origin+amount);
        s.offset=goal-scroll;
        if(Math.round(g.origin)!==goal)cue('slide');
      }else if(e.type==='pointercancel')goal=Math.round(scroll+s.offset);
      request();
    }
    let release;
    function stopClick(e){
      if(suppress&&e.detail){e.preventDefault();e.stopPropagation();suppress=false}
    }
    let lastWheel=0;
    function wheel(e){
      if(e.ctrlKey||Math.abs(e.deltaX)<15||Math.abs(e.deltaX)<Math.abs(e.deltaY))return;
      e.preventDefault();
      if(Date.now()-lastWheel>260)step(Math.sign(e.deltaX));
      lastWheel=Date.now();
    }
    api.current={step,pick,changeMode,request};
    const listeners={pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,wheel};
    for(const [type,fn] of Object.entries(listeners))el.addEventListener(type,fn);
    el.addEventListener('click',stopClick,true);
    window.addEventListener('pointerup',up);
    window.addEventListener('scroll',update,{passive:true});
    window.addEventListener('resize',measure);
    const observer=new ResizeObserver(measure);
    observer.observe(root);observer.observe(el);
    measure();
    return ()=>{
      api.current=null;
      for(const [type,fn] of Object.entries(listeners))el.removeEventListener(type,fn);
      el.removeEventListener('click',stopClick,true);
      window.removeEventListener('pointerup',up);
      window.removeEventListener('scroll',update);
      window.removeEventListener('resize',measure);
      observer.disconnect();
      clearTimeout(settle);
      cancelAnimationFrame(raf);
      clearTimeout(release);
    };
  },[archive,paused,paint]);
  function key(e){
    const dir={ArrowRight:1,ArrowLeft:-1,...(archive?{ArrowDown:1,ArrowUp:-1}:{})}[e.key];
    if(dir){e.preventDefault();api.current.step(dir)}
    if(e.key==='Enter'&&e.target===stage.current)window.location.assign(link(active));
  }
  return {active,stack,stage,section,api,key};
}
