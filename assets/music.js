(() => {
 'use strict';
 if(window.cdsjMusic){window.cdsjMusic.mount();return;}
 const key='cdsj-music-enabled';
 let context,master,timer,enabled=false,step=0;
 const melody=[0,2,4,7,9,7,4,2,0,null,2,4,7,12,9,7,4,null,2,0,-3,0,2,4,2,null,0,7,4,2,0,null];
 const remember=value=>{try{localStorage.setItem(key,String(value));}catch{}};
 function pluck(midi,when,level=1){
  const freq=440*2**((midi-69)/12);
  for(const [harmonic,weight] of [[1,.6],[2,.22],[3,.09],[4,.035]]){
   const osc=context.createOscillator(),gain=context.createGain();osc.type='sine';osc.frequency.value=freq*harmonic;
   gain.gain.setValueAtTime(0,when);gain.gain.linearRampToValueAtTime(.14*weight*level,when+.012);gain.gain.exponentialRampToValueAtTime(.0001,when+3.4/harmonic);
   osc.connect(gain);gain.connect(master);osc.start(when);osc.stop(when+3.6);
  }
 }
 function tick(){if(!enabled)return;const note=melody[step%melody.length],when=context.currentTime+.04;if(note!==null)pluck(60+note,when);if(step%8===0)pluck(36,when,.5);step++;}
 function render(){const button=document.getElementById('music-toggle');if(button){button.textContent=enabled?'♫ 音乐 · 开':'♫ 音乐 · 关';button.setAttribute('aria-pressed',String(enabled));button.setAttribute('aria-label',enabled?'关闭古典背景音乐':'开启古典背景音乐');}}
 async function play(){
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)throw Error('Audio unavailable');
  if(!context){context=new Audio();master=context.createGain();master.gain.value=.55;master.connect(context.destination);}
  await context.resume();enabled=true;remember(true);tick();clearInterval(timer);timer=setInterval(tick,920);render();
 }
 function pause(save=true){enabled=false;clearInterval(timer);context?.suspend();if(save)remember(false);render();}
 function mount(){
  if(document.getElementById('music-toggle'))return;
  const button=document.createElement('button');button.id='music-toggle';button.type='button';
  Object.assign(button.style,{position:'fixed',right:'20px',bottom:'20px',zIndex:'900',width:'auto',margin:'0',padding:'10px 17px',minHeight:'44px',border:'1px solid #a99c7b',borderRadius:'24px',background:'#fbf7eff5',color:'#24544a',font:'14px "Microsoft YaHei",sans-serif',boxShadow:'0 3px 16px #293f361a',cursor:'pointer'});
  button.addEventListener('click',()=>{if(enabled)pause();else play().catch(()=>{pause();button.textContent='音乐暂不可用';});});
  document.body.append(button);render();
  let preferred=false;try{preferred=localStorage.getItem(key)==='true';}catch{}
  // Browsers require a gesture for sound; restore a previous choice on the next click/key.
  if(preferred&&!enabled){const restore=()=>{cleanup();if(!enabled)play().catch(()=>pause(false));};const cleanup=()=>{document.removeEventListener('pointerdown',restore);document.removeEventListener('keydown',restore);};document.addEventListener('pointerdown',restore,{once:true});document.addEventListener('keydown',restore,{once:true});button.addEventListener('pointerdown',event=>{event.stopPropagation();cleanup();});}
 }
 document.addEventListener('visibilitychange',()=>{if(context&&enabled){if(document.hidden)context.suspend();else context.resume().catch(()=>{});}});
 document.addEventListener('play',event=>{if(event.target instanceof HTMLMediaElement&&enabled)pause();},true);
 window.addEventListener('pagehide',()=>pause(false));
 window.cdsjMusic={mount};mount();
})();
