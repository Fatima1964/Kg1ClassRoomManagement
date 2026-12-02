// Garden scenes use AniDoodle's event timeline. Artwork and classroom records stay in the app.
import { HZ, stateAt, clip, ease, lerp } from './vendor/anidoodle/input.mjs';

const lengths = { trail:150, growth:135, gift:105, points:95, loud:78, calm:85 };
const input = { springs:{ grow:{omega:0.11, zeta:0.86, target:d=>d.state==='growth'?1:0} } };
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

function star(ctx,x,y,size){
  ctx.beginPath();
  for(let i=0;i<8;i++){
    const angle=i*Math.PI/4-Math.PI/2, radius=i%2?size*.33:size;
    const px=x+radius*Math.cos(angle), py=y+radius*Math.sin(angle);
    if(i)ctx.lineTo(px,py);else ctx.moveTo(px,py);
  }
  ctx.closePath();ctx.fill();
}
function drop(ctx,x,y,size){
  ctx.save();ctx.translate(x,y);ctx.scale(size,size);ctx.beginPath();
  ctx.moveTo(0,-1);ctx.bezierCurveTo(-.18,-.6,-.77,-.04,-.7,.35);
  ctx.bezierCurveTo(-.57,1.26,.67,1.16,.7,.34);ctx.bezierCurveTo(.7,-.08,.24,-.64,0,-1);
  ctx.fill();ctx.stroke();ctx.restore();
}
function heart(ctx,x,y,size){
  ctx.save();ctx.translate(x,y);ctx.scale(size,size);ctx.beginPath();ctx.moveTo(0,1);
  ctx.bezierCurveTo(-2,-.35,-.85,-1.65,0,-.64);ctx.bezierCurveTo(.85,-1.65,2,-.35,0,1);
  ctx.fill();ctx.restore();
}
function trail(ctx,u){
  // One loop in the bee's flight path, traced from the large bee towards the garden.
  const point=t=>[285-262*t+32*Math.sin(t*Math.PI*3),65+39*Math.sin(t*Math.PI*3)-15*t];
  const head=ease(u/.74);
  ctx.globalAlpha=ease(u/.08)*(1-ease((u-.75)/.25));
  ctx.strokeStyle='#846328';ctx.fillStyle='#fff5ba';ctx.lineWidth=2.3;
  ctx.setLineDash([4,7]);ctx.lineCap='round';ctx.beginPath();
  const steps=Math.ceil(head*90);
  for(let i=0;i<=steps;i++){
    const [x,y]=point(Math.min(head,i/90));if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);
  }
  ctx.stroke();ctx.setLineDash([]);
  const [x,y]=point(head);ctx.shadowBlur=5;ctx.shadowColor='#d59a27';star(ctx,x,y,6.5);
}
function grow(ctx,u){
  // Water reaches the roots before the pollen appears.
  for(let i=0;i<5;i++){
    const p=(u-i*.045)/.38;
    if(p<=0||p>=1)continue;
    ctx.globalAlpha=Math.sin(p*Math.PI)*.94;
    ctx.fillStyle='#8bcfdd';ctx.strokeStyle='#528e9c';ctx.lineWidth=.13;
    drop(ctx,lerp(222+i*4,165+i*3,p),lerp(18,114,p*p),4);
  }
  for(let i=0;i<9;i++){
    const p=(u-.38-i*.025)/.39;
    if(p<=0||p>=1)continue;
    const a=Math.PI+(i+1)*Math.PI/10, r=42+24*ease(p);
    ctx.globalAlpha=Math.sin(p*Math.PI);
    ctx.fillStyle=i%2?'#df9b2a':'#fff0a3';star(ctx,150+Math.cos(a)*r,78+Math.sin(a)*r,3.5+2*Math.sin(p*Math.PI));
  }
}
function gift(ctx,u){
  for(let i=0;i<6;i++){
    const p=(u-(i%3)*.12)/.68;
    if(p<=0||p>=1)continue;
    const side=i%2?1:-1, rise=ease(p);
    ctx.globalAlpha=Math.sin(p*Math.PI);
    ctx.fillStyle=['#f28d79','#e8a532','#e57671'][i%3];
    const x=150+side*(50+(i%3)*9+rise*15), y=113-72*rise-(i%3)*8;
    if(i%3===1)star(ctx,x,y,6);else heart(ctx,x,y,4.8+2*p);
  }
}
function honey(ctx,u,count){
  for(let i=0;i<count;i++){
    const p=(u-i*.055)/.72;if(p<=0||p>=1)continue;
    const along=count===1?0:i/(count-1)-.5;
    const x=150+along*(68+34*ease(p)),y=92-60*ease(p)+15*along*along;
    ctx.globalAlpha=Math.sin(p*Math.PI);ctx.fillStyle='#f5b62d';ctx.strokeStyle='#ae741d';ctx.lineWidth=.16;
    drop(ctx,x,y,6.5);
  }
}
function quiet(ctx,u,loud){
  for(let i=0;i<2;i++){
    const p=(u-i*.16)/.82;if(p<=0||p>=1)continue;
    const radius=loud?64+16*ease(p):80-16*ease(p);
    ctx.globalAlpha=Math.sin(p*Math.PI)*.85;ctx.lineWidth=3.4;ctx.lineCap='round';
    ctx.strokeStyle=loud?'#ab663a':'#497e60';
    for(const side of [0,Math.PI]){
      ctx.beginPath();ctx.arc(150,82,radius,side-.44,side+.44);ctx.stroke();
    }
  }
}

