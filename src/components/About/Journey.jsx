import {useLayoutEffect,useRef,useState,useContext} from 'react';
import {ArrowLeft,ArrowRight,ArrowUpRight,Gamepad2,GraduationCap,Leaf,Paintbrush,SearchCode} from 'lucide-react';
import {gsap,Motion} from '../../motion';
import {cue} from '../../audio';

// Coordinates are in the illustration's own 1254-square coordinate system.
// Each segment ends at a story stop on the route.
const start='M152 987';
const chapters=[
  {
    date:'Growing up in Panipat',
    title:'A mouse and a blank canvas',
    text:'The first computer I used felt enormous. I didn’t know how any of it worked, but I knew where to find Paint. A pencil, a bucket of colour and an undo button kept me busy for hours.',
    note:'I still sketch. When I put the pencil down, I’m usually cooking or picking up words in a new language.',
    road:''
  },
  {
    date:'Before college',
    title:'I wanted to make games',
    text:'I liked the idea of drawing something and then making it move. What would it take to give a character controls, or make a whole world react to a single key?',
    note:'That’s where my interest in software engineering began. I still want to make games.',
    road:' C210 897 330 889 441 886 C640 885 730 958 988 920'
  },
  {
    date:'First year',
    title:'Why I chose IT',
    text:'I came to Kurukshetra wanting to build games. IT gave me room to explore other ideas too. By my second year, I had a new question. How does a computer learn to recognise what’s in a picture?',
    road:' C1126 903 1227 841 1224 743 C1221 601 1086 539 884 569 C727 591 684 590 571 590 C464 590 350 609 259 609'
  },
  {
    date:'Second year',
    title:'The first prediction',
    text:'I trained my first model on Kaggle using photos of leaves. Could it tell a diseased leaf from a healthy one in a photo it had never seen?',
    note:'Seeing that first prediction made me want to understand how the model had arrived at it.',
    road:' C9 612 -26 413 135 329 C239 276 398 330 532 325'
  },
  {
    date:'February – June 2026',
    title:'Learning to question the result',
    text:'During my undergraduate research, I studied how to spot two pieces of code that do the same thing even when they look different. I learned to take one part of a model away and measure what changed.',
    note:'I want to keep working where AI meets software engineering, with people who enjoy asking why something works.',
    road:' C686 316 702 252 764 201 C876 110 995 185 1076 198'
  }
];
const last=chapters.length-1;
const paths=chapters.map((_,i)=>start+chapters.slice(0,i+1).map(c=>c.road).join(''));

function Car(){
  return <g className="road-car" aria-hidden="true">
    <g fill="#2c0107">{[-29,15].map(x=>[-25,16].map(y=><rect key={x+'-'+y} x={x} y={y} width="17" height="9" rx="3"/>))}</g>
    <rect x="-40" y="-22" width="80" height="44" rx="14" stroke="#2c0107" strokeWidth="3" fill="#c42759"/>
    <path d="M-34 -17H30M-33 17H30" stroke="#efb1bf" strokeWidth="3"/>
    <path d="M-26 -15Q-33 0 -26 15H16Q25 0 16 -15Z" fill="#2c0107" stroke="#532919" strokeWidth="2"/>
    <path d="M13 -11L19 -4M11 -6L18 2" stroke="#ababab" strokeWidth="3"/>
    <rect x="-18" y="-13" width="27" height="26" rx="5" fill="#d8d6d7"/>
    <path d="M36 -13V-6M36 6V13" stroke="#fffafa" strokeWidth="5" strokeLinecap="round"/>
  </g>
}

