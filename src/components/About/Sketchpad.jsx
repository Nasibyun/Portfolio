import {useLayoutEffect,useRef,useState} from 'react';
import {Pencil,Eraser,Undo2,Redo2,RotateCcw,Download,Trash2,Paintbrush} from 'lucide-react';

const art=[
  'M24 267 Q85 251 127 259 T230 257 Q272 255 307 270 Q358 266 405 268 T535 258',
  'M30 199 L110 119 L151 155 L219 68 L321 189 L393 119 L525 225',
  'M38 216 L110 121 L151 156 M120 193 L220 70 L294 170 M326 184 L392 118 L484 216',
  'M81 150 L101 144 L110 150 L120 139 L131 141 M176 125 L202 116 L210 125 L225 103 L244 115 L251 108 M364 150 L383 142 L398 157 L406 144 L432 151',
  'M192 260 L192 208 L250 165 L302 203 L302 264 M176 217 L248 160 L323 216 M250 164 L329 166 L387 215 L321 215 M374 216 L374 266 M282 165 L282 143 L299 143 L299 165 M329 166 L385 213',
  'M223 257 V221 H253 V258 M243 240 h2 M327 227 L353 227 V251 H327 Z M339 228 V250 M327 239 H352 M233 201 h18 V189 h-18 Z',
  'M127 257 L126 226 L100 227 L117 205 L106 204 L127 170 L146 205 L137 204 L156 228 L132 227 L133 257 M438 265 L440 220 L409 222 L425 196 L414 195 L443 152 L468 192 L456 192 L478 218 L448 220 L447 264',
  'M55 253 l4 -7 l6 8 l4 -11 M164 257 l6 -10 l5 11 M464 265 l9 -11 l3 10 M397 274 l6 -7 l4 7 M84 300 l5 -8 l4 8 M471 304 l5 -12 l6 10',
  'M227 261 Q239 275 310 278 T261 319 M250 260 Q278 267 354 274 T374 321',
  'M310 94 a29 29 0 1 1 1 0 M310 21 v-11 M344 32 l10 -8 M353 63 h12 M336 102 l7 9 M268 62 h-12 M279 30 l-9 -10',
  'M86 80 q-10 -13 -21 -10 q19 -6 23 9 q4 -14 22 -13 Q94 69 86 80 M132 65 q-2 -9 -14 -12 q13 1 14 10 q5 -11 17 -10 Q138 56 132 65',
  'M366 91 q-7 -14 16 -17 q1 -22 27 -17 q17 -25 34 -3 q21 -2 22 22 Q494 71 485 90 Z'
];
function paint(canvas,lines){
  const ctx=canvas.getContext('2d');
  ctx.setTransform(2,0,0,2,0,0);
  ctx.fillStyle='#fffdfd';ctx.fillRect(0,0,560,342);
  ctx.lineCap='round';ctx.lineJoin='round';
  for(const line of lines){
    ctx.strokeStyle=line.color;ctx.lineWidth=line.width;
    ctx.stroke(line.path);
  }
}
const palette={
  Merlot:'#2c0107',Burgundy:'#550416',Crimson:'#c42759',Graphite:'#797878',Nickel:'#ababab',Steel:'#c3c3c3',Silver:'#d8d6d7',
  Teal:'#104746',Orange:'#da521c',Gold:'#e89b12',Blue:'#2364ac',Green:'#198255',Violet:'#7a45b8'
};
const paints=['Green','Blue','Teal','Blue','Orange','Teal','Green','Green','Blue','Gold','Teal','Blue'];
const original=()=>art.map((d,i)=>({path:new Path2D(d),color:palette[paints[i]],width:2.7}));
export default function Sketchpad(){
  const canvas=useRef(),lines=useRef([]),current=useRef();
  const [color,setColor]=useState('Burgundy');
  const [tool,choose]=useState('Pencil');
  const [size,changeSize]=useState(2.8);
  const history=useRef({past:[],future:[]});
  const [enabled,enable]=useState({undo:false,redo:false,clear:true});
  function commit(){
    const stack=history.current;
    stack.past.push(lines.current);
    if(stack.past.length>100)stack.past.shift();
    stack.future=[];
    current.current=null;
  }
  function back(redo=false){
    const {past,future}=history.current;
    const [from,to]=redo?[future,past]:[past,future];
    if(!from.length)return;
    current.current=null;
    to.push(lines.current);
    lines.current=from.pop();
    redraw();
  }
  function replace(next){
    commit();lines.current=next;choose('Pencil');redraw();
  }
  function shortcut(e){
    if(!e.ctrlKey&&!e.metaKey)return;
    const key=e.key.toLowerCase();
    if(key==='z'||key==='y'){
      e.preventDefault();back(e.shiftKey||key==='y');
    }
  }
  function redraw(){
    paint(canvas.current,lines.current);
    const stack=history.current;
    enable({undo:!!stack.past.length,redo:!!stack.future.length,clear:!!lines.current.length});
  }
  useLayoutEffect(()=>{
    lines.current=original();
    paint(canvas.current,lines.current);
  },[]);
  function point(e){
    const b=canvas.current.getBoundingClientRect();
    return [(e.clientX-b.x)*560/b.width,(e.clientY-b.y)*342/b.height];
  }
  function down(e){
    if(!e.isPrimary||e.button!==0)return;
    e.currentTarget.focus({preventScroll:true});
    e.currentTarget.setPointerCapture(e.pointerId);
    const [x,y]=point(e);
    const path=new Path2D();
    path.moveTo(x,y);path.lineTo(x+.01,y);
    commit();
    current.current={path,color:tool==='Pencil'?palette[color]:'#fffdfd',width:tool==='Pencil'?size:size*2+12};
    lines.current=[...lines.current,current.current];
    redraw();
  }
  function move(e){
    if(!current.current||!e.isPrimary)return;
    current.current.path.lineTo(...point(e));
    paint(canvas.current,lines.current);
  }
  function save(){
    const link=document.createElement('a');
    link.download='sketch.png';link.href=canvas.current.toDataURL();link.click();
  }
  return <div className="pad" onKeyDown={shortcut}>
    <div className="pad-title"><Paintbrush size={18}/>Untitled – Paint<button title="Save sketch" aria-label="Save sketch" onClick={save}><Download size={17}/> Save PNG</button></div>
    <div className="tools">
      {[[Pencil,'Pencil'],[Eraser,'Eraser']].map(([Icon,label])=><button title={label} aria-label={label} aria-pressed={tool===label} key={label} onClick={()=>choose(label)}><Icon/></button>)}
      <button title="Undo" aria-label="Undo" disabled={!enabled.undo} onClick={()=>back()}><Undo2/></button>
      <button title="Redo" aria-label="Redo" disabled={!enabled.redo} onClick={()=>back(true)}><Redo2/></button>
      <button title="Clear canvas" aria-label="Clear canvas" disabled={!enabled.clear} onClick={()=>replace([])}><Trash2/></button>
      <button title="Restore drawing" aria-label="Restore drawing" onClick={()=>replace(original())}><RotateCcw/></button>
    </div>
    <canvas ref={canvas} tabIndex={0} width="1120" height="684" aria-label="Sketchpad with a house, hills and sun. Draw with your mouse or finger." onPointerDown={down} onPointerMove={move} onLostPointerCapture={()=>current.current=null}/>
    <div className="pad-foot"><div className="paints" role="group" aria-label="Pencil colors">
      {Object.entries(palette).map(([name,hex])=><button key={name} aria-pressed={color===name&&tool==='Pencil'} aria-label={name} title={name} style={{background:hex}} onClick={()=>{setColor(name);choose('Pencil')}}/>)}
    </div>
    <div className="brush-sizes" role="group" aria-label="Stroke width">
      {[2.8,6,12].map((value,i)=><button key={value} aria-label={['Fine','Medium','Bold'][i]+' stroke'} title={['Fine','Medium','Bold'][i]} aria-pressed={size===value} onClick={()=>changeSize(value)}><i style={{width:value+3,height:value+3}}/></button>)}
    </div></div>
  </div>
}
