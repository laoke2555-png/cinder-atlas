// All canvas drawing for Cinder Atlas: backdrop, HUD, cards, creatures,
// map, and every screen. Click zones are rebuilt each frame for input.js.
import { CARDS, RELICS, POTIONS, RARITY_COLOR, cardDef, cardText } from './cards.js';
import { NODE_META, availableNodes, intentOf, nodeById } from './state.js';

export const W=1280,H=720;
const FONT='Georgia, "Times New Roman", serif';
export function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r);}
function text(c,s,x,y,size=18,color='#f5ead6',align='center',weight='bold'){
  c.fillStyle=color;c.font=`${weight} ${size}px ${FONT}`;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y);
}
function wrap(c,s,x,y,maxW,size=16,color='#f5ead6',lh=21,align='center'){
  c.font=`${size}px ${FONT}`;const words=String(s).split(' ');let line='',yy=y;
  for(const w of words){ if(c.measureText(line+' '+w).width>maxW){text(c,line,x,yy,size,color,align,'normal');line=w;yy+=lh;} else line=line?line+' '+w:w; }
  if(line)text(c,line,x,yy,size,color,align,'normal'); return yy;
}
function zone(g,x,y,w,h,action,data){g.zones.push({x,y,w,h,action,data});}
function button(g,c,x,y,w,h,label,action,data,opts={}){
  const hot=g.hover&&g.hover.action===action&&JSON.stringify(g.hover.data)===JSON.stringify(data);
  c.save();c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=10;c.shadowOffsetY=4;
  const grad=c.createLinearGradient(x,y,x,y+h);
  grad.addColorStop(0,hot?'#ffb35c':(opts.color||'#e86a3a'));grad.addColorStop(1,hot?'#e86a3a':'#b94a24');
  rr(c,x,y,w,h,14);c.fillStyle=opts.disabled?'#4a4a5a':grad;c.fill();c.restore();
  rr(c,x,y,w,h,14);c.strokeStyle='#ffd9a0';c.lineWidth=2;c.stroke();
  text(c,label,x+w/2,y+h/2,opts.size||20,opts.disabled?'#999':'#fff7e8');
  if(!opts.disabled)zone(g,x,y,w,h,action,data);
}
function panel(c,x,y,w,h){
  c.save();c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=30;
  rr(c,x,y,w,h,22);const gr=c.createLinearGradient(x,y,x,y+h);
  gr.addColorStop(0,'rgba(38,32,62,.97)');gr.addColorStop(1,'rgba(20,18,40,.97)');
  c.fillStyle=gr;c.fill();c.restore();
  rr(c,x,y,w,h,22);c.strokeStyle='rgba(255,201,120,.55)';c.lineWidth=2;c.stroke();
}

export function drawBackdrop(g,c){
  const sky=c.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,'#141a3d');sky.addColorStop(.55,'#2b2350');sky.addColorStop(1,'#4a2545');
  c.fillStyle=sky;c.fillRect(0,0,W,H);
  // stars + moon
  for(let i=0;i<110;i++){const x=(i*167)%W,y=(i*89)%380,r=(i%3)*.7+.8;
    c.fillStyle=`rgba(255,240,200,${.35+.4*Math.abs(Math.sin(g.time+i))})`;
    c.beginPath();c.arc(x,y,r,0,7);c.fill();}
  const moon=c.createRadialGradient(1120,105,10,1120,105,90);
  moon.addColorStop(0,'rgba(255,236,190,.95)');moon.addColorStop(.35,'rgba(255,214,150,.55)');moon.addColorStop(1,'rgba(255,214,150,0)');
  c.fillStyle=moon;c.beginPath();c.arc(1120,105,90,0,7);c.fill();
  c.fillStyle='#ffeec4';c.beginPath();c.arc(1120,105,34,0,7);c.fill();
  c.fillStyle='rgba(230,200,150,.5)';c.beginPath();c.arc(1108,96,7,0,7);c.arc(1132,116,5,0,7);c.fill();
  // far burning mountains + floating atlas pages
  c.fillStyle='#241d47';c.beginPath();c.moveTo(0,500);
  [[140,360],[300,470],[470,330],[650,460],[820,350],[990,465],[1140,380],[1280,470]].forEach(p=>c.lineTo(p[0],p[1]));
  c.lineTo(W,720);c.lineTo(0,720);c.fill();
  c.fillStyle='rgba(255,122,61,.75)';
  [[470,330],[820,350],[140,360]].forEach((p,i)=>{const f=8+5*Math.sin(g.time*3+i*2);
    c.beginPath();c.moveTo(p[0]-12,p[1]+4);c.quadraticCurveTo(p[0],p[1]-f-14,p[0]+12,p[1]+4);c.fill();});
  for(let i=0;i<7;i++){const x=90+i*175,y=150+((i*53)%120)+Math.sin(g.time*.8+i)*8;
    c.save();c.translate(x,y);c.rotate(Math.sin(g.time*.5+i)*.25);
    c.fillStyle='rgba(245,231,200,.07)';rr(c,-19,-25,38,50,4);c.fill();
    c.strokeStyle='rgba(255,201,120,.35)';c.stroke();
    c.strokeStyle='rgba(245,231,200,.14)';for(let l=0;l<4;l++){c.beginPath();c.moveTo(-12,-13+l*9);c.lineTo(12,-13+l*9);c.stroke();}
    c.restore();}
  // ground
  const gr=c.createLinearGradient(0,480,0,720);gr.addColorStop(0,'#33254d');gr.addColorStop(1,'#191231');
  c.fillStyle=gr;c.fillRect(0,495,W,225);
  c.fillStyle='rgba(255,179,92,.25)';c.fillRect(0,495,W,3);
  for(let i=0;i<26;i++){const x=(i*211+g.time*22)%W,y=510+(i*67)%190;
    c.fillStyle=`rgba(255,${140+(i%60)},60,${.25+.3*Math.abs(Math.sin(g.time*2+i))})`;
    c.beginPath();c.arc(x,y,2+(i%3),0,7);c.fill();}
}

