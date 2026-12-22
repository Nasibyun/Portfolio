import {useState,useRef} from 'react';
import {Link2, X, Globe, Maximize2} from 'lucide-react';
import {SiGithub} from 'react-icons/si';
import {projects} from '../../data/portfolio';
import Terminal from './Terminal';
import RelayComparison from './RelayComparison';

const examples={
  loanflow:{
    title:'Follow a flagged field',
    intro:'An illustrative walkthrough of a contact mismatch. Choose a step to see what the reviewer gets.',
    options:[
      ['Input','Two phone numbers','The phone number on a form ends in 18. The number extracted from a document ends in 81. Both fields are present.'],
      ['Rule','Contact mismatch','The comparison finds a difference and records which fields disagree. It cannot tell whether someone mistyped a digit or extraction introduced an error.'],
      ['Review','Show both sources','The reviewer can compare the original fields and ask for clarification. The flag alone does not determine a lending decision.']
    ]},
  orders:{
    title:'Where does the order go?',
    intro:'Trace a sample order through a primary database and a read replica.',
    options:[
      ['Write','Order #42','The application inserts the order on the primary. PostgreSQL records the change in its write-ahead log.'],
      ['Replicate','Replay the change','The replica receives log records and applies the change. A read before replay catches up can return an older result.'],
      ['Read','Look up #42','Once replay has caught up, the new order appears in a lookup on the replica. Updates still go to the primary.']
    ]},
  codelens:{
    title:'A sample review',
    intro:'This Python function looks for duplicates. Switch between the original and a possible fix to compare the work each one does.',
    options:[
      ['Original','def duplicates(nums):\n    for x in nums:\n        if nums.count(x) > 1:\n            return True\n    return False','Each count scans the whole list. With all distinct values, the function does quadratic work and uses constant extra space.'],
      ['Suggested fix','def duplicates(nums):\n    seen = set()\n    for x in nums:\n        if x in seen:\n            return True\n        seen.add(x)\n    return False','For hashable values, a set brings expected time down to O(n). The tradeoff is up to O(n) extra storage.']
    ]},
  'semantic-clone-detection':{
    title:'What changed the F1 score?',
    intro:'Compare model configurations on the evaluation set. F1 combines precision and recall into a single score.',
    options:[
      ['Full model',94.2,'The full pipeline combines preprocessing, code embeddings and the Siamese comparison network.'],
      ['Text only',85.7,'Using only text reduced F1 by 8.5 percentage points in this experiment.'],
      ['No CodeBERT',82.1,'Removing the code encoder reduced F1 by 12.1 percentage points.'],
      ['No Siamese network',89.5,'Without the shared comparison network, F1 dropped by 4.7 percentage points.']
    ]},
  'crop-detector':{
    title:'From photo to prediction',
    intro:'Follow the steps a leaf image takes through the pipeline.',
    options:[
      ['Input','Leaf photo','The input is a photo of a leaf. Background clutter or uneven lighting can hide the features the network learned.'],
      ['Preparation','Image tensor','The interface resizes the input and applies the same preprocessing used during training so the network receives a consistent input.'],
      ['Classification','Predicted class','The CNN scores the known classes. Gradio displays the prediction. Validation accuracy is a dataset result, not a guarantee for an individual photo.']
    ]}
};

function Walkthrough({id}){
  const [i,select]=useState(0);
  if(id==='relay')return <RelayComparison/>;
  if(id==='myredis')return <Terminal/>;
  const {title,intro,options}=examples[id];
  const [,value,description]=options[i];
  return <div className="walkthrough">
    <h2>{title}</h2><p>{intro}</p>
    <div className="picks">{options.map(([label],j)=><button key={label} aria-pressed={i===j} onClick={()=>select(j)}>{label}</button>)}</div>
    <div className="sample" aria-live="polite">
      {typeof value==='number'?<><strong>{value}% F1</strong><div className="meter"><span style={{width:value+'%'}}/></div></>:id==='codelens'?<pre>{value}</pre>:<strong>{value}</strong>}
      <p>{description}</p>
    </div>
  </div>
}

export default function CaseStudy({index}){
  const p=projects[index],next=projects[(index+1)%projects.length];
  const [copy,setCopy]=useState('Copy link');
  const zoom=useRef();
  async function share(){
    try{await navigator.clipboard.writeText(location.href);setCopy('Copied!')}
    catch{setCopy('Copy from address bar')}
    setTimeout(()=>setCopy('Copy link'),3200);
  }
  return <article className="study" style={{'--tint':p.tint}}>
    <div className="frame">
      <div className="crumbs"><a href="/projects.html">All projects</a><button onClick={share}><Link2 size={17}/><span role="status">{copy}</span></button></div>
      <div className="study-intro">
        <div>
          <span className="category">{p.category}</span>
          <h1>{p.title}</h1>
          <p>{p.description}</p>
          <ul className="tech">{p.techStack.map(t=><li key={t}>{t}</li>)}</ul>
          <div className="inline">
            {p.id==='relay'&&<a className="btn" href={p.live} target="_blank" rel="noopener noreferrer"><Globe size={18}/>Launch Relay</a>}
            {p.github?<a className={p.id==='relay'?'source':'btn'} href={p.github} target="_blank" rel="noopener noreferrer"><SiGithub/> View source</a>:<a className="btn" href="#demo">See the walkthrough</a>}
            {p.live&&p.id!=='relay'&&<a className="source" href={p.live} target="_blank" rel="noopener noreferrer"><Globe size={18}/>Live demo</a>}
          </div>
        </div>
        <img className="artwork" src={p.cover} alt=""/>
      </div>
    </div>
    <div id="demo" className="demo" data-reveal><Walkthrough id={p.id}/></div>
    <div className="frame story">
      {!p.image?<div className="flow">
        <h2>Inside {p.title}</h2>
        {(p.flow||['Client command','TCP frame','Command parser','In-memory store']).map(name=><span key={name}>{name}</span>)}
      </div>:<><figure>
        <button className="preview" aria-label="Enlarge preview" onClick={()=>zoom.current.showModal()}>
          <img src={p.image} alt={p.alt}/><Maximize2/>
        </button>
        <figcaption>{p.caption}</figcaption>
      </figure>
      <dialog ref={zoom} aria-label={p.caption} onClick={e=>{if(e.target===zoom.current)zoom.current.close()}}>
        <button aria-label="Close preview" onClick={()=>zoom.current.close()}><X/></button>
        <img src={p.image} alt={p.alt}/>
      </dialog></>}
      <div>{p.story.map(([title,body])=><section data-reveal key={title}><h2>{title}</h2><p>{body}</p></section>)}</div>
    </div>
    <a className="next" href={'/projects/'+next.id+'.html'}>Next project <strong>{next.title}</strong></a>
  </article>
}
