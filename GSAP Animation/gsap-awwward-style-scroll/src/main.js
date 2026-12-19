import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./style.css";

gsap.registerPlugin(ScrollTrigger);
const match = gsap.matchMedia();
match.add("(prefers-reduced-motion: no-preference)", () => {
  const opening = {trigger:".landing-page", start:"top top", end:"bottom top", scrub:true};
  gsap.timeline({scrollTrigger:opening,defaults:{ease:"none"}})
    .to(".sleeve",{rotation:1,yPercent:12},0)
    .to(".title-block",{yPercent:-14},0);

  const track = document.querySelector(".image-cards-section");
  const cue = document.querySelector("#cue");
  const count = document.querySelector("#count");
  const progress = gsap.quickSetter(".meter b","scaleX");
  const reel = gsap.timeline({
    defaults:{ease:"none"},
    scrollTrigger:{
      trigger:".animation-section", start:"top top", end:()=>"+="+innerHeight*4.6,
      pin:true, scrub:true, invalidateOnRefresh:true
    },
    onUpdate(){
      const t=this.time();
      cue.textContent=t<1?"Room tone":t<2?"Light leaks":t<5.25?"Across the crowd":"Last exposure";
      const p=this.progress();
      count.textContent=String(Math.round(p*100)).padStart(2,"0")+"%";
      progress(p);
    }
  });
  reel.to(".initial-image img",{clipPath:"inset(0% 0% 0% 0%)",duration:1})
    .fromTo(".initial-image-content h2",{scale:1.35},{scale:1,duration:1},0)
    .to(".strip",{clipPath:"inset(0% 0% 0% 0%)",duration:.75,stagger:-.12},1)
    .fromTo(track,{x:()=>innerWidth},{x:()=>-track.offsetWidth,duration:3.6},1.8)
    .to(".imagereveal img",{clipPath:"inset(0% 0% 0% 0%)",duration:1.4},3.85)
    .to(".final-text-reveal-content",{x:0,duration:1.1},4.35)
    .to({}, {duration:.55});
  gsap.timeline({scrollTrigger:{trigger:".footer-page",start:"top 94%",end:"center 55%",scrub:true}})
    .from(".afterimage",{rotation:-6,yPercent:15,ease:"none"},0)
    .from(".outro h2",{y:30,ease:"none"},0);
});