export function drawHud(g,c){
  c.fillStyle='rgba(10,10,26,.82)';c.fillRect(0,0,W,58);
  c.fillStyle='rgba(255,201,120,.5)';c.fillRect(0,58,W,2);
  text(c,'♥',34,29,24,'#ff6b81');text(c,`${g.hp}/${g.maxHp}`,92,29,20,'#fff','left');
  // hp bar
  rr(c,150,20,150,17,8);c.fillStyle='#3a2440';c.fill();
  rr(c,150,20,150*Math.max(0,g.hp/g.maxHp),17,8);c.fillStyle=g.hp>g.maxHp*.3?'#e84855':'#ff8a5c';c.fill();
  text(c,'◉',338,29,20,'#ffc857');text(c,`${g.gold} gold`,362,29,18,'#ffe9b8','left');
  text(c,g.floor?`Floor ${g.floor} / 9`:'The Burning Atlas',640,29,19,'#f5ead6');
  // relics
  g.relics.forEach((id,i)=>{const x=800+i*42;
    c.beginPath();c.arc(x,29,16,0,7);c.fillStyle='rgba(255,201,120,.16)';c.fill();
    c.strokeStyle='#ffc978';c.lineWidth=1.5;c.stroke();
    text(c,RELICS[id].icon,x,30,16,'#ffd9a0');zone(g,x-17,12,34,34,'relic',id);});
  // potions (click in battle)
  g.potions.forEach((id,i)=>{const x=800+g.relics.length*42+14+i*42;
    c.beginPath();c.arc(x,29,16,0,7);
    c.fillStyle=g.potionSel===i?'rgba(87,199,163,.5)':'rgba(87,199,163,.16)';c.fill();
    c.strokeStyle='#57c7a3';c.stroke();text(c,POTIONS[id].icon,x,30,15,'#a7ecd4');
    zone(g,x-17,12,34,34,'potion',i);});
  button(g,c,1086,10,86,38,`Deck ${g.deck.length}`,'deck',null,{size:16,color:'#3d5a80'});
  button(g,c,1182,10,40,38,'?','help',null,{size:18,color:'#3d5a80'});
  button(g,c,1230,10,40,38,g.muted?'✕♪':'♪','mute',null,{size:16,color:'#3d5a80'});
  if(g.screen!=='map')drawRouteStrip(g,c);
}
// Mini route: rooms climbed and the boss still ahead (visible in battle).
function drawRouteStrip(g,c){
  const y=82,x0=405,step=46;
  c.strokeStyle='rgba(245,234,214,.35)';c.lineWidth=3;c.setLineDash([2,6]);
  c.beginPath();c.moveTo(x0,y);c.lineTo(x0+step*8,y);c.stroke();c.setLineDash([]);
  for(let i=0;i<9;i++){const x=x0+i*step,boss=i===8,done=g.floor>i,here=g.floor===i+1;
    c.beginPath();c.arc(x,y,boss?15:10,0,7);
    c.fillStyle=boss?'#ff4757':done?'#57c7a3':here?'#ffc857':'#3a3560';c.fill();
    c.strokeStyle='#f5ead6';c.lineWidth=here?3:1.5;c.stroke();
    text(c,boss?'♛':done?'✓':String(i+1),x,y+1,boss?15:11,'#fff');}
  text(c,'route to the Warden',x0+step*4,y+24,11,'rgba(245,234,214,.65)','center','normal');
}

export function drawCard(g,c,card,x,y,w=150,opts={}){
  const h=w*1.42,d=cardDef(card),rar=RARITY_COLOR[d.rarity];
  c.save();c.translate(x,y);if(opts.rot)c.rotate(opts.rot);
  c.shadowColor=opts.glow?'rgba(255,201,87,.9)':'rgba(0,0,0,.55)';
  c.shadowBlur=opts.glow?26:12;c.shadowOffsetY=6;
  const body=c.createLinearGradient(0,-h/2,0,h/2);
  body.addColorStop(0,`hsl(${d.hue},45%,26%)`);body.addColorStop(1,`hsl(${d.hue},55%,14%)`);
  rr(c,-w/2,-h/2,w,h,14);c.fillStyle=body;c.fill();c.shadowBlur=0;c.shadowOffsetY=0;c.shadowColor='transparent';
  rr(c,-w/2,-h/2,w,h,14);c.strokeStyle=opts.glow?'#ffd166':rar;c.lineWidth=opts.glow?4:2.5;c.stroke();
  rr(c,-w/2+6,-h/2+6,w-12,h-12,10);c.strokeStyle='rgba(255,240,210,.25)';c.lineWidth=1;c.stroke();
  // art window
  const art=c.createRadialGradient(0,-h*.16,4,0,-h*.16,w*.42);
  art.addColorStop(0,`hsl(${d.hue},90%,68%)`);art.addColorStop(1,`hsl(${d.hue},70%,30%)`);
  rr(c,-w/2+12,-h/2+34,w-24,h*.34,9);c.fillStyle=art;c.fill();
  c.strokeStyle='rgba(0,0,0,.35)';c.stroke();
  text(c,d.icon,0,-h*.16,w*.34,'rgba(255,250,235,.95)');
  // cost orb
  c.beginPath();c.arc(-w/2+4,-h/2+4,w*.135,0,7);
  const orb=c.createRadialGradient(-w/2,-h/2,2,-w/2+4,-h/2+4,w*.15);
  orb.addColorStop(0,'#ffe9a8');orb.addColorStop(1,'#e8862a');c.fillStyle=orb;c.fill();
  c.strokeStyle='#fff3d6';c.lineWidth=2;c.stroke();
  text(c,String(d.cost),-w/2+4,-h/2+5,w*.16,'#4a2405');
  text(c,d.name,8,-h/2+17,Math.min(17,w*.115),'#fff7e8');
  // type ribbon
  rr(c,-w*.30,h*.015,w*.60,20,10);c.fillStyle='rgba(0,0,0,.45)';c.fill();
  text(c,`${d.type} · ${d.rarity}`,0,h*.015+10,11,rar);
  wrap(c,cardText(card),0,h*.135,w-24,Math.max(13,w*.10),'#f8efdb',w*.135);
  text(c,d.icon,0,h*.40,w*.13,'rgba(255,240,210,.28)');
  if(opts.dim){rr(c,-w/2,-h/2,w,h,14);c.fillStyle='rgba(8,8,20,.55)';c.fill();}
  c.restore();
  return h;
}

