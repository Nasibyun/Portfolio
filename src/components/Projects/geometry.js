export const clamp=x=>Math.max(0,Math.min(1,x));
export function smooth(x){
  const t=clamp(x);
  return t*t*(3-2*t);
}
export const wrap=(i,n)=>((i%n)+n)%n;
export const distance=(i,n)=>wrap(i+n/2,n)-n/2;
export function frameAt(position){
  const base=Math.floor(position);
  return base+smooth((position-base-.18)/.64);
}

// The center panel is flat. The two sides turn in opposite directions.
export function ribbonSize(w,h){
  const width=w*(w<660 ? .755 : w<1000 ? .57 : .468);
  const height=Math.min(width*(w<660 ? .6 : .535),h*.72);
  return {width,height,pitch:width+w*.009,rise:(h-height)/2-2};
}
export function curve(x,w,size){
  const fraction=Math.abs(x/w-.5);
  const straight=size.width/w*.455;
  return size.rise*(1-Math.sign(x-w/2)*smooth((fraction-straight)/(.5-straight)))+2;
}

// At zero the covers form a ring with a gap at each corner. At one
// they run up a cylinder, with just the nearest three faces visible.
export function place(i,position,fold,n,w,h){
  const d=distance(i-position,n);
  const angle=(i-position)*360/n;
  const a=angle*Math.PI/180;
  // Fit the poster at the inner edge of each sector, accounting for its height.
  const tangent=Math.tan(Math.PI/n);
  const ratio=1.91*tangent/(1+tangent*684/1280);
  const radius=Math.min(w,h)*.49/Math.hypot(1+ratio*342/1280,ratio/2);
  const width=radius*ratio;
  const cardWidth=Math.min(w*.86,h*.84);
  const depth=1-smooth(Math.abs(d)*.55);
  const y=Math.max(-1.7,Math.min(d,1.7))*Math.min(h*.365,cardWidth*.49);
  const turn=d*360/n;
  return {
    x:Math.sin(a)*radius*(1-fold),
    y:-Math.cos(a)*radius*(1-fold)+y*fold,
    tilt:smooth(Math.abs(d))*Math.sign(d)*-61*fold,
    spin:angle-turn*fold,
    scale:(width*(1-fold)+cardWidth*(.55+.45*depth)*fold)/w,
    opacity:1-fold*smooth((Math.abs(d)-1.05)/.7),
    layer:Math.round(100-Math.abs(d)*25)
  };
}
