/** Set once the intro has played, so it runs once per tab and not on every visit to `/`. */
export const INTRO_SEEN_KEY = "alwerash:intro";

/**
 * Runs the intro (./SiteIntro.tsx). Inline in <head>, so the green is there on
 * the first paint and nothing waits for hydration.
 *
 * Plays only on a direct load of `/`, at the top of the page, once per tab, and
 * never for reduced motion. The letters come in with CSS (src/app/intro.css);
 * this script plays the exit once they have landed and the page is parsed.
 * Any click, key, scroll or touch ends it at once, and a timer removes it after
 * 4s whatever happens, so it can never block the page.
 */
export const INTRO_SCRIPT = `(function(){try{
var w=window,d=document,root=d.documentElement,key=${JSON.stringify(INTRO_SEEN_KEY)};
if(w.location.pathname!=="/"||w.location.hash||d.visibilityState==="hidden")return;
if(w.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
try{if(w.sessionStorage.getItem(key))return;w.sessionStorage.setItem(key,"1")}catch(e){}
root.dataset.intro="on";
var ending=false,inputs=["pointerdown","keydown","wheel","touchmove"];
function end(){clearTimeout(timer);delete root.dataset.intro;inputs.forEach(function(n){w.removeEventListener(n,skip,true)})}
function fade(ms){root.dataset.intro="out";var el=d.querySelector(".site-intro");if(!el)return end();el.animate([{opacity:1},{opacity:0}],{duration:ms,easing:"ease-out",fill:"forwards"}).onfinish=end}
function skip(){if(ending)return;ending=true;fade(120)}
var timer=setTimeout(end,4000);
inputs.forEach(function(n){w.addEventListener(n,skip,{capture:true,passive:true})});
function leave(){
if(ending)return;
var shell=Array.prototype.filter.call(d.querySelectorAll("[data-intro-shell]"),function(s){return s.getBoundingClientRect().width>0})[0];
var logo=shell&&shell.parentElement.querySelector('img[alt="Alwerash"]');
if(!logo||w.scrollY>0)return skip();
var el=d.querySelector(".site-intro"),panel=el.querySelector(".site-intro__panel"),mark=el.querySelector(".site-intro__mark");
var s=shell.getBoundingClientRect(),l=logo.getBoundingClientRect(),m=mark.getBoundingClientRect();
var W=root.clientWidth,H=w.innerHeight,time={duration:380,easing:"cubic-bezier(0.6, 0, 0.1, 1)",fill:"both"};
var copy=shell.cloneNode(true);copy.removeAttribute("class");copy.removeAttribute("data-intro-shell");
copy.setAttribute("width","100%");copy.setAttribute("height","100%");
panel.replaceChildren(copy);
panel.style.cssText="display:block;left:"+s.left+"px;top:"+s.top+"px;width:"+s.width+"px;height:"+s.height+"px";
var ix=s.width*0.06,iy=s.height*0.13,sx=W/(s.width-2*ix),sy=H/(s.height-2*iy);
panel.animate([{transform:"translate("+(-s.left-ix*sx)+"px,"+(-s.top-iy*sy)+"px) scale("+sx+","+sy+")"},{transform:"none"}],time);
el.dataset.leaving="";
var k=Math.min(l.width/677,l.height/298),at=parseFloat(getComputedStyle(logo).objectPosition);
if(isNaN(at))at=50;
var x=l.left+(l.width-677*k)*at/100-m.left,y=l.top+(l.height-298*k)/2-m.top;
mark.animate([{transform:"none"},{transform:"translate("+x+"px,"+y+"px) scale("+677*k/m.width+")"}],time).onfinish=function(){if(!ending){ending=true;fade(140)}};
}
function ready(){
var glyphs=d.querySelectorAll(".site-intro__glyph"),runs=[];
if(!glyphs.length)return end();
glyphs.forEach(function(g){g.getAnimations().forEach(function(a){runs.push(a.finished)})});
Promise.all(runs).then(leave).catch(end);
}
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",ready);else ready();
}catch(e){delete document.documentElement.dataset.intro}})();`;
