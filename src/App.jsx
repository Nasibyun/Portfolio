import {useLayoutEffect, useState} from 'react';
import Navbar from './components/Navigation/Navbar';
import Hero from './components/Hero/HeroSection';
import HomeExtras from './components/HomeExtras';
import Gallery from './components/Projects/ProjectsSection';
import ProjectIndex from './components/Projects/ProjectIndex';
import CaseStudy from './components/Projects/CaseStudy';
import About from './components/About/AboutSection';
import Skills from './components/Skills/SkillsSection';
import Contact from './components/Contact/ContactSection';
import {Footer} from './components/Shared';
import {projects} from './data/portfolio';
import {gsap, ScrollTrigger, Motion} from './motion';

const page=document.body.dataset.page;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const oldPath=location.hash.substring(1);
if (page==='index') {
  if(['about','skills','contact','projects'].includes(oldPath) || projects.some(p=>'projects/'+p.id===oldPath)) {
    location.replace('/'+oldPath+'.html');
  }
}
function getPaused(){
  try {return (localStorage.getItem('motion')??String(reduced.matches))==='true'}
  catch {return reduced.matches}
}

export default function App(){
  const [paused,setPaused]=useState(getPaused);
  useLayoutEffect(()=>{
    const change=()=>setPaused(reduced.matches);
    const restore=()=>{setPaused(getPaused());ScrollTrigger.refresh()};
    reduced.addEventListener('change',change);
    window.addEventListener('pageshow',restore);
    return ()=>{
      reduced.removeEventListener('change',change);
      window.removeEventListener('pageshow',restore);
    };
  },[]);
  useLayoutEffect(()=>{
    document.documentElement.classList.toggle('still',paused);
    if (paused) return;
    const ctx=gsap.context(()=>{
      document.querySelectorAll('[data-reveal]').forEach(el=>{
        gsap.from(el,{y:42,opacity:0,duration:.72,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 98%',once:true}});
      });
    });
    document.fonts.ready.then(()=>ScrollTrigger.refresh());
    return ()=>ctx.revert();
  },[paused]);
  function toggleMotion(){
    setPaused(!paused);
    try{localStorage.setItem('motion',String(!paused))}catch{ /* private browsing */ }
  }
  const study=projects.findIndex(p=>page==='projects/'+p.id);
  return <Motion.Provider value={paused}>
    <a className="skip" href="#main">Skip to content</a>
    <Navbar active={page.split('/')[0]} paused={paused} toggleMotion={toggleMotion}/>
    <main id="main">
      {page==='index'&&<><Hero/><Gallery paused={paused}/><HomeExtras/></>}
      {page==='projects'&&<ProjectIndex/>}
      {study!==-1&&<CaseStudy index={study}/>}
      {page==='skills'&&<Skills/>}
      {page==='about'&&<About/>}
      {page==='contact'&&<Contact/>}
    </main>
    <Footer contact={page==='contact'}/>
  </Motion.Provider>
}
