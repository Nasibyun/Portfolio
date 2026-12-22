import {projects} from '../../data/portfolio';
import {curve,ribbonSize,wrap} from './geometry';

const design={
  relay:['#2c0107',['RELAY']],
  myredis:['#550416',['MYREDIS']],
  codelens:['#2c0107',['CODELENS']],
  'semantic-clone-detection':['#550416',['SEMANTIC','CLONE DETECTION']],
  'crop-detector':['#2c0107',['CROP DISEASE','DETECTOR']],
  loanflow:['#550416',['LOANFLOW']],
  orders:['#2c0107',['ORDERS DB']]
};

// Typeset the covers once at high resolution, so the type bends with the art.
function prepare(p,i){
  const canvas=document.createElement('canvas');
  canvas.width=1280;
  canvas.height=684;
  const ctx=canvas.getContext('2d');
  const accent='#d8d6d7';
  const [ink,lines]=design[p.id];
  const image=new Image();
  function draw(){
    ctx.fillStyle=ink;
    ctx.fillRect(0,0,1280,684);
    if(image.naturalWidth)ctx.drawImage(image,304,0,1094,684);
    const gradient=ctx.createLinearGradient(300,0,850,0);
    gradient.addColorStop(0,ink);
    gradient.addColorStop(.35,ink+'e9');
    gradient.addColorStop(.71,ink+'65');
    gradient.addColorStop(1,ink+'00');
    ctx.fillStyle=gradient;
    ctx.fillRect(0,0,1280,684);
    ctx.fillStyle="#c42759";
    ctx.fillRect(55,93,76,7);
    ctx.fillStyle=accent;
    ctx.font='600 27px Outfit, sans-serif';
    ctx.fillText(String(i+1).padStart(2,'0')+'   /   '+p.category.toUpperCase(),55,72);
    ctx.fillStyle='#fffafb';
    const size=lines.length===1?144:98;
    ctx.font='400 '+size+'px Anton, sans-serif';
    lines.forEach((title,j)=>ctx.fillText(title,50,lines.length===1?399:329+j*109,510));
    ctx.fillStyle=accent;
    ctx.font='500 28px Outfit, sans-serif';
    ctx.fillText(p.techStack.slice(0,3).join('   ·   '),55,624,645);
  }
  draw();
  image.src=p.cover;
  const ready=Promise.allSettled([image.decode(),document.fonts.load('400 144px Anton'),document.fonts.load('600 27px Outfit')]).then(draw);
  return {canvas,ready};
}
let collection;
export function posters(){
  if(!collection)collection=projects.map(prepare);
  return collection;
}

export function paintRibbon(canvas,position){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const ratio=Math.min(2,window.devicePixelRatio,2850/w);
  const width=Math.round(w*ratio),height=Math.round(h*ratio);
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  ctx.resetTransform();
  ctx.clearRect(0,0,width,height);
  const size=ribbonSize(w,h);
  const covers=posters();
  const pw=Math.round(size.width*ratio);
  const ph=size.height*ratio;
  for(let index=Math.floor(position)-1;index<=Math.ceil(position)+1;index++){
    const x=Math.round(width/2+(index-position)*size.pitch*ratio-pw/2);
    if(x>=width||x+pw<=0)continue;
    const img=covers[wrap(index,projects.length)].canvas;
    // Follow the curve with adjoining parallelograms, keeping the run of
    // pixels in the center as one image and the slopes free of stair steps.
    const left=Math.round(width/2-pw*.455),right=width-left;
    for(let u=Math.max(0,-x);u<Math.min(pw,width-x);){
      const px=x+u;
      const stride=px>=left&&px<right?right-px:5;
      const span=Math.min(stride,pw-u);
      const y1=curve(px/ratio,w,size)*ratio;
      const y2=curve((px+span)/ratio,w,size)*ratio;
      ctx.setTransform(1,(y2-y1)/span,0,1,px,y1);
      ctx.drawImage(img,u/pw*img.width,0,span/pw*img.width,img.height,0,0,span,ph);
      u+=span;
    }
  }
}
