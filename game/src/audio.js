// Synthesised WebAudio sounds — no audio files, no network.
let ctx=null;
export function tone(freq,dur=.12,type='sine',vol=.06,slide=0){
  try{
    ctx ??= new (window.AudioContext||window.webkitAudioContext)();
    const o=ctx.createOscillator(), g=ctx.createGain(), t=ctx.currentTime;
    o.type=type; o.frequency.setValueAtTime(freq,t);
    if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(40,freq+slide),t+dur);
    g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t+dur);
  }catch{ /* audio is decoration */ }
}
export const sfx={
  play:()=>tone(520,.09,'triangle',.05,240),
  hit:()=>tone(160,.14,'sawtooth',.05,-80),
  block:()=>tone(300,.1,'square',.03,60),
  draw:()=>tone(700,.06,'sine',.025,180),
  gold:()=>{tone(880,.08,'sine',.04);setTimeout(()=>tone(1320,.1,'sine',.04),70);},
  hurt:()=>tone(220,.18,'sawtooth',.05,-120),
  win:()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.22,'triangle',.05),i*130)),
  click:()=>tone(440,.05,'sine',.03,80),
};
