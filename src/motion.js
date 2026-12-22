import {createContext} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {Flip} from 'gsap/Flip';
gsap.registerPlugin(ScrollTrigger,Flip);
gsap.ticker.lagSmoothing(1000,200);
ScrollTrigger.config({ignoreMobileResize:true});
export const Motion=createContext(false);
export {gsap,ScrollTrigger,Flip};
