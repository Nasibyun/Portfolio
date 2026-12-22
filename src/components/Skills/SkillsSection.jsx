import {useContext,useRef,useState} from 'react';
import {flushSync} from 'react-dom';
import {gsap,Flip,Motion} from '../../motion';
import {skills} from '../../data/portfolio';
import {Tracks,Lettering,Sticker} from '../Shared';
import DevIcon from './DevIcon';

export default function Skills(){
  const [category,setCategory]=useState('All');
  const paused=useContext(Motion);
  const grid=useRef(null);
  const items=skills.filter(([group])=>category==='All'||group===category).flatMap(g=>g.slice(1));
  function choose(name){
    if(name===category)return;
    if(paused)return setCategory(name);
    const state=Flip.getState(grid.current.children);
    flushSync(()=>setCategory(name));
    Flip.from(state,{targets:grid.current.children,duration:.52,ease:'power3.out',stagger:.015,
      onEnter:els=>gsap.fromTo(els,{scale:0,opacity:0},{scale:1,opacity:1,duration:.4,stagger:.018})});
  }
  return <>
    <div className="inner-title"><Sticker kind="esc"/><h1 aria-label="Tech stack"><Lettering text="Tech stack"/></h1><Sticker kind="code"/></div>
    <section className="frame toolkit" aria-label="Technical skills">
      <div className="picks" role="group" aria-label="Skill categories">
        {['All',...skills.map(g=>g[0])].map(name=><button key={name} aria-pressed={category===name} onClick={()=>choose(name)}>{name}</button>)}
      </div>
      <ul className="skills" ref={grid} aria-live="polite">
        {items.map((name,i)=><li data-flip-id={name.replaceAll(' ','-')} key={name} style={{'--i':i}}><DevIcon name={name}/>{name}</li>)}
      </ul>
    </section>
    <div className="skill-band"><Tracks compact/></div>
  </>
}
