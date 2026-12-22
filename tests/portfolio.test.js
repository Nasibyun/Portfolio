import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import test from 'node:test';
import {projects} from '../src/data/portfolio.js';
import {nextRound,guess} from '../src/components/searchGame.js';
import {curve,distance,frameAt,place,ribbonSize,wrap} from '../src/components/Projects/geometry.js';

test('Every project has one case page and the artwork is local',()=>{
  assert.equal(new Set(projects.map(p=>p.id)).size,7);
  for(const p of projects){
    const page=readFileSync('projects/'+p.id+'.html','utf8');
    assert.ok(page.includes('data-page="projects/'+p.id+'"'));
    for(const path of [p.cover,p.image].filter(Boolean))assert.ok(existsSync('public'+path),path);
    assert.ok(p.image||p.flow||p.id==='myredis');
  }
});
test('Every puzzle is solvable within four steps using the hint',()=>{
  for(let target=1;target<=15;target++){
    let state={...nextRound(),target};
    for(let i=0;i<4&&!state.done;i++) state=guess(state,Math.floor((state.low+state.high)/2));
    assert.equal(state.won,true);
    assert.equal(state.picks.at(-1),target);
    assert.equal(guess(state,1),state);
  }
});
test('Incorrect guesses and restarts',()=>{
  let g={...nextRound(),target:15};
  for(const key of [1,2,3,4])g=guess(g,key);
  assert.ok(g.done&&!g.won);
  assert.notEqual(nextRound(15).target,15);
});
test('Centered positions, wraparound, ring geometry and stack visibility',()=>{
  const n=projects.length;
  for(let index=-12;index<=12;index++){
    assert.equal(frameAt(index),index);
    assert.equal(wrap(index,n),wrap(index+n,n));
    for(let i=0;i<n;i++)assert.equal(wrap(index+distance(i-index,n),n),i);
    for(const [w,h] of [[320,300],[365,475],[720,680],[960,530],[1200,920]]){
      const ring=[0,.25,.5,.75].flatMap(offset=>projects.map((_,i)=>place(i,index+offset,0,n,w,h)));
      const stack=projects.map((_,i)=>place(i,index,1,n,w,h));
      assert.equal(stack.filter(p=>p.opacity>.5).length,3);
      assert.equal(stack[wrap(index,n)].y,0);
      for(const face of ring){
        const angle=face.spin*Math.PI/180, c=Math.cos(angle), s=Math.sin(angle);
        const halfW=face.scale*w/2, halfH=halfW*684/1280;
        for(const dx of [-halfW,halfW])for(const dy of [-halfH,halfH]){
          assert.ok(Math.abs(face.x+c*dx-s*dy)<=w/2);
          assert.ok(Math.abs(face.y+s*dx+c*dy)<=h/2);
        }
      }
      for(const face of stack.filter(p=>p.opacity>.5)){
        assert.ok(Math.abs(face.y)+face.scale*w*.27*Math.cos(face.tilt*Math.PI/180)<=h/2);
      }
    }
  }
});
test('Strip bends in opposite directions without clipping',()=>{
  for(const [w,h] of [[320,220],[375,285],[750,420],[1280,487],[1440,660],[1920,840]]){
    const spec=ribbonSize(w,h);
    assert.ok(curve(0,w,spec)>curve(w,w,spec));
    for(let x=0;x<=w;x++){
      const top=curve(x,w,spec);
      assert.ok(top>=0&&top+spec.height<=h);
      assert.ok(Math.abs(top+curve(w-x,w,spec)+spec.height-h)<.001);
    }
  }
});

test('Relay leads the collection and links to the published app and source',()=>{
  assert.equal(projects[0].id,'relay');
  assert.equal(projects[0].live,'https://relayconnects.vercel.app/');
  assert.equal(projects[0].github,'https://github.com/Nasibyun/Relay');
  assert.ok(existsSync('public/yunqi.woff'));
});
