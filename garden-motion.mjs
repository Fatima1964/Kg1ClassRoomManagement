// Garden scenes use AniDoodle's event timeline. Artwork and classroom records stay in the app.
import { HZ, stateAt, clip, ease, lerp } from './vendor/anidoodle/input.mjs';

import './hive-flight.mjs?v=7';

const lengths = { trail:230, growth:225, gift:145, points:165, loud:78, calm:85 };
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
function trail(ctx,u,scout){
  const point=t=>[278-245*t+34*Math.sin(t*Math.PI*2),74+35*Math.sin(t*Math.PI*3)-18*t];
  const head=ease(u/.89);
  ctx.globalAlpha=.9;ctx.setLineDash([4,8]);ctx.lineCap='round';ctx.beginPath();
  const steps=Math.ceil(head*90);
  for(let i=0;i<=steps;i++){
    const [x,y]=point(Math.min(head,i/90));if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);
  }
  ctx.strokeStyle='#fff1af';ctx.lineWidth=5;ctx.stroke();
  ctx.strokeStyle='#90591f';ctx.lineWidth=2.7;ctx.stroke();ctx.setLineDash([]);
  const [x,y]=point(head);
  scout.style.left=(x/3)+'%';scout.style.top=(y/1.5)+'%';
  scout.style.transform='translate(-50%,-50%) rotate('+(Math.sin(head*Math.PI*3)*12)+'deg)';
}

function wateringCan(ctx,u){
  ctx.save();ctx.translate(222,33);ctx.rotate(-.12-.5*ease(u/.17)+.52*ease((u-.51)/.18));
  ctx.globalAlpha=ease(u/.08)*(1-ease((u-.59)/.16));ctx.lineJoin='round';
  ctx.strokeStyle='#225955';ctx.fillStyle='#78cbb4';ctx.lineWidth=2.5;
  ctx.beginPath();ctx.ellipse(14,-4,9,11,0,0,Math.PI*2);ctx.stroke();
  ctx.beginPath();ctx.moveTo(-11,-10);ctx.lineTo(-15,14);ctx.quadraticCurveTo(0,20,15,12);
  ctx.lineTo(12,-11);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(-11,7);ctx.lineTo(-29,-3);ctx.lineTo(-33,0);ctx.lineTo(-13,14);
  ctx.fill();ctx.stroke();ctx.beginPath();ctx.ellipse(-32,-1,3,7,-.5,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle='#ffe5a1';star(ctx,0,2,5);ctx.restore();
}
function grow(ctx,u){
  wateringCan(ctx,u);
  for(let i=0;i<8;i++){
    const p=(u-.10-i*.034)/.25;
    if(p<=0||p>=1)continue;
    ctx.globalAlpha=Math.sin(p*Math.PI);ctx.fillStyle='#71d2e8';ctx.strokeStyle='#286a83';ctx.lineWidth=.22;
    drop(ctx,lerp(195,154+(i%3-1)*10,p),lerp(47,122,p*p),5+i%3);
  }
  for(let i=0;i<11;i++){
    const p=(u-.52-(i%3)*.033)/.36;
    if(p<=0||p>=1)continue;
    const a=Math.PI+(i+.5)*Math.PI/11, r=35+43*ease(p);
    ctx.globalAlpha=Math.sin(p*Math.PI);
    ctx.fillStyle=i%2?'#ed9a21':'#ffe174';ctx.strokeStyle='#9a6328';ctx.lineWidth=1.4;
    star(ctx,150+Math.cos(a)*r,90+Math.sin(a)*r,5+4*Math.sin(p*Math.PI));ctx.stroke();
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
    if(i%3===1)star(ctx,x,y,9);else heart(ctx,x,y,7+3*p);
  }
}
function honey(ctx,u,count){
  const rise=ease(u/.65);
  for(let i=0;i<count;i++){
    const p=(u-i*.04)/.73;if(p<=0||p>=1)continue;
    const angle=count===1?-Math.PI/4:Math.PI*1.15+i*Math.PI*.70/(count-1);
    const radius=30+48*ease(p);
    ctx.globalAlpha=Math.sin(p*Math.PI);ctx.fillStyle='#ffc942';ctx.strokeStyle='#895017';ctx.lineWidth=.19;
    drop(ctx,150+radius*Math.cos(angle),100+radius*Math.sin(angle),10);
  }
  ctx.globalAlpha=ease(u/.07)*(1-ease((u-.81)/.19));
  const y=lerp(73,37,rise);
  ctx.fillStyle='#ffdc6a';ctx.strokeStyle='#794914';ctx.lineWidth=2.8;
  ctx.beginPath();ctx.ellipse(150,y,30,18,0,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle='#482d12';ctx.font='bold 23px Fredoka, sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('+'+count,150,y+1);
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
    if(this.getAttribute('piece')==='trail'){
      this.scout=document.createElement('img');
      this.scout.src='assets/bee.webp?v=2';this.scout.alt='';this.scout.className='hero-scout';
      this.append(this.scout);
    }
    this.stop=()=>this.finish();
    this.hide=()=>{if(document.hidden)this.finish();};
    this.dialog=this.closest('dialog');
    this.dialog?.addEventListener('close',this.stop);
    document.addEventListener('visibilitychange',this.hide);
    motionPreference.addEventListener('change',this.stop);
    if(this.hasAttribute('autoplay'))this.play(this.getAttribute('piece'));
    else if(this.hasAttribute('state'))this.play(this.getAttribute('state'));
    else if(this.scout)this.play('trail',true);
  }
  disconnectedCallback(){
    this.finish();
    this.dialog?.removeEventListener('close',this.stop);
    document.removeEventListener('visibilitychange',this.hide);
    motionPreference.removeEventListener('change',this.stop);
    this.canvas?.remove();this.scout?.remove();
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
  async play(scene,still=false){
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
      if(!frame&&scene!=='trail'){this.finish();return;}
      const box=this.getBoundingClientRect();
      if(!box.width||!box.height){this.finish();return;}
      const dpr=Math.min(window.devicePixelRatio||1,2);
      const width=Math.max(1,Math.round(box.width*dpr)),height=Math.max(1,Math.round(box.height*dpr));
      if(this.canvas.width!==width||this.canvas.height!==height){this.canvas.width=width;this.canvas.height=height;}
      ctx.clearRect(0,0,width,height);
      const scale=scene==='trail'?width/300:Math.min(width/245,height/158);
      ctx.save();ctx.translate(width/2,height/2);ctx.scale(scale,scene==='trail'?height/150:scale);ctx.translate(-150,-75);
      const u=still||!frame?1:frame.u;
      if(scene==='trail')trail(ctx,u,this.scout);
      if(scene==='growth'){
        const reveal=ease((u-.28)/.38);
        this.container.style.setProperty('--before-opacity',1-reveal);
        this.container.style.setProperty('--after-opacity',reveal);
        this.container.style.setProperty('--reward-scale',.44+.56*reveal*state.spring.grow+.12*Math.sin(reveal*Math.PI));
        grow(ctx,u);
      }
      if(scene==='gift'){
        this.container.style.setProperty('--reward-lift',(-21*Math.abs(Math.sin(2*Math.PI*ease(u/.82))))+'px');
        gift(ctx,u);
      }
      if(scene==='points')honey(ctx,u,count);
      if(scene==='calm'||scene==='loud')quiet(ctx,u,scene==='loud');
      ctx.restore();
      if(frame&&!still)this.frame=requestAnimationFrame(draw);
    };
    this.frame=requestAnimationFrame(draw);
  }
}
customElements.define('ani-doodle',GardenDoodle);
