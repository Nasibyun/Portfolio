import {useState} from 'react';
import {personal} from '../data/portfolio';
import DevIcon from './Skills/DevIcon';
import { SiGithub, SiLeetcode } from 'react-icons/si';
import { FaLinkedin } from 'react-icons/fa6';
import { socials } from '../data/portfolio';

const icons = { GitHub: SiGithub, LinkedIn: FaLinkedin, LeetCode: SiLeetcode };

export function SocialLinks({ labels = false }) {
  return (
    <div className="socials">
      {socials.map(({ name, url }) => {
        const Icon = icons[name];
        return (
          <a key={name} href={url} aria-label={name} title={name} target="_blank" rel="noopener noreferrer">
            <Icon aria-hidden="true" />{labels && name}
          </a>
        );
      })}
    </div>
  );
}

// The Latin name determines the box size in both states.
export function InkName({signature=false,display=false}){
  const [pinned,pin]=useState(false);
  const lettering=<>
    <span className="ink-latin">{display?<Lettering text={personal.name}/>:personal.name}</span>
    <span className="ink-chinese" aria-hidden="true">
      <span lang="zh-Hans"><i>运</i><i>气</i></span>
      <span className="ink-reading">Yùnqi</span>
    </span>
  </>;
  if(signature)return <span className="ink-name">{lettering}</span>;
  return <button type="button" className="ink-name" aria-label="Nasib, show Yunqi in Chinese" aria-pressed={pinned}
    onClick={()=>pin(!pinned)} onBlur={()=>pin(false)}
    onKeyDown={e=>{if(e.key==='Escape'){pin(false);e.currentTarget.blur()}}}>
    {lettering}
  </button>;
}

export function Mark() {
  return <a href="/" className="mark" aria-label="Nasib, home"><InkName signature/><svg viewBox="0 0 100 12" aria-hidden="true"><path d="M1 10Q44 -2 97 4Q67 4 44 11" stroke="currentColor" strokeWidth="1.8" fill="none"/></svg></a>;
}

export function Sticker({kind}){
  return <i className={'sprite sprite-'+kind} aria-hidden="true"/>;
}

export function Lettering({text}){
  return <span className="letters" aria-hidden="true">{[...text].map((c,i)=><span className="letter" key={i} style={{'--n':i}}>{c===' '?'\u00a0':c}</span>)}</span>;
}

const lines=[
  ['C++','Python','JavaScript','C','Java'],
  ['React','Next.js','HTML','CSS','Tailwind CSS'],
  ['PostgreSQL','MySQL','MongoDB','SQL'],
  ['TensorFlow','PyTorch','Keras','OpenCV'],
  ['Docker','Git','GitHub','VS Code'],
  ['FastAPI','Python','CMake','Vercel'],
  ['GitHub','React','JavaScript','Java','C++']
];

export function Tracks({compact=false}){
  return <div className="tracks" aria-hidden="true">
    {lines.slice(0,compact?2:7).map((line,i)=>
      <div className="row" key={i} style={{'--n':i}}>
        <div className="loop">{[0,1].map(j=><div key={j}>{line.map(t=><span key={t}>{t}<DevIcon name={t}/></span>)}</div>)}</div>
      </div>)}
  </div>
}

export function Footer({contact}){
  return <footer>
    {!contact&&<div className="ending frame" data-reveal>
      <div><h2>Let’s talk.</h2><p>I’m open to internships, software roles and collaborations.</p></div>
      <a href="/contact.html" className="btn light">Get in touch</a>
    </div>}
    <div className="frame base"><Mark/><SocialLinks labels/><a href="#main">Back to top</a></div>
  </footer>
}
