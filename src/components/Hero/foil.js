// All three folds share their end points. A strand sits between two cubic edges.
// The same interpolation trims the portrait just inside the front fold.
function strand([x,y,ax,ay,bx,by,cx,cy,dx,dy,u,v],s){
  return [x,y,ax+(cx-ax)*s,ay+(cy-ay)*s,bx+(dx-bx)*s,by+(dy-by)*s,u,v];
}
const curve=([x,y,a,b,c,d,u,v])=>'M'+x+' '+y+'C'+a+' '+b+' '+c+' '+d+' '+u+' '+v;
function band(fold,a,b){
  const [x,y,p,q,r,s]=strand(fold,b);
  return curve(strand(fold,a))+'C'+r+' '+s+' '+p+' '+q+' '+x+' '+y+'Z';
}

// Tilt, a travelling ripple, and the impulse from a tap all deform the paper
// independently. The portrait itself stays at its original proportions.
export function folds(t,x,y,burst){
  const a=Math.sin(t), b=Math.cos(t*1.23), c=Math.sin(t*.81+.5);
  const tip=[928+37*a+44*x+64*burst,4+21*b+25*y-54*burst];
  const left=[68+29*b+36*x-66*burst,475+65*a+42*y-44*burst];
  const right=[921+22*c+23*x+43*burst,295+59*b-44*y-93*burst];
  const tail=[21-32*c+23*x-87*burst,967+24*a-10*y+18*burst];
  return [
    [...tip,705+72*b,174+82*c,8+95*a,34-65*b,862+82*c,302+60*b,115+30*a,248+96*c,...left],
    [...left,50,259+90*c,701+65*a,554+37*b,122,904-100*b,916-60*b,598+74*a,...right],
    [...right,983+67*b,557+47*c,458+74*a,864+44*b,1138+43*c,804+48*b,396+110*c,1044+21*a,...tail]
  ];
}
export function paths(fold,front=false,split=0){
  const list=[
    band(fold,0,1),band(fold,.04,.89),band(fold,.21,.72),band(fold,.225,.344),
    band(fold,.688,.72),band(fold,.926,.976),band(fold,.99,1.012),
    band(fold,1.09+split,1.23+split),band(fold,1.12+split,1.155+split),
    band(fold,-.2-split*.6,-.14-split*.6),
    curve(strand(fold,-.32-split*.75)),curve(strand(fold,1.36+split*1.15)),
    curve(strand(fold,.036)),curve(strand(fold,.69)),curve(strand(fold,.945))
  ];
  if(front)list.push(curve(strand(fold,.53))+'L-170 1100V-120H1170V255Z');
  return list;
}
