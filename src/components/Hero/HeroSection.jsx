import Portrait from './Portrait';
import {cue} from '../../audio';
import {useContext,useRef,useLayoutEffect,useEffect,useState} from 'react';
import {gsap,Motion} from '../../motion';
import {InkName, SocialLinks, Sticker, Lettering, Tracks} from '../Shared';

const toys=['code','esc','chrome'];
function Toy({kind}){
  const drag=useRef(null);
  function down(e){
    if(!e.isPrimary||e.button!==0)return;
    const el=e.currentTarget;
    el.setPointerCapture(e.pointerId);
    gsap.killTweensOf(el);
    drag.current=[e.clientX-gsap.getProperty(el,'x'),e.clientY-gsap.getProperty(el,'y')];
  }
  function move(e){
    if(!drag.current||!e.isPrimary)return;
    const [x,y]=drag.current;
    gsap.set(e.currentTarget,{x:e.clientX-x,y:e.clientY-y,rotation:(e.clientX-x)*.12});
  }
  function release(e){
    if(!drag.current||!e.isPrimary)return;
    drag.current=null;cue('slide');
    gsap.to(e.currentTarget,{x:0,y:0,rotation:0,ease:'elastic.out(1,.48)',duration:1.15});
  }
  return <div className={'toy '+kind} aria-hidden="true"><div onPointerDown={down} onPointerMove={move} onLostPointerCapture={release}><Sticker kind={kind}/></div></div>;
}

export default function Hero(){
  const [kinetic,setKinetic]=useState(false);
  const paused=useContext(Motion);
  const ref=useRef();
  useLayoutEffect(()=>{
    if(paused)return;
    const ctx=gsap.context(()=>{
      gsap.to('.intro',{yPercent:-12,ease:'none',scrollTrigger:{trigger:ref.current,start:'top top',end:'bottom top',scrub:true}});
      gsap.to('.toy',{yPercent:i=>i%2?72:-82,ease:'none',scrollTrigger:{trigger:ref.current,start:'top top',end:'bottom top',scrub:true}});
    },ref);
    return ()=>ctx.revert();
  },[paused]);
  useEffect(()=>{
    if(!kinetic)return;
    const close=e=>{if(e.key==='Escape'){setKinetic(false);cue('back')}};
    document.addEventListener('keydown',close);
    return ()=>document.removeEventListener('keydown',close);
  },[kinetic]);
  function parallax(e){
    if(paused||e.pointerType!=='mouse')return;
    ref.current.style.setProperty('--mx',e.clientX/window.innerWidth-.5);
    ref.current.style.setProperty('--my',e.clientY/window.innerHeight-.5);
  }
  return <section className={'hero'+(kinetic?' kinetic':'')} ref={ref} onPointerMove={parallax}>
    <div className="kinetic-stage" aria-hidden="true"><Tracks/></div>
    <div className="hero-core wide">
      <div className="intro">
        <div className="hero-type">
          <p className="salute">Hey, I’m <strong><InkName/>.</strong></p>
          <h1 aria-label="Software Developer"><Lettering text="Software"/><Lettering text="Developer"/></h1>
          <p className="intro-copy">I build databases and AI tools for developers.</p>
        </div>
        <div className="switch-wrap">
          <button className="switch" data-cue role="switch" aria-checked={kinetic} aria-label="Show moving tech stack" onClick={()=>{cue(kinetic?'back':'flip');setKinetic(!kinetic)}}>
            <span className="knob"><svg viewBox="0 0 44 44" aria-hidden="true">{[0,45,90,135].map(r=><path key={r} transform={'rotate('+r+' 22 22)'} stroke="currentColor" strokeWidth="7" d="M22 2v40"/>)}</svg></span>
          </button>
          <span className="flip-note" aria-hidden="true"><svg viewBox="0 0 82 39"><path d="M79 4Q58 42 6 20M19 12 4 20l12 13"/></svg>{kinetic?'Go back':'Flip me!'}</span>
        </div>
      </div>
      <div className="hero-art">
        <Portrait kinetic={kinetic}/>
        <div className="objects">{toys.map(kind=><Toy key={kind} kind={kind}/>)}</div>
        <a className="about-link" href="/about.html">About me</a>
      </div>
    </div>
    <div className="hero-foot wide">
      <SocialLinks/>
      <a className="scroll-link" href="#selected" onClick={e=>{e.preventDefault();window.scrollTo({top:document.querySelector('#selected').getBoundingClientRect().top+window.scrollY,behavior:paused?'instant':'smooth'})}}><span/>Scroll to explore</a>
      <a className="available" href="/contact.html"><i/>Available for work</a>
    </div>
  </section>
}
