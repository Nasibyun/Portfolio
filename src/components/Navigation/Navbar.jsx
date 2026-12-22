import {useState,useRef,useEffect} from 'react';
import {X,Menu,Play,Pause} from 'lucide-react';
import {setSound,soundPreference} from '../../audio';
import {Mark} from '../Shared';

const destinations={index:'Home',projects:'Projects',about:'About',skills:'Skills'};
export default function Navbar({active,paused,toggleMotion}){
  const [audio,setAudio]=useState(soundPreference);
  useEffect(()=>{
    const sync=()=>setAudio(soundPreference());
    window.addEventListener('pageshow',sync);
    return ()=>window.removeEventListener('pageshow',sync);
  },[]);
  const [open,setOpen]=useState(false);
  const ref=useRef(),menu=useRef();
  useEffect(()=>{
    function scroll(){ref.current.classList.toggle('scrolled',scrollY>32)}
    scroll();
    window.addEventListener('scroll',scroll,{passive:true});
    return ()=>window.removeEventListener('scroll',scroll);
  },[]);
  useEffect(()=>{
    if(!open)return;
    function dismiss(e){
      if(e.key==='Escape'){setOpen(false);menu.current.focus()}
      else if(!ref.current.contains(e.target))setOpen(false);
    }
    for(const event of ['keydown','pointerdown','focusin']) document.addEventListener(event,dismiss);
    return ()=>{for(const event of ['keydown','pointerdown','focusin']) document.removeEventListener(event,dismiss)};
  },[open]);
  return <header ref={ref} className={open?'expanded':''}>
    <div className="wide bar">
      <Mark/>
      <button aria-expanded={open} aria-label={open?'Close menu':'Open menu'} aria-controls="nav" ref={menu} className="menu" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
      <nav aria-label="Main" id="nav">
        {Object.entries(destinations).map(([slug,label])=>
          <a href={slug==='index'?'/':'/'+slug+'.html'} key={slug} aria-current={active===slug?'page':undefined}>{label}</a>)}
      </nav>
      <button className="audio" data-cue aria-label="Sound effects" aria-pressed={audio} title={audio?'Mute sound':'Enable sound'} onClick={()=>{setSound(!audio);setAudio(!audio)}}>
        <span aria-hidden="true">{[4,11,18,8,14,6].map(n=><i key={n} style={{height:n,animationDelay:-n*.13+'s'}}/>)}</span>
      </button>
      <button className="motion" title={paused?'Resume motion':'Pause motion'} aria-label={paused?'Resume motion':'Pause motion'} onClick={toggleMotion}>{paused?<Play/>:<Pause/>}</button>
      <a className="btn small" href="/contact.html" aria-current={active==='contact'?'page':undefined}>Let’s talk</a>
    </div>
  </header>
}