function statusPips(c,x,y,items){
  const shown=items.filter(i=>i[1]>0);if(!shown.length)return;
  const w=shown.length*64;
  shown.forEach((it,i)=>{const px=x-w/2+i*64;
    rr(c,px,y,60,22,11);c.fillStyle='rgba(10,10,26,.78)';c.fill();
    c.strokeStyle=it[2];c.lineWidth=1.2;c.stroke();
    text(c,`${it[0]} ${it[1]}`,px+30,y+11,12,it[2]);});
}
function hpBar(c,x,y,w,hp,max,block){
  rr(c,x-w/2,y,w,20,9);c.fillStyle='rgba(0,0,0,.6)';c.fill();
  rr(c,x-w/2,y,w*Math.max(0,hp/max),20,9);
  c.fillStyle=hp>max*.3?'#e84855':'#ff8a5c';c.fill();
  rr(c,x-w/2,y,w,20,9);c.strokeStyle='rgba(255,240,210,.6)';c.lineWidth=1.2;c.stroke();
  text(c,`${hp} / ${max}`,x,y+10,13,'#fff');
  if(block>0){c.beginPath();c.arc(x-w/2-4,y+10,15,0,7);c.fillStyle='#3d7ea6';c.fill();
    c.strokeStyle='#bfe6ff';c.stroke();text(c,String(block),x-w/2-4,y+11,13,'#fff');}
}