class GardenDoodle extends HTMLElement {
  static observedAttributes=['state'];
  connectedCallback(){
    this.canvas=document.createElement('canvas');
    this.append(this.canvas);
    this.ctx=this.canvas.getContext('2d');
    this.stop=()=>this.finish();
    this.hide=()=>{if(document.hidden)this.finish();};
    this.dialog=this.closest('dialog');
    this.dialog?.addEventListener('close',this.stop);
    document.addEventListener('visibilitychange',this.hide);
    motionPreference.addEventListener('change',this.stop);
    if(this.hasAttribute('autoplay'))this.play(this.getAttribute('piece'));
    else if(this.hasAttribute('state'))this.play(this.getAttribute('state'));
  }
  disconnectedCallback(){
    this.finish();
    this.dialog?.removeEventListener('close',this.stop);
    document.removeEventListener('visibilitychange',this.hide);
    motionPreference.removeEventListener('change',this.stop);
    this.canvas?.remove();
  }
  attributeChangedCallback(name,oldValue,newValue){
    if(this.isConnected && this.ctx && newValue!==oldValue)this.play(newValue);
  }
  finish(){
    this.sequence=(this.sequence||0)+1;
    cancelAnimationFrame(this.frame);
    if(this.ctx)this.ctx.clearRect(0,0,this.canvas.width,this.canvas.height);
    this.container?.style.removeProperty('--before-opacity');
    this.container?.style.removeProperty('--after-opacity');
    this.container?.style.removeProperty('--reward-scale');
    this.container?.style.removeProperty('--reward-lift');
  }
  async play(scene){
    this.finish();
    if(!this.ctx||!lengths[scene]||document.hidden||motionPreference.matches)return;
    const seq=this.sequence;
    this.container=this.parentElement;
    if(scene==='growth'){
      const images=Array.from(this.container.querySelectorAll('img'));
      try{await Promise.all(images.map(image=>image.decode()));}catch{return;}
      if(seq!==this.sequence)return;
    }
    const ctx=this.ctx, events=[{tick:0,type:'state',value:scene}];
    const count=Number(this.getAttribute('count'))||1;
    let start;
    const draw=time=>{
      if(seq!==this.sequence)return;
      if(start===undefined)start=time;
      const tick=Math.floor((time-start)*HZ/1000);
      const state=stateAt(tick,events,input), frame=clip(state,'state:'+scene,lengths[scene]);
      if(!frame){this.finish();return;}
      const box=this.getBoundingClientRect();
      if(!box.width||!box.height){this.finish();return;}
      const dpr=Math.min(window.devicePixelRatio||1,2);
      const width=Math.max(1,Math.round(box.width*dpr)),height=Math.max(1,Math.round(box.height*dpr));
      if(this.canvas.width!==width||this.canvas.height!==height){this.canvas.width=width;this.canvas.height=height;}
      ctx.clearRect(0,0,width,height);
      const scale=scene==='trail'?width/300:Math.min(width/245,height/158);
      ctx.save();ctx.translate(width/2,height/2);ctx.scale(scale,scene==='trail'?height/150:scale);ctx.translate(-150,-75);
      const u=frame.u;
      if(scene==='trail')trail(ctx,u);
      if(scene==='growth'){
        const reveal=ease((u-.13)/.37);
        this.container.style.setProperty('--before-opacity',1-reveal);
        this.container.style.setProperty('--after-opacity',reveal);
        this.container.style.setProperty('--reward-scale',.79+.21*state.spring.grow+.055*Math.sin(reveal*Math.PI));
        grow(ctx,u);
      }
      if(scene==='gift'){
        this.container.style.setProperty('--reward-lift',(-11*Math.sin(Math.PI*ease(u/.75)))+'px');
        gift(ctx,u);
      }
      if(scene==='points')honey(ctx,u,count);
      if(scene==='calm'||scene==='loud')quiet(ctx,u,scene==='loud');
      ctx.restore();
      this.frame=requestAnimationFrame(draw);
    };
    this.frame=requestAnimationFrame(draw);
  }
}
customElements.define('ani-doodle',GardenDoodle);
