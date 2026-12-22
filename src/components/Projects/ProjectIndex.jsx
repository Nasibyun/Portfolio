import {useLayoutEffect,useContext} from 'react';
import {ArrowLeft,ArrowRight,ArrowDown,ArrowUpRight,Layers,Orbit} from 'lucide-react';
import {projects} from '../../data/portfolio';
import {Motion} from '../../motion';
import {posters} from './posters';
import {place} from './geometry';
import useReel,{link} from './useReel';

function paintWheel(el,position,fold){
  const w=el.clientWidth,h=el.clientHeight;
  if(!w||!h)return;
  const center=el.firstElementChild;
  center.style.opacity=Math.max(0,1-fold*3);
  center.style.transform='scale('+(1-fold*.78)+')';
  center.style.pointerEvents=fold>.1?'none':'auto';
  center.tabIndex=fold>.1?-1:0;
  for(let i=0;i<projects.length;i++){
    const item=el.children[i+1];
    const {x,y,tilt,spin,scale,opacity,layer}=place(i,position,fold,projects.length,w,h);
    const style=item.style;
    style.opacity=opacity;
    style.zIndex=layer;
    style.pointerEvents=opacity<.5?'none':'auto';
    style.transform='translate(-50%,-50%) translate('+x+'px,'+y+'px) perspective(1000px) rotateX('+tilt+'deg) rotateZ('+spin+'deg) scale('+scale+')';
  }
}

export default function ProjectIndex(){
  const paused=useContext(Motion);
  const {active,section,stage,stack,api,key}=useReel(paused,true,paintWheel);
  const p=projects[active];
  useLayoutEffect(()=>{
    const nodes=stage.current.querySelectorAll('.wheel-face');
    posters().forEach(({canvas},i)=>nodes[i].appendChild(canvas));
    return ()=>nodes.forEach(node=>node.replaceChildren());
  },[stage]);
  return <section className="archive-run" ref={section} aria-label="Projects" onKeyDown={key}>
    <div className="archive-screen" style={{'--tint':p.tint}}>
      <div className="archive-top">
        <h1>Projects <sup>({String(projects.length).padStart(2,'0')})</sup></h1>
        <div className="mode-tabs" data-cue>
          <button aria-pressed={!stack} onClick={()=>stack&&api.current.changeMode()}><Orbit size={17}/>Ring</button>
          <button aria-pressed={stack} onClick={()=>!stack&&api.current.changeMode()}><Layers size={17}/>Stack</button>
        </div>
      </div>
      <div className="wheel-space" ref={stage} tabIndex={0} role="group" aria-roledescription="carousel"
        aria-label="Project covers. Drag or use arrow keys to rotate. Enter opens the selected project.">
        <button className="wheel-center" aria-label="Expand to stack view" data-cue onClick={()=>api.current.changeMode()}>
          <strong>Works <i>’26</i></strong><span>Expand <ArrowUpRight size={16}/></span>
        </button>
        {projects.map((entry,i)=><button className="wheel-face" key={entry.id} data-cue
          tabIndex={-1} aria-label={'Show '+entry.title} aria-pressed={active===i}
          onClick={()=>{
            if(stack&&active===i)window.location.assign(link(i));
            else if(i===active)api.current.changeMode();
            else api.current.pick(i);
          }}/>)}
      </div>
      <div className="active-case">
        <div aria-live="polite" aria-atomic="true" key={p.id}>
          <small>0{active+1} &nbsp; / &nbsp; {p.category}</small>
          <h2>{p.title}</h2>
          <p>{p.subtitle}</p>
        </div>
        <a className="btn" href={link(active)}>View project <ArrowUpRight size={18}/></a>
      </div>
      <div className="archive-list" style={{'--count':projects.length}} data-cue aria-label="Select a project">
        {projects.map((entry,i)=><button key={entry.id} aria-pressed={i===active} onClick={()=>api.current.pick(i)}>
          <span>{entry.title}</span><small>0{i+1}</small>
        </button>)}
      </div>
      <div className="archive-bottom">
        <div className="reel-arrows" data-cue>
          <button aria-label="Previous project" onClick={()=>api.current.step(-1)}><ArrowLeft/></button>
          <button aria-label="Next project" onClick={()=>api.current.step(1)}><ArrowRight/></button>
        </div>
        <span><ArrowDown size={16}/>{paused?'Drag or use arrows':stack?'Scroll to browse':'Scroll to unfold'}</span>
        <span>0{active+1} &nbsp;/&nbsp; 0{projects.length}</span>
      </div>
    </div>
  </section>
}
