'use strict';
const QuietRoom = (() => {
  let sequence=0, stream, ctx, analyser, raf, loud=false, over=0, under=0, level=0, prev=0;
  let mode='off', detail='', selected=Garden.targets[0], onChange=()=>{};
  function release(){
    cancelAnimationFrame(raf);
    if(stream) stream.getTracks().forEach(t=>t.stop());
    if(ctx && ctx.state!=='closed') ctx.close().catch(()=>{});
    stream=ctx=analyser=null;
    level=over=under=prev=0;
    loud=false;
  }
  function stop(){
    ++sequence; release(); mode='off'; detail=''; onChange();
  }
  function failed(message){
    ++sequence; release(); mode='error'; detail=message; onChange();
  }
  function paint(){
    const meter=document.querySelector('#sound-meter');
    if(!meter) return;
    const value=Math.round(level);
    meter.style.setProperty('--level',value+'%');
    meter.style.setProperty('--target',selected.level+'%');
    meter.setAttribute('aria-valuenow',String(value));
    meter.setAttribute('aria-valuetext',mode==='live'?(loud?'Above the voice target':'Within the voice target'):'Microphone off');
    const room=document.querySelector('.quiet-screen');
    room?.classList.toggle('loud',loud);
    const doodle=room?.querySelector('ani-doodle');
    const cue=mode==='live'?(loud?'loud':'calm'):'off';
    if(doodle && doodle.getAttribute('state')!==cue)doodle.setAttribute('state',cue);
    const status=document.querySelector('#room-cue');
    const copy=mode==='live'?(loud?'Shh!':'Gentle voices'):mode==='waiting'?'One moment…':'Ready for quiet time?';
    if(status && status.textContent!==copy)status.textContent=copy;
    const note=document.querySelector('#room-sub');
    const words=mode==='live'?(loud?'Let’s bring our voices down.':'Our bee is listening.'):'Start the microphone to see the room’s voice level.';
    if(note && note.textContent!==words) note.textContent=words;
  }
  async function start(){
    stop();
    if(!navigator.mediaDevices?.getUserMedia || !(window.AudioContext||window.webkitAudioContext)){
      failed('Live listening requires a supported browser and an HTTPS page. Open the site directly and try again.');return;
    }
    const request=++sequence;
    mode='waiting'; onChange();
    try{
      ctx=new (window.AudioContext||window.webkitAudioContext)();
      await ctx.resume();
      if(request!==sequence)return;
      const mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:false}});
      if(request!==sequence){mic.getTracks().forEach(t=>t.stop());return;}
      stream=mic;
      stream.getAudioTracks()[0].addEventListener('ended',()=>{if(request===sequence)failed('The microphone disconnected. Reconnect it and start listening again.');});
      analyser=ctx.createAnalyser(); analyser.fftSize=1024;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const buffer=new Float32Array(analyser.fftSize);
      mode='live'; onChange();
      const sample=(time)=>{
        if(request!==sequence)return;
        analyser.getFloatTimeDomainData(buffer);
        let sum=0;for(const s of buffer) sum+=s*s;
        const db=20*Math.log10(Math.max(0.000001,Math.sqrt(sum/buffer.length)));
        const relative=Math.max(0,Math.min(100,(db+64)*100/60));
        const elapsed=prev?Math.min(100,time-prev):16;prev=time;
        level+=(relative-level)*(1-Math.exp(-elapsed/120));
        if(level>selected.level){over+=elapsed;under=0;if(over>=550)loud=true;}
        else{under+=elapsed;over=0;if(under>=380)loud=false;}
        paint();raf=requestAnimationFrame(sample);
      };
      raf=requestAnimationFrame(sample);
    }catch(e){
      if(request!==sequence)return;
      const msg=e.name==='NotAllowedError'?'Microphone access is off. Allow microphone access in your browser’s site settings, then try again.':
        e.name==='NotFoundError'?'No microphone was found. Connect a microphone and try again.':'The microphone could not start. Check your input device and try again.';
      failed(msg);
    }
  }
  function setTarget(value){
    selected=Garden.targets.find(t=>t.id===value)||Garden.targets[0];
    over=under=0;loud=false;paint();
  }
  return {start,stop,paint,setTarget,setChange(fn){onChange=fn;},get mode(){return mode;},get detail(){return detail;}};
})();
