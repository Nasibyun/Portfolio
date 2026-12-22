import {useLayoutEffect,useState,useRef} from 'react';
import {ArrowDown,Brush,MapPin,ArrowLeft,ArrowRight,Expand,X} from 'lucide-react';
import {InkName,Lettering} from '../Shared';
import {cue} from '../../audio';
import Handwriting from './Handwriting';
import Journey from './Journey';
import Education from './Education';
import Sketchpad from './Sketchpad';

const pages=[
  ['grin','Obsession','A grinning figure with its face in its hands, drawn in looping lines.'],
  ['static','Taking Shape','A portrait built from tangled lines that rise above the face.'],
  ['melt','Forgotten Love','A pair of wide eyes with long drops of graphite running down the page.'],
  ['winter','Betrayal','Two figures holding each other beneath falling snowflakes.'],
  ['eye','From Afar','A close-up of an eye with tiny fingers resting on the lower lid.'],
  ['crowd','Consumed','A wide-eyed figure surrounded by six floating faces.'],
  ['blue','Day One','A kneeling skeleton surrounded by flowers and a single blue butterfly.']
];
const number=n=>String(n).padStart(2,'0');
function Sketchbook(){
  const [index,setIndex]=useState(0);
  const viewer=useRef(null),drag=useRef(null),suppress=useRef(false);
  const [expanded,setExpanded]=useState(false);
  const [delay,setDelay]=useState(800);
  const [slug,caption,alt]=pages[index];
  const file='/sketches/'+slug+'.webp';
  function turn(by){
    setDelay(220);
    setIndex(i=>(i+by+pages.length)%pages.length);
    cue('slide');
  }
  function start(e){
    suppress.current=false;
    if(!e.isPrimary||e.button!==0)return;
    drag.current=e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function finish(e){
    if(!e.isPrimary||drag.current===null)return;
    const delta=e.clientX-drag.current;
    drag.current=null;
    if(Math.abs(delta)>36){suppress.current=true;turn(delta>0?-1:1)}
  }
  const swipe={onPointerDown:start,onPointerUp:finish,onPointerCancel:()=>{drag.current=null}};
  const controls=<div className="book-controls">
    <button aria-label="Previous sketch" onClick={()=>turn(-1)}><ArrowLeft size={21}/></button>
    <span aria-live="polite" aria-atomic="true"><span className="caption-sr">{caption}, </span>{number(index+1)} <i>/</i> {number(pages.length)}</span>
    <button aria-label="Next sketch" onClick={()=>turn(1)}><ArrowRight size={21}/></button>
  </div>;
  return <section className="sketchbook" aria-label="My sketchbook" onKeyDown={e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(e.key==='ArrowRight'?1:-1)}
  }}>
    <div className="folio">
      <button className="print-front" aria-label={'Enlarge sketch '+(index+1)+'. '+caption+'. '+alt} {...swipe}
        onClick={e=>{if(!e.detail||!suppress.current){viewer.current.showModal();setExpanded(true);cue('flip')}}}>
        <img key={slug} src={file} alt={alt} draggable="false" fetchPriority="high"/>
        <span className="enlarge"><Expand size={19}/></span>
      </button>
      <span className="clip-wire" aria-hidden="true"/>
      <Handwriting caption={caption} active={!expanded} delay={delay}/>
    </div>
    <div className="book-base"><span>My sketchbook</span>{controls}</div>
    <dialog onClose={()=>setExpanded(false)} className="print-view" aria-label="Sketch viewer" ref={viewer}
      onClick={e=>{if(e.target===viewer.current)viewer.current.close()}}>
      <button className="close-print" aria-label="Close sketch viewer" onClick={()=>viewer.current.close()}><X/></button>
      <div className="viewer-sheet">
        <img {...swipe} key={slug} draggable="false" alt={alt} src={file}/>
        {expanded&&<Handwriting caption={caption} active delay={220}/>}
      </div>
      {controls}
    </dialog>
  </section>
}
function Introduction(){
  return <section className="about book-intro" aria-label="Introduction">
    <div className="wide book-layout">
      <div className="roof-copy">
        <div className="hometown"><MapPin size={19}/> Panipat, Haryana</div>
        <h1 aria-label="I’m Nasib."><Lettering text="I’m "/><InkName display/><Lettering text="."/></h1>
        <p>I build databases and AI tools. My sketchbook is full of characters with wide eyes and crooked grins. One day, I’d love to bring them to life in a game.</p>
        <div className="roof-links">
          <a className="btn" href="#journey">My journey <ArrowDown size={18}/></a>
          <a href="#sketchpad"><Brush size={18}/> Open Paint</a>
        </div>
      </div>
      <Sketchbook/>
    </div>
  </section>
}
export default function About(){
  useLayoutEffect(()=>{
    const target=location.hash.slice(1);
    if(!['sketchpad','journey','education'].includes(target))return;
    const id=requestAnimationFrame(()=>document.getElementById(target)?.scrollIntoView({behavior:'instant'}));
    return ()=>cancelAnimationFrame(id);
  },[]);
  return <>
    <Introduction/>
    <Journey/>
    <Education/>
    <section className="studio" id="sketchpad" aria-label="Sketchpad">
      <div className="frame">
        <div className="easel-copy" data-reveal>
          <span className="handwritten">A little piece of my childhood</span>
          <h2>Back to <em>Paint.</em></h2>
          <p>When I was little, Paint was the first thing I looked for on a computer. I built a small version here so you can have a go, too.</p>
          <p>I’ve started a drawing for you. Add a kite above the mountains, put a light in the window, or clear the whole thing and make it yours.</p>
          <span className="draw-note">Your turn <svg viewBox="0 0 84 37" aria-hidden="true"><path d="M4 6Q30 45 79 14M60 8l20 5-10 17"/></svg></span>
        </div>
        <Sketchpad/>
      </div>
    </section>
  </>
}
