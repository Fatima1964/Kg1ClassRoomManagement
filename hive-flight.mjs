// The AniDoodle clock drives both the illustrated trail and each student's 3D bee.
import { HZ, stateAt, clip, ease, lerp } from './vendor/anidoodle/input.mjs';

const flightTime=294;
const timeline={springs:{}};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');

function flightPoint(start,end,t,lane){
  const span=end.x-start.x;
  const arc=Math.min(68,Math.max(21,Math.abs(span)*.19));
  // The lead bee circles once around a fixed point on its way across the meadow.
  let along=t,loopX=0,loopY=0;
  if(lane===0){
    const entry=.30,exit=.62;
    if(t<entry)along=.39*t/entry;
    else if(t>exit)along=.39+.61*(t-exit)/(1-exit);
    else{
      along=.39;
      const angle=2*Math.PI*(t-entry)/(exit-entry);
      const radius=Math.min(49,Math.abs(span)*.13);
      loopX=radius*Math.sin(angle);
      loopY=radius*.72*(Math.cos(angle)-1);
    }
  }
  const x=lerp(start.x,end.x,along)+loopX+Math.sin(along*2*Math.PI)*Math.min(42,Math.abs(span)*.16);
  const y=lerp(start.y,end.y,along)+loopY-arc*Math.sin(along*Math.PI)+
    (lane%2?1:-1)*arc*.64*Math.sin(along*2*Math.PI);
  return {x,y};
}

function drawTrail(ctx,start,end,first,last,lane,alpha){
  if(last<=first||alpha<=0)return;
  ctx.save();ctx.globalAlpha=alpha;ctx.lineCap='round';ctx.beginPath();
  const steps=Math.ceil((last-first)*65);
  for(let i=0;i<=steps;i++){
    const {x,y}=flightPoint(start,end,lerp(first,last,i/steps),lane);
    if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);
  }
  ctx.setLineDash([4,9]);ctx.lineWidth=4.5;ctx.strokeStyle='#fff4c3';ctx.stroke();
  ctx.lineWidth=2.3;ctx.strokeStyle='#946016';ctx.stroke();ctx.restore();
}

class HiveFlight extends HTMLElement {
  connectedCallback(){
    this.canvas=document.createElement('canvas');this.append(this.canvas);
    this.ctx=this.canvas.getContext('2d');
    if(!this.ctx)return;
    this.sprites=Array.from(this.parentElement.querySelectorAll('.flight .buddy-size'));
    this.measure();
    this.resize=new ResizeObserver(()=>{
      if(this.width===this.clientWidth&&this.height===this.clientHeight)return;
      this.stop();this.measure();this.rest();
    });
    this.resize.observe(this);
    this.settle=()=>{this.stop();this.rest();};
    this.onVisibility=()=>{if(document.hidden)this.settle();};
    document.addEventListener('visibilitychange',this.onVisibility);
    reduced.addEventListener('change',this.settle);
    if(this.hasAttribute('autoplay'))this.play();else this.rest();
  }
  disconnectedCallback(){
    this.stop();this.resize?.disconnect();
    document.removeEventListener('visibilitychange',this.onVisibility);
    reduced.removeEventListener('change',this.settle);
    this.canvas?.remove();
  }
  stop(){
    cancelAnimationFrame(this.raf);
    this.sprites?.forEach(sprite=>sprite.style.removeProperty('transform'));
  }
  measure(){
    const rect=this.getBoundingClientRect();
    this.width=this.clientWidth;this.height=this.clientHeight;
    const dpr=Math.min(devicePixelRatio||1,2);
    this.canvas.width=Math.max(1,Math.round(rect.width*dpr));
    this.canvas.height=Math.max(1,Math.round(rect.height*dpr));
    this.ctx.setTransform(dpr,0,0,dpr,0,0);
    // Match the hive opening in the 1600 × 680 meadow artwork at any crop.
    const cover=Math.max(rect.width/1600,rect.height/680);
    const cropX=parseFloat(getComputedStyle(this.parentElement).backgroundPositionX)||0;
    this.start={x:280*cover+(rect.width-1600*cover)*cropX/100,y:385*cover+(rect.height-680*cover)/2};
    this.ends=this.sprites.map(sprite=>{
      const r=sprite.getBoundingClientRect();
      return {x:r.left-rect.left+r.width/2,y:r.top-rect.top+r.height/2};
    });
  }
  rest(){
    if(!this.ctx)return;
    this.ctx.clearRect(0,0,this.width+1,this.height+1);
    if(this.ends[0])drawTrail(this.ctx,this.start,this.ends[0],.06,.91,0,.72);
  }
  play(){
    this.stop();this.measure();
    if(reduced.matches||document.hidden||!this.sprites.length){this.rest();return;}
    const events=[{tick:0,type:'state',value:'flight'}];
    const startTime=performance.now();
    const draw=now=>{
      const tick=Math.max(0,Math.floor((now-startTime)*HZ/1000));
      const frame=clip(stateAt(tick,events,timeline),'state:flight',flightTime);
      if(!frame){this.settle();return;}
      this.ctx.clearRect(0,0,this.width+1,this.height+1);
      this.sprites.forEach((sprite,i)=>{
        const delay=this.sprites.length===1?0:i/(this.sprites.length-1)*.29;
        const p=ease((frame.u-delay)/.69),end=this.ends[i];
        const pos=flightPoint(this.start,end,p,i);
        const dx=pos.x-end.x,dy=pos.y-end.y;
        const bank=Math.sin(p*2*Math.PI)*(i%2?15:-15);
        sprite.style.transform='translate('+dx+'px,'+dy+'px) rotate('+bank+'deg) scale('+(.28+.72*ease(p/.70))+')';
        if(i===0)drawTrail(this.ctx,this.start,end,.025,Math.min(p,.91),i,.82);
        else if(i<=2)drawTrail(this.ctx,this.start,end,Math.max(0,p-.27),p,i,.82*(1-ease((p-.82)/.18)));
      });
      this.raf=requestAnimationFrame(draw);
    };
    draw(startTime);
  }
}
customElements.define('hive-flight',HiveFlight);