// Original vector creatures, one silhouette per shape.
export function drawCreature(g,c,e,x,y,s=1){
  const t=g.time,hue=e.hue,bob=Math.sin(t*2+e.idx*1.7)*5;
  c.save();c.translate(x,y+bob);c.scale(s,s);
  c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(0,118-bob,78,15,0,0,7);c.fill();
  const body=`hsl(${hue},55%,${e.flash>0?72:42}%)`,dark=`hsl(${hue},60%,24%)`,lite=`hsl(${hue},85%,68%)`;
  const eye=(ex,ey,r=6)=>{c.fillStyle='#fff6d8';c.beginPath();c.arc(ex,ey,r,0,7);c.fill();
    c.fillStyle='#1a1030';c.beginPath();c.arc(ex,ey,r*.5,0,7);c.fill();};
  if(e.shape==='moth'){
    const flap=Math.sin(t*9)*.35;
    for(const dir of[-1,1]){c.save();c.rotate(dir*(.5+flap));c.fillStyle=`hsl(${hue},80%,52%)`;
      c.beginPath();c.ellipse(dir*72,-38,66,34,dir*.5,0,7);c.fill();
      c.fillStyle='rgba(255,240,200,.7)';c.beginPath();c.arc(dir*88,-52,13,0,7);c.fill();c.restore();}
    c.fillStyle=body;c.beginPath();c.ellipse(0,8,40,64,0,0,7);c.fill();
    c.strokeStyle=dark;c.lineWidth=4;for(let i=0;i<3;i++){c.beginPath();c.arc(0,-8+i*26,34-i*4,.3,2.8);c.stroke();}
    eye(-15,-44,8);eye(15,-44,8);
    c.strokeStyle=lite;c.lineWidth=4;c.beginPath();c.moveTo(-10,-66);c.quadraticCurveTo(-34,-96,-48,-90);
    c.moveTo(10,-66);c.quadraticCurveTo(34,-96,48,-90);c.stroke();
  }else if(e.shape==='imp'){
    c.fillStyle=body;c.beginPath();c.ellipse(0,26,46,58,0,0,7);c.fill();
    c.fillStyle=lite;c.beginPath();c.ellipse(0,48,28,34,0,0,7);c.fill();
    c.beginPath();c.arc(0,-44,38,0,7);c.fillStyle=body;c.fill();
    for(const dir of[-1,1]){c.fillStyle=dark;c.beginPath();
      c.moveTo(dir*24,-70);c.quadraticCurveTo(dir*58,-104,dir*66,-72);c.quadraticCurveTo(dir*40,-58,dir*24,-52);c.fill();
      c.strokeStyle=body;c.lineWidth=13;c.beginPath();c.moveTo(dir*40,10);
      c.quadraticCurveTo(dir*76,34,dir*70,66+Math.sin(t*4+dir)*7);c.stroke();}
    eye(-14,-48,7);eye(14,-48,7);
    c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(0,-30,15,.25,2.9);c.stroke();
    c.fillStyle='#fff';c.beginPath();c.moveTo(-9,-22);c.lineTo(-4,-22);c.lineTo(-7,-12);c.fill();
    c.beginPath();c.moveTo(9,-22);c.lineTo(4,-22);c.lineTo(7,-12);c.fill();
  }else if(e.shape==='golem'||e.shape==='knight'||e.shape==='warden'){
    const big=e.shape==='warden';
    c.fillStyle=dark;rr(c,-58,-8,116,118,18);c.fill();
    c.fillStyle=body;rr(c,-50,-2,100,104,16);c.fill();
    c.strokeStyle='rgba(255,240,200,.35)';c.lineWidth=2;
    for(let i=0;i<3;i++){c.beginPath();c.moveTo(-38,26+i*26);c.lineTo(38,26+i*26);c.stroke();}
    for(const dir of[-1,1]){c.fillStyle=dark;rr(c,dir>0?52:-92,-16,40,96,18);c.fill();
      c.fillStyle=body;c.beginPath();c.arc(dir*72,86,22,0,7);c.fill();}
    c.fillStyle=body;c.beginPath();c.arc(0,-52,big?44:38,0,7);c.fill();
    if(e.shape==='knight'||big){c.fillStyle=`hsl(${hue},45%,30%)`;
      c.beginPath();c.moveTo(-36,-72);c.quadraticCurveTo(0,-128,36,-72);c.lineTo(24,-58);c.lineTo(-24,-58);c.fill();
      c.fillStyle='#ff4757';c.beginPath();c.moveTo(0,-122);
      c.quadraticCurveTo(30,-104+Math.sin(t*3)*5,18,-76);c.quadraticCurveTo(6,-92,0,-104);c.fill();}
    if(big){c.strokeStyle='#ffc857';c.lineWidth=6;c.beginPath();c.arc(0,-56,58,Math.PI*1.08,Math.PI*1.92);c.stroke();
      for(let i=0;i<5;i++){const a=Math.PI*(1.12+i*.19);
        c.fillStyle='#ffc857';c.beginPath();c.arc(Math.cos(a)*58,-56+Math.sin(a)*58,6,0,7);c.fill();}}
    eye(-15,-54,6);eye(15,-54,6);
    c.fillStyle=dark;rr(c,-16,-34,32,7,3);c.fill();
    c.fillStyle='#ffc857';c.beginPath();c.arc(0,44,13+Math.sin(t*4)*2,0,7);c.fill();
  }else if(e.shape==='serpent'){
    c.strokeStyle=body;c.lineWidth=34;c.lineCap='round';c.beginPath();
    c.moveTo(-72,96);c.quadraticCurveTo(60,96,34,34);c.quadraticCurveTo(14,-18,44,-62);c.stroke();
    c.strokeStyle=lite;c.lineWidth=8;c.beginPath();c.moveTo(-72,88);c.quadraticCurveTo(48,88,26,30);c.stroke();
    c.fillStyle=body;c.beginPath();c.ellipse(52,-70,34,25,.4,0,7);c.fill();
    eye(42,-80,6);eye(64,-74,6);
    c.strokeStyle='#ff6b81';c.lineWidth=4;c.beginPath();c.moveTo(82,-58);c.lineTo(104,-50);
    c.moveTo(104,-50);c.lineTo(112,-60);c.moveTo(104,-50);c.lineTo(114,-42);c.stroke();
    c.fillStyle=lite;for(let i=0;i<4;i++){c.beginPath();
      c.moveTo(-40+i*26,74-i*8);c.lineTo(-28+i*26,44-i*10);c.lineTo(-14+i*26,72-i*8);c.fill();}
  }else{ // oracle
    c.fillStyle=dark;c.beginPath();c.moveTo(-52,112);c.quadraticCurveTo(-58,-40,0,-86);
    c.quadraticCurveTo(58,-40,52,112);c.quadraticCurveTo(0,88,-52,112);c.fill();
    c.fillStyle=body;c.beginPath();c.moveTo(-40,104);c.quadraticCurveTo(-44,-30,0,-72);
    c.quadraticCurveTo(44,-30,40,104);c.quadraticCurveTo(0,84,-40,104);c.fill();
    c.fillStyle='#f2ddc0';c.beginPath();c.arc(0,-42,30,0,7);c.fill();
    c.fillStyle='#2b2350';rr(c,-32,-56,64,17,8);c.fill();
    text(c,'◉',0,-47,15,'#ffc857');
    c.strokeStyle=lite;c.lineWidth=5;c.beginPath();c.arc(0,-92,26,Math.PI*1.1,Math.PI*1.9);c.stroke();
    for(const dir of[-1,1]){c.fillStyle='#f2ddc0';c.beginPath();
      c.arc(dir*46,34+Math.sin(t*2.4+dir)*6,12,0,7);c.fill();}
    c.fillStyle='#b388ff';c.beginPath();c.arc(0,26,15+Math.sin(t*3.4)*3,0,7);c.fill();
    text(c,'☾',0,27,16,'#fff');
  }
  c.restore();
}
export function drawPlayer(g,c,x,y,s=1){
  const t=g.time,bob=Math.sin(t*2.2)*4;
  c.save();c.translate(x,y+bob);c.scale(s,s);
  c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(0,120-bob,72,14,0,0,7);c.fill();
  // cloak
  const cloak=c.createLinearGradient(0,-90,0,115);cloak.addColorStop(0,'#2e7d8c');cloak.addColorStop(1,'#173d5c');
  c.fillStyle=cloak;c.beginPath();c.moveTo(-46,112);c.quadraticCurveTo(-56,-30,-24,-72);
  c.quadraticCurveTo(0,-96,28,-72);c.quadraticCurveTo(58,-26,46,112);c.quadraticCurveTo(0,92,-46,112);c.fill();
  c.strokeStyle='#ffc978';c.lineWidth=3;c.beginPath();c.moveTo(-24,-70);c.quadraticCurveTo(0,-46,28,-70);c.stroke();
  // face + hood
  c.fillStyle='#f2c9a0';c.beginPath();c.arc(2,-56,27,0,7);c.fill();
  c.fillStyle='#2e7d8c';c.beginPath();c.arc(2,-62,33,Math.PI*.95,Math.PI*2.05);c.lineTo(30,-52);
  c.quadraticCurveTo(2,-78,-26,-52);c.fill();
  c.fillStyle='#26203c';c.beginPath();c.arc(-7,-54,3.4,0,7);c.arc(12,-54,3.4,0,7);c.fill();
  c.strokeStyle='#a96a4a';c.lineWidth=2.4;c.beginPath();c.arc(2,-42,8,.3,2.8);c.stroke();
  c.fillStyle='rgba(255,140,120,.55)';c.beginPath();c.arc(-15,-44,6,0,7);c.arc(19,-44,6,0,7);c.fill();
  // scarf + satchel of maps
  c.fillStyle='#e86a3a';rr(c,-24,-32,54,15,7);c.fill();
  c.fillStyle='#8a5a33';rr(c,-52,28,40,46,7);c.fill();c.strokeStyle='#5d3a1e';c.stroke();
  c.fillStyle='#f5e7c8';rr(c,-46,16,12,26,4);c.fill();rr(c,-30,12,12,30,4);c.fill();
  // arm holding lantern
  c.strokeStyle='#245a70';c.lineWidth=15;c.lineCap='round';
  c.beginPath();c.moveTo(38,-6);c.quadraticCurveTo(74,10,80,38);c.stroke();
  const glow=c.createRadialGradient(84,62,4,84,62,66);
  glow.addColorStop(0,'rgba(255,214,130,.85)');glow.addColorStop(1,'rgba(255,160,60,0)');
  c.fillStyle=glow;c.beginPath();c.arc(84,62,66,0,7);c.fill();
  c.fillStyle='#3a2c18';rr(c,68,40,32,44,7);c.fill();c.strokeStyle='#ffc978';c.lineWidth=2;c.stroke();
  c.fillStyle='#ffd166';c.beginPath();c.arc(84,62,11+Math.sin(t*7)*1.6,0,7);c.fill();
  c.strokeStyle='#ffc978';c.beginPath();c.arc(84,38,9,Math.PI,0);c.stroke();
  c.restore();
}

