// Cinder Atlas entry point: wires state, rendering and input together.
import { newRun } from './state.js';
import { drawBackdrop, drawHud, drawBattle, drawMap, drawTitle, drawReward,
         drawRest, drawShop, drawEvent, drawTreasure, drawEnd, drawOverlay, drawFx } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas=document.getElementById('game');
const ctx=canvas.getContext('2d');
const params=new URLSearchParams(location.search);
const seed=params.get('seed')||('ember-'+Math.floor(Math.random()*99999));
let g=newRun(seed);
if (params.get('shot')) applyShot(g, params.get('shot'));
attachInput(g, canvas, restart);
function restart(){
  const fresh=newRun('ember-'+Math.floor(Math.random()*99999));
  fresh.muted=g.muted; Object.assign(g,fresh); g.screen='map';
}
let last=performance.now();
function frame(now){
  const dt=Math.min(.05,(now-last)/1000); last=now;
  if(!params.get('shot')) g.time+=dt;
  g.zones=[];
  ctx.save();
  if(g.shake>0){ ctx.translate((Math.random()-.5)*g.shake,(Math.random()-.5)*g.shake);
    g.shake=Math.max(0,g.shake-dt*26); }
  drawBackdrop(g,ctx);
  if(g.screen!=='title') drawHud(g,ctx);
  ({ title:()=>drawTitle(g,ctx), map:()=>drawMap(g,ctx), battle:()=>drawBattle(g,ctx),
     reward:()=>drawReward(g,ctx), rest:()=>drawRest(g,ctx), shop:()=>drawShop(g,ctx),
     event:()=>drawEvent(g,ctx), treasure:()=>drawTreasure(g,ctx),
     victory:()=>drawEnd(g,ctx,true), gameover:()=>drawEnd(g,ctx,false),
  })[g.screen]?.();
  drawFx(g,ctx,params.get('shot')?0:dt);
  if(g.overlay) drawOverlay(g,ctx);
  ctx.restore();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