export default function Journey(){
  const section=useRef(null), navigate=useRef(null);
  const paused=useContext(Motion);
  const [index,setIndex]=useState(0);
  const selected=useRef(0);
  useLayoutEffect(()=>{
    const el=section.current, scene=el.firstElementChild;
    const route=el.querySelector('.road-line'),car=el.querySelector('.road-car');
    const stops=[...el.querySelectorAll('.road-pin')];
    const lengths=[...el.querySelectorAll('.measure-road')].map(p=>p.getTotalLength());
    const length=lengths[last];
    const point=d=>route.getPointAtLength(Math.max(0,Math.min(length,d)));
    const progress={d:lengths[selected.current]};
    route.style.strokeDasharray=length;
    stops.forEach((button,i)=>{
      const {x,y}=point(lengths[i]);
      button.style.left=x/12.54+'%';
      button.style.top=y/12.54+'%';
    });
    function draw(){
      const d=progress.d,p=point(d),a=point(d-2),b=point(d+2);
      const angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
      car.setAttribute('transform','translate('+p.x+' '+p.y+') rotate('+angle+')');
      route.style.strokeDashoffset=length-d;
    }
    let top,travel,frame;
    function show(i,immediate=false){
      if(!immediate&&selected.current===i)return;
      selected.current=i;
      setIndex(i);
      gsap.killTweensOf(progress);
      if(paused||immediate){progress.d=lengths[i];draw()}
      else gsap.to(progress,{d:lengths[i],duration:.92,ease:'power2.inOut',onUpdate:draw});
    }
    function update(){
      frame=null;
      if(!travel)return;
      const value=(window.scrollY-top)/travel;
      show(Math.max(0,Math.min(last,Math.floor(value*(last+1)))));
    }
    function scroll(){if(!frame)frame=requestAnimationFrame(update)}
    function measure(){
      top=el.getBoundingClientRect().top+window.scrollY;
      travel=Math.max(0,el.offsetHeight-scene.offsetHeight);
      if(travel)update();
    }
    navigate.current=i=>{
      if(i<0||i>last)return;
      if(travel)window.scrollTo({top:top+travel*(i+.5)/(last+1),behavior:'instant'});
      show(i);
      cue('slide');
    };
    draw();
    measure();
    const observer=new ResizeObserver(measure);
    observer.observe(el);observer.observe(scene);
    window.addEventListener('scroll',scroll,{passive:true});
    window.addEventListener('resize',measure);
    return ()=>{
      observer.disconnect();cancelAnimationFrame(frame);
      window.removeEventListener('scroll',scroll);
      window.removeEventListener('resize',measure);
      gsap.killTweensOf(progress);
    };
  },[paused]);
  const chapter=chapters[index];
  return <section className="journey" ref={section} id="journey" aria-label="My journey">
    <div className="road-scene">
      <div className="wide atlas">
        <div className="atlas-head"><h2>My journey<span>.</span></h2>
          <span className="road-caption">Panipat to Kurukshetra</span>
        </div>
        <div className="map-print" role="group" aria-label="Choose a stop on my journey">
          <svg viewBox="0 0 1254 1254" aria-hidden="true">
            <defs>{paths.map((d,i)=><path className="measure-road" key={i} d={d}/>)}</defs>
            <g stroke="#550416" fill="#550416" fontFamily="Caveat,cursive" fontSize="71" fontWeight="650">
              <g transform="translate(65 1080) rotate(-4)"><Paintbrush size={92} strokeWidth={1.6}/><text x="116" y="72">Panipat</text></g>
              <g transform="translate(762 1025) rotate(6)"><Gamepad2 size={105} strokeWidth={1.6}/><text x="123" y="72">Games</text></g>
              <g transform="translate(374 671) rotate(-3)"><GraduationCap size={119} strokeWidth={1.5}/><text x="132" y="77">Kurukshetra</text></g>
              <g transform="translate(162 85) rotate(-6)"><Leaf size={91} strokeWidth={1.6}/><text x="101" y="74">First model</text></g>
              <g transform="translate(708 340) rotate(5)"><SearchCode size={98} strokeWidth={1.6}/><text x="115" y="76">Research</text></g>
              <path d="M796 458q166 22 303 18M810 471q80 11 150 8M105 1175q131 -29 271 -28M121 1187l133 -21" stroke="#c42759" strokeWidth="8" fill="none" strokeLinecap="round"/>
            </g>
            <g fill="none" strokeLinecap="round">
              <path d={paths[last]} stroke="#550416" strokeWidth="47"/>
              <path d={paths[last]} stroke="#f9eeef" strokeWidth="6" strokeDasharray="22 23"/>
              <path d={paths[last]} className="road-line" stroke="#ee6790" strokeWidth="13"/>
            </g>
            <Car/>
          </svg>
          {chapters.map(({title},i)=><button key={title} data-cue className="road-pin" aria-label={'Stop '+(i+1)+', '+title} aria-pressed={i===index} onClick={()=>navigate.current(i)}>
            <span>{i+1}</span>
          </button>)}
        </div>
        <div className="road-chapter" aria-live="polite" aria-atomic="true">
          <article key={index}>
            <div className="chapter-date">{chapter.date}</div>
            <h3>{chapter.title}</h3>
            <p>{chapter.text}</p>{chapter.note&&<p>{chapter.note}</p>}
          </article>
        </div>
        <div className="road-footer">
          <div className="reel-arrows" data-cue>
            <button aria-label="Previous stop" disabled={!index} onClick={()=>navigate.current(index-1)}><ArrowLeft/></button>
            <button aria-label="Next stop" disabled={index===last} onClick={()=>navigate.current(index+1)}><ArrowRight/></button>
          </div>
          <span className="stop-count">0{index+1} / 0{chapters.length}</span>
          <a href="#sketchpad">Open Paint <ArrowUpRight size={17}/></a>
        </div>
      </div>
    </div>
  </section>
}