export function drawBattle(g,c){
  const cb=g.combat;
  text(c,cb.kind==='boss'?'♛  THE LAST PAGE  ♛':cb.kind==='elite'?'♜  ELITE  ♜':`— Floor ${g.floor} —`,
       640,132,17,'rgba(255,217,160,.85)');
  if(g.message)text(c,g.message,368,158,19,'#fff7e8');
  // player
  drawPlayer(g,c,255,336,1.02);
  text(c,'Mira, Ember Cartographer',255,466,16,'#ffe9b8');
  hpBar(c,255,476,190,g.hp,g.maxHp,cb.block);
  statusPips(c,255,500,[['Str',cb.strength,'#ff9f43'],['Weak',cb.weak,'#b388ff'],
                         ['Vuln',cb.vulnerable,'#ff6b81'],['Plate',cb.plated,'#9fd8ff']]);
  // enemies
  const alive=cb.enemies, n=alive.length;
  const xs=n===1?[880]:n===2?[720,1010]:[640,860,1080];
  alive.forEach((e,i)=>{
    e.x=xs[i]; const s=e.boss?1.32:n===3?.8:1.0, y=e.boss?322:336;
    if(e.dead){c.save();c.globalAlpha=.25;drawCreature(g,c,e,e.x,y+30,s);c.restore();
      text(c,'✕ defeated',e.x,466,15,'rgba(255,255,255,.6)');return;}
    const intent=intentOf(e);
    // intent bubble
    const iy=Math.max(150,y-168*s)+Math.sin(g.time*2.6+i)*3;
    c.save();c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=8;
    rr(c,e.x-58,iy-24,116,48,16);c.fillStyle='rgba(16,14,36,.92)';c.fill();c.restore();
    rr(c,e.x-58,iy-24,116,48,16);c.strokeStyle=intent.color;c.lineWidth=2.2;c.stroke();
    c.fillStyle='rgba(16,14,36,.92)';c.beginPath();
    c.moveTo(e.x-9,iy+23);c.lineTo(e.x+9,iy+23);c.lineTo(e.x,iy+38);c.fill();
    text(c,intent.icon,e.x-34,iy,24,intent.color);
    text(c,intent.label,e.x+16,iy,23,'#fff');
    zone(g,e.x-58,iy-24,116,48,'intent',i);
    if(g.hover&&g.hover.action==='intent'&&g.hover.data===i)
      text(c,intent.text,e.x,iy-42,15,'#ffe9b8');
    const targeting=(g.selected>=0&&cb.hand[g.selected])||g.potionSel>=0;
    if(targeting){c.strokeStyle=`rgba(255,209,102,${.6+.4*Math.sin(g.time*6)})`;c.lineWidth=3;
      c.setLineDash([8,7]);c.beginPath();c.ellipse(e.x,y+18,105*s,132*s,0,0,7);c.stroke();c.setLineDash([]);}
    drawCreature(g,c,e,e.x,y,s);
    text(c,e.name,e.x,466,17,'#ffe9b8');
    hpBar(c,e.x,476,190,e.hp,e.maxHp,e.block);
    statusPips(c,e.x,500,[['Str',e.strength,'#ff9f43'],['Vuln',e.vulnerable,'#ff6b81'],
                           ['Weak',e.weak,'#b388ff'],['Burn',e.burn,'#ff9f43']]);
    zone(g,e.x-95*s,y-120*s,190*s,240*s,'enemy',i);
  });
  // energy orb
  const ex=158,ey=624;
  const orb=c.createRadialGradient(ex-12,ey-14,6,ex,ey,54);
  orb.addColorStop(0,'#fff3c4');orb.addColorStop(.55,'#ffb35c');orb.addColorStop(1,'#d95f26');
  c.save();c.shadowColor='rgba(255,160,60,.8)';c.shadowBlur=26;
  c.beginPath();c.arc(ex,ey,50,0,7);c.fillStyle=orb;c.fill();c.restore();
  c.strokeStyle='#fff3d6';c.lineWidth=3;c.beginPath();c.arc(ex,ey,50,0,7);c.stroke();
  text(c,`${cb.energy}/3`,ex,ey-6,30,'#4a2405');text(c,'ENERGY',ex,ey+22,12,'#6b3410');
  // piles
  pile(c,50,606,cb.drawPile.length,'Draw','#3d5a80','▤');
  pile(c,1228,606,cb.discard.length,'Discard','#5a3d6e','▦');
  if(cb.exhaust.length)pile(c,1228,486,cb.exhaust.length,'Exhaust','#6e3d3d','✕');
  text(c,`Turn ${cb.turn}`,158,552,16,'#ffe9b8');
  // hand of cards, fanned
  const hand=cb.hand, mid=(hand.length-1)/2;
  hand.forEach((card,i)=>{
    const d=cardDef(card), sel=g.selected===i;
    const hov=g.hover&&g.hover.action==='card'&&g.hover.data===i;
    const x=648+(i-mid)*140, y=610+(sel?-54:hov?-32:Math.abs(i-mid)*6);
    drawCard(g,c,card,x,y,sel?152:138,{rot:(i-mid)*.035,glow:sel||hov,dim:d.cost>cb.energy&&!sel});
    text(c,String(i+1),x,y+(sel?88:80),12,'rgba(255,240,210,.75)');
    zone(g,x-68,y-96,136,192,'card',i);
  });
  if(g.selected>=0&&cb.hand[g.selected])
    text(c,'Choose a target  ·  right-click / Esc to cancel',640,442,17,'#ffd166');
  button(g,c,1036,548,150,56,'END TURN ▸','endturn',null,{size:21});
  
}
function pile(c,x,y,count,label,color,icon){
  rr(c,x-34,y-44,68,88,9);c.fillStyle=color;c.fill();
  c.strokeStyle='rgba(255,240,210,.7)';c.lineWidth=2;c.stroke();
  rr(c,x-27,y-37,54,74,7);c.strokeStyle='rgba(255,240,210,.35)';c.stroke();
  text(c,icon,x,y-12,26,'#ffe9b8');text(c,String(count),x,y+16,20,'#fff');
  text(c,label,x,y+58,13,'#f5ead6');
}

