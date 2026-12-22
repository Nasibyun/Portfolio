import {useEffect} from 'react';
import {ArrowLeft,ArrowRight,ArrowUpRight,MoveHorizontal} from 'lucide-react';
import {projects} from '../../data/portfolio';
import useReel,{link} from './useReel';
import {ribbonSize,curve} from './geometry';
import {paintRibbon,posters} from './posters';

export default function Gallery({paused}){
  const {section,stage,active,api,key}=useReel(paused,false,paintRibbon);
  const p=projects[active];
  useEffect(()=>{
    for(const {ready} of posters())ready.then(()=>api.current?.request());
  },[api]);
  function click(e){
    const el=stage.current;
    const rect=el.getBoundingClientRect();
    const size=ribbonSize(rect.width,rect.height);
    const top=curve(e.clientX-rect.left,rect.width,size);
    if(e.clientY-rect.top<top||e.clientY-rect.top>top+size.height)return;
    const dir=Math.round((e.clientX-rect.left-rect.width/2)/size.pitch);
    if(dir)api.current.step(dir);
    else window.location.assign(link(active));
  }
  return <section ref={section} className="film-run" id="selected" aria-label="Selected projects">
    <div className="film-screen">
      <div className="wide film-heading">
        <h2>Selected <em>work</em></h2>
        <a className="index-link" href="/projects.html">All projects <ArrowUpRight size={20}/></a>
      </div>
      <div className="film-display">
        <canvas className="film" ref={stage} onClick={click} onKeyDown={key} tabIndex={0}
          role="group" aria-roledescription="carousel"
          aria-label="Selected work. Drag or use left and right arrows to browse. Enter opens the project."/>
        <div className="film-caption" aria-live="polite" aria-atomic="true">
          <a key={p.id} href={link(active)}><h3>{p.title} <ArrowUpRight/></h3><p>{p.subtitle}</p></a>
        </div>
      </div>
      <div className="wide film-base">
        <div className="reel-arrows" data-cue>
          <button aria-label="Previous project" onClick={()=>api.current.step(-1)}><ArrowLeft/></button>
          <button aria-label="Next project" onClick={()=>api.current.step(1)}><ArrowRight/></button>
        </div>
        <div className="film-progress">
          <div className="ticks" data-cue>{projects.map((entry,i)=><button key={entry.id}
            aria-label={'Show '+entry.title} aria-pressed={i===active}
            onClick={()=>api.current.pick(i)}/>)}</div>
          <span><MoveHorizontal size={18}/> Drag to explore</span>
        </div>
        <a className="btn" href={link(active)}>View project <ArrowUpRight size={19}/></a>
      </div>
    </div>
  </section>
}
