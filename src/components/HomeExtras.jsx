import {Motion} from '../motion';
import {useState,useContext} from 'react';
import {ArrowUpRight,ArrowRight,ArrowLeft,RefreshCw,Lightbulb} from 'lucide-react';
import {SiLeetcode} from 'react-icons/si';
import {socials} from '../data/portfolio';
import {nextRound,guess} from './searchGame';
import {cue} from '../audio';

function BinaryGame(){
  const paused=useContext(Motion);
  function tilt(event){
    if(paused)return;
    const panel=event.currentTarget;
    const bounds=panel.getBoundingClientRect();
    const x=Math.max(-1,Math.min(1,2*(event.clientX-bounds.left)/bounds.width-1));
    const y=Math.max(-1,Math.min(1,2*(event.clientY-bounds.top)/bounds.height-1));
    panel.style.setProperty('--pitch',(-y*4.3)+'deg');
    panel.style.setProperty('--yaw',(x*5.5)+'deg');
    panel.style.setProperty('--light-x',(50+42*x)+'%');
    panel.style.setProperty('--light-y',(50+42*y)+'%');
    panel.classList.add('tilting');
  }
  function reset(event){
    const panel=event.currentTarget;
    panel.classList.remove('tilting');
    panel.style.removeProperty('--pitch');
    panel.style.removeProperty('--yaw');
  }
  const [game,play]=useState(()=>nextRound());
  const [hint,setHint]=useState(false);
  const mid=Math.floor((game.low+game.high)/2);
  function move(key){
    const next=guess(game,key);
    play(next);
    setHint(false);
    cue(next.won?'flip':next.done?'back':'tap');
  }
  return <section className="practice">
    <div className="frame">
      <div className="practice-copy" data-reveal>
        <span className="handwritten">My LeetCode habit</span>
        <h2>700+ problems<br/> <em>solved.</em></h2>
        <p>One idea I keep coming back to is binary search. Every guess can cut the possibilities in half.</p>
        <p>Try it here. I’ve hidden a number from 1 to 15. Can you find it in four guesses?</p>
        <div className="inline">
          <a className="btn" href={socials[2].url} target="_blank" rel="noreferrer"><SiLeetcode/> LeetCode <ArrowUpRight size={18}/></a>
          <a className="index-link" href="/skills.html">My skills <ArrowRight size={17}/></a>
        </div>
      </div>
      <div className="machine-bounds" data-reveal onPointerMove={tilt} onPointerDown={tilt}
        onPointerLeave={reset} onPointerCancel={reset} onPointerUp={e=>{if(e.pointerType!=='mouse')reset(e)}}>
        <div className="machine">
        <div className="machine-top"><h3>Find the number</h3>
          <div aria-label={game.picks.length+' guesses used out of 4'} role="img">{[0,1,2,3].map(i=><i key={i} className={game.picks.length>i?'used':''}/>)}</div>
        </div>
        <div className="readout" role="status">
          <span>{game.done?game.won?'Found it':'Out of guesses':'Guess '+(game.picks.length+1)+' / 4'}</span>
          <strong>{hint?'Try '+mid+', the middle of '+game.low+' to '+game.high+'.':game.message}</strong>
        </div>
        <div className="keybank" data-cue>
          {Array.from({length:15},(_,i)=>i+1).map(key=>{
            const hit=game.done&&key===game.target;
            return <button key={key} disabled={game.done||key<game.low||key>game.high}
              className={hit?'hit':hint&&key===mid?'hinted':game.picks.includes(key)?'picked':''}
              onClick={()=>move(key)}>{key}</button>
          })}
        </div>
        <div className="machine-foot">
          <button aria-pressed={hint} disabled={game.done} onClick={()=>setHint(!hint)}><Lightbulb size={17}/>{hint?'Hide hint':'Hint'}</button>
          <button onClick={()=>{play(nextRound(game.target));setHint(false)}}><RefreshCw size={16}/>{game.done?'Play again':'New number'}</button>
        </div>
        </div>
      </div>
    </div>
  </section>
}

const hobbies=[
  ['Sketching','My first sketchbook was MS Paint. I’ve put a little version of it on my About page. You can draw on it, erase it or take your picture home.'],
  ['Cooking','I like the part of cooking where I get to taste something, change one small thing and try it again.'],
  ['Languages','I like picking up words in new languages. Even learning how to say hello gives me a new way to start a conversation.']
];
function Offline(){
  const [current,select]=useState(0);
  function change(dir){
    cue('slide');
    select(c=>(c+dir+3)%3);
  }
  return <section className="offline">
    <div className="frame">
      <div className="photos" data-cue data-reveal>
        {hobbies.map(([title],i)=>{
          const dir=(i-current+4)%3-1;
          return <button key={title} className="instant" aria-label={'Show '+title} aria-pressed={dir===0}
            style={{'--panel':i,'--side':dir,'--away':Math.abs(dir)}} onClick={()=>change(dir||1)}>
            <span/>{title}
          </button>
        })}
      </div>
      <div className="offline-copy" data-reveal>
        <span className="handwritten">A little more about me</span>
        <h2>Off screen.</h2>
        <div className="caption-copy" key={current} aria-live="polite">
          <h3>{hobbies[current][0]}</h3>
          <p>{hobbies[current][1]}</p>
        </div>
        <div className="inline">
          <div className="reel-arrows" data-cue>
            <button onClick={()=>change(-1)} aria-label="Previous interest"><ArrowLeft/></button>
            <button onClick={()=>change(1)} aria-label="Next interest"><ArrowRight/></button>
          </div>
          <a className="index-link" href={current===0?"/about.html#sketchpad":"/about.html"}>{current===0?'Try my sketchpad':'Read my story'} <ArrowUpRight size={18}/></a>
        </div>
      </div>
    </div>
  </section>
}
export default function HomeExtras(){
  return <><BinaryGame/><Offline/></>
}