export function drawMap(g,c){
  panel(c,150,86,980,596);
  text(c,'✦  THE BURNING ATLAS  ✦',640,122,30,'#ffd9a0');
  text(c,g.node?'Choose your next room — every road ends at the Warden.':'Choose a first room. The Warden waits on the last page.',
       640,152,16,'#e8dcc2','center','normal');
  const avail=new Set(availableNodes(g).map(n=>n.id));
  // edges
  for(const n of g.map)for(const id of n.next){const m=nodeById(g,id);
    const live=avail.has(id)&&(!g.node||n.id===g.node);
    c.strokeStyle=live?'rgba(255,201,87,.95)':'rgba(245,234,214,.22)';
    c.lineWidth=live?4:2;c.setLineDash(live?[]:[3,6]);
    c.beginPath();c.moveTo(n.x,n.y-18);c.quadraticCurveTo((n.x+m.x)/2,(n.y+m.y)/2,m.x,m.y+18);c.stroke();}
  c.setLineDash([]);
  for(const n of g.map){
    const meta=NODE_META[n.kind],isAvail=avail.has(n.id),here=g.node===n.id,boss=n.kind==='boss';
    const r=boss?31:isAvail?25+Math.sin(g.time*4)*2.5:20;
    if(isAvail){c.beginPath();c.arc(n.x,n.y,r+11,0,7);
      c.fillStyle='rgba(255,201,87,.18)';c.fill();}
    c.beginPath();c.arc(n.x,n.y,r,0,7);
    c.fillStyle=n.done?'#2e5d4f':here?'#ffc857':meta.color;c.fill();
    c.strokeStyle=isAvail?'#fff3d6':'rgba(20,16,40,.8)';c.lineWidth=isAvail?3.5:2;c.stroke();
    text(c,n.done&&!here?'✓':meta.icon,n.x,n.y+1,boss?30:23,here?'#4a2405':'#fff');
    if(boss||isAvail)text(c,meta.label,n.x,n.y+r+14,boss?16:14,boss?'#ff8a96':'#ffe9b8');
    if(here){c.strokeStyle='#fff3d6';c.lineWidth=3;c.beginPath();c.arc(n.x,n.y,r+7,0,7);c.stroke();
      text(c,'YOU ▶',n.x-r-30,n.y,13,'#ffd166');}
    if(isAvail)zone(g,n.x-r-6,n.y-r-6,(r+6)*2,(r+6)*2,'node',n.id);
  }
  // legend
  const lx=1032;let ly=196;
  text(c,'Rooms',lx,ly-28,16,'#ffd9a0');
  for(const k of['battle','elite','rest','shop','event','treasure','boss']){
    c.beginPath();c.arc(lx-42,ly,14,0,7);c.fillStyle=NODE_META[k].color;c.fill();
    text(c,NODE_META[k].icon,lx-42,ly+1,14,'#fff');
    text(c,NODE_META[k].label,lx-20,ly,14,'#f5ead6','left','normal');ly+=38;}
  text(c,`Deck: ${g.deck.length} cards`,lx,ly+16,14,'#e8dcc2','center','normal');
  text(c,`Relics: ${g.relics.length}`,lx,ly+40,14,'#e8dcc2','center','normal');
}

export function drawTitle(g,c){
  text(c,'✦ ✦ ✦',640,120,22,'#ffc978');
  c.save();c.shadowColor='rgba(255,122,61,.65)';c.shadowBlur=34;
  text(c,'CINDER ATLAS',640,182,84,'#fff3d6');c.restore();
  text(c,'a roguelike deckbuilder in a burning atlas',640,238,22,'#ffd9a0','center','normal');
  drawPlayer(g,c,300,392,1.15);
  drawCreature(g,c,{shape:'warden',hue:18,idx:2,flash:0},980,386,1.25);
  text(c,'Mira',300,540,16,'#ffe9b8');text(c,'The Atlas Warden',980,540,16,'#ff8a96');
  // deco hand
  ['wildfire','stoke','meteor'].forEach((id,i)=>
    drawCard(g,c,{id,up:i===1},560+i*82,428+(i===1?-16:0),118,{rot:(i-1)*.13}));
  wrap(c,'Draft cards, read enemy intents, spend your Energy wisely, and chart a road of battles, shops and shrines to the last page. Die, and the atlas reshuffles.',
       640,566,720,17,'#f0e4cb',24);
  button(g,c,510,612,260,60,'▶  BEGIN THE RUN','start',null,{size:23});
  if(g.best)text(c,`Best score: ${g.best}   ·   seed “${g.seedText}”`,640,694,14,'rgba(245,234,214,.7)','center','normal');
}
export function drawReward(g,c){
  panel(c,190,104,900,540);
  text(c,'⚔  VICTORY  ⚔',640,152,36,'#ffd9a0');
  text(c,`Spoils: +${g.reward.gold} gold`,640,192,20,'#ffc857');
  text(c,'Choose a card for your deck:',640,230,19,'#f5ead6');
  g.reward.choices.forEach((card,i)=>{
    const x=400+i*240,hov=g.hover&&g.hover.action==='reward'&&g.hover.data===i;
    drawCard(g,c,card,x,400,hov?176:164,{glow:hov});
    zone(g,x-84,282,168,238,'reward',i);});
  let y=548;
  if(g.reward.relic)text(c,`Elite relic claimed: ${RELICS[g.reward.relic].icon} ${RELICS[g.reward.relic].name} — ${RELICS[g.reward.relic].text}`,640,y,16,'#a7ecd4'),y+=28;
  if(g.reward.potion)text(c,`Found potion: ${POTIONS[g.reward.potion].icon} ${POTIONS[g.reward.potion].name}`,640,y,16,'#a7ecd4');
  button(g,c,545,592,190,46,'Skip card ▸','skipreward',null,{size:17,color:'#3d5a80'});
}
export function drawRest(g,c){
  panel(c,300,140,680,440);
  text(c,'☾  EMBER CAMPFIRE  ☾',640,196,32,'#a7ecd4');
  c.fillStyle='#ff9f43';c.beginPath();c.moveTo(600,330);
  c.quadraticCurveTo(640,238+Math.sin(g.time*6)*8,680,330);c.quadraticCurveTo(640,356,600,330);c.fill();
  c.fillStyle='#ffd166';c.beginPath();c.moveTo(620,332);
  c.quadraticCurveTo(640,282+Math.sin(g.time*8)*6,660,332);c.quadraticCurveTo(640,348,620,332);c.fill();
  c.strokeStyle='#8a5a33';c.lineWidth=10;c.lineCap='round';
  c.beginPath();c.moveTo(580,352);c.lineTo(700,338);c.moveTo(584,338);c.lineTo(696,354);c.stroke();
  wrap(c,'The pages cool. Mira breathes. One choice before the road resumes.',640,392,560,17,'#f0e4cb');
  button(g,c,360,448,250,58,`Rest  (+${Math.round(g.maxHp*.3)} HP)`,'rest',null,{size:19});
  button(g,c,670,448,250,58,'Upgrade a card','upgrade',null,{size:19,color:'#3d7ea6'});
}
export function drawShop(g,c){
  panel(c,150,96,980,560);
  text(c,'⚖  THE ASH MERCHANT  ⚖',640,142,32,'#ffc857');
  text(c,`“Cards, relics, potions — priced in honest gold.”   You have ${g.gold} ◉`,640,178,17,'#f0e4cb','center','normal');
  g.shop.cards.forEach((item,i)=>{
    if(!item)return;const x=330+i*205;
    const hov=g.hover&&g.hover.action==='shopcard'&&g.hover.data===i;
    drawCard(g,c,item,x,330,hov?150:140,{glow:hov,dim:g.gold<item.price});
    text(c,`◉ ${item.price}`,x,448,19,g.gold>=item.price?'#ffc857':'#ff6b81');
    zone(g,x-72,226,144,204,'shopcard',i);});
  let x=300;const y=540;
  if(g.shop.relic){button(g,c,x,y-28,300,56,`${RELICS[g.shop.relic].icon} ${RELICS[g.shop.relic].name} · ◉${g.shop.relicPrice}`,
      'shoprelic',null,{size:16,disabled:g.gold<g.shop.relicPrice});x+=330;}
  if(g.shop.potion){button(g,c,x,y-28,250,56,`${POTIONS[g.shop.potion].icon} ${POTIONS[g.shop.potion].name} · ◉${g.shop.potionPrice}`,
      'shoppotion',null,{size:16,disabled:g.gold<g.shop.potionPrice||g.potions.length>=3});x+=280;}
  if(!g.shop.removed)button(g,c,x,y-28,240,56,`Remove a card · ◉${g.shop.removePrice}`,
      'shopremove',null,{size:16,disabled:g.gold<g.shop.removePrice});
  button(g,c,545,596,190,46,'Leave ▸','leave',null,{size:18,color:'#3d5a80'});
}
export function drawEvent(g,c){
  panel(c,300,150,680,420);
  text(c,'?  MYSTERY  ?',640,204,20,'#b388ff');
  text(c,g.event.title,640,248,34,'#ffd9a0');
  wrap(c,g.event.body,640,310,560,19,'#f0e4cb',27);
  if(!g.event.done){
    button(g,c,370,404,540,54,g.event.a,'event','a',{size:18});
    button(g,c,370,474,540,54,g.event.b,'event','b',{size:18,color:'#5a3d8a'});
  }else{
    text(c,'The atlas turns a page…',640,440,19,'#a7ecd4');
    button(g,c,545,486,190,50,'Continue ▸','leave',null,{size:18});
  }
}
export function drawTreasure(g,c){
  panel(c,340,170,600,380);
  text(c,'✦  TREASURE  ✦',640,226,34,'#ffd166');
  const r=g.reward.relic;
  c.fillStyle='#8a5a33';rr(c,560,282,160,96,12);c.fill();c.strokeStyle='#ffc978';c.lineWidth=3;c.stroke();
  c.fillStyle='#6e4525';rr(c,552,258,176,44,14);c.fill();c.stroke();
  c.fillStyle='#ffd166';c.beginPath();c.arc(640,318,17,0,7);c.fill();text(c,'✦',640,319,18,'#6b3410');
  if(r){text(c,`${RELICS[r].icon}  ${RELICS[r].name}`,640,418,26,'#ffe9b8');
    wrap(c,RELICS[r].text,640,454,480,17,'#f0e4cb');}
  else text(c,'A hoard of gold: +80 ◉',640,430,22,'#ffc857');
  button(g,c,530,486,220,52,'Claim ▸','claimtreasure',null,{size:20});
}
export function drawEnd(g,c,won){
  panel(c,290,130,700,460);
  text(c,won?'♛  THE ATLAS IS YOURS  ♛':'☾  THE PAGE BURNS  ☾',640,208,won?38:40,won?'#ffd166':'#ff8a96');
  if(won)drawPlayer(g,c,640,348,.95);else drawCreature(g,c,{shape:'warden',hue:18,idx:1,flash:0},640,340,1.05);
  wrap(c,won?'The Warden crumbles into blank pages. Mira redraws the world, one road at a time.'
            :`Mira falls on floor ${g.floor}. The atlas reshuffles — a new road, a new deck.`,
       640,486,580,18,'#f0e4cb',25);
  text(c,`Floors ${g.floor}/9 · Enemies defeated ${g.kills} · Cards played ${g.cardsPlayed} · Deck ${g.deck.length} · Best ${g.best}`,
       640,532,16,'#ffe9b8');
  button(g,c,500,556,280,54,'↻  NEW RUN','restart',null,{size:21});
}
export function drawOverlay(g,c){
  c.fillStyle='rgba(6,6,18,.78)';c.fillRect(0,0,W,H);
  if(g.overlay==='deck'||g.overlay==='remove'||g.overlay==='upgradepick'){
    panel(c,90,76,1100,576);
    const title=g.overlay==='deck'?`YOUR DECK (${g.deck.length} cards)`
      :g.overlay==='remove'?'Choose a card to REMOVE':'Choose a card to UPGRADE';
    text(c,title,640,116,28,'#ffd9a0');
    const cols=8;
    g.deck.forEach((card,i)=>{
      const x=185+(i%cols)*130,y=228+Math.floor(i/cols)*196;
      if(y>600)return;
      drawCard(g,c,card,x,y,112,{glow:g.hover&&g.hover.action==='deckcard'&&g.hover.data===i});
      if(g.overlay!=='deck')zone(g,x-56,y-80,112,160,'deckcard',i);});
    button(g,c,565,606,150,40,'Close ✕','closeoverlay',null,{size:16,color:'#3d5a80'});
  }else if(g.overlay==='help'){
    panel(c,300,110,680,500);
    text(c,'HOW TO PLAY',640,158,32,'#ffd9a0');
    const lines=[
      '⚔  Click a card (or press 1–9). Targeted cards then ask for an enemy.',
      '◉  Energy refills to 3 each turn. Unplayed cards are discarded.',
      '☠  Enemy intent bubbles show next turn: ⚔ attack, ◈ block, ↑ buff, ☾ curse.',
      '✦  Vulnerable = +50% damage taken. Weak = −25% damage dealt. Burn ticks each turn.',
      '🗺  Pick rooms on the atlas: battles, elites, rests, shops, mysteries, treasure.',
      '♛  Reach floor 9 and defeat The Atlas Warden to win the run.',
      '♪  Potions and relics sit in the top bar — click a potion in battle to use it.',
    ];
    lines.forEach((l,i)=>text(c,l,640,216+i*46,16.5,'#f0e4cb','center','normal'));
    button(g,c,565,548,150,42,'Close ✕','closeoverlay',null,{size:16,color:'#3d5a80'});
  }else if(g.overlay==='relic'){
    const r=RELICS[g.overlayData];
    panel(c,430,250,420,210);
    text(c,`${r.icon}  ${r.name}`,640,308,26,'#ffd9a0');
    wrap(c,r.text,640,356,340,18,'#f0e4cb',25);
    button(g,c,565,398,150,42,'Close ✕','closeoverlay',null,{size:16,color:'#3d5a80'});
  }
}
export function drawFx(g,c,dt){
  for(const p of g.particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=260*dt;p.life-=dt;
    c.globalAlpha=Math.max(0,p.life);c.fillStyle=p.color;
    c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill();}
  c.globalAlpha=1;g.particles=g.particles.filter(p=>p.life>0);
  for(const f of g.floaters){f.y-=46*dt;f.life-=dt*.75;
    c.save();c.globalAlpha=Math.max(0,Math.min(1,f.life));
    c.shadowColor='rgba(0,0,0,.8)';c.shadowBlur=6;
    text(c,f.text,f.x,f.y,25,f.color);c.restore();}
  g.floaters=g.floaters.filter(f=>f.life>0);
}
