// Run state, map generation and combat rules for Cinder Atlas.
import { Rng } from './random.js';
import { CARDS, ENEMIES, ENCOUNTERS, REWARD_POOL, RELICS, POTIONS, cardDef } from './cards.js';

export const NODE_META = {
  battle:  { icon:'⚔', label:'Battle',   color:'#ff8a5c' },
  elite:   { icon:'♜', label:'Elite',    color:'#ff5d73' },
  rest:    { icon:'☾', label:'Rest',     color:'#57c7a3' },
  shop:    { icon:'⚖', label:'Shop',     color:'#ffc857' },
  event:   { icon:'?', label:'Mystery',  color:'#b388ff' },
  treasure:{ icon:'✦', label:'Treasure', color:'#ffd166' },
  boss:    { icon:'♛', label:'THE WARDEN', color:'#ff4757' },
};

export function newRun(seed) {
  const rng = new Rng(seed);
  const g = {
    seed, rng, screen:'title', time:0, message:'', hover:null, zones:[],
    hp:72, maxHp:72, gold:99, floor:0, deck:[], relics:['lantern'], potions:['fire'],
    map:[], node:null, combat:null, reward:null, shop:null, event:null,
    selected:-1, potionSel:-1, overlay:null, log:[], floaters:[], particles:[],
    shake:0, kills:0, cardsPlayed:0, best:+(localStorage.getItem('cinder-atlas-best')||0),
    muted:false, seedText:String(seed),
  };
  for (let i=0;i<5;i++) g.deck.push({id:'spark',up:false});
  for (let i=0;i<4;i++) g.deck.push({id:'guard',up:false});
  g.deck.push({id:'flare',up:false},{id:'kindle',up:false});
  g.map = buildMap(rng);
  return g;
}

// Branching atlas: 9 rows of rooms, edges to the next row, boss at the top.
export function buildMap(rng) {
  const rows = [];
  const kinds = ['battle','battle','battle','battle','event','event','elite','rest','shop','treasure'];
  for (let r=0;r<9;r++) {
    const count = r===8 ? 1 : r===0||r===7 ? (r===0?3:2) : rng.int(2,3);
    const row = [];
    for (let i=0;i<count;i++) {
      let kind = 'battle';
      if (r===8) kind='boss';
      else if (r===7) kind = i===0 ? 'rest' : 'treasure';
      else if (r>=2) { kind = rng.pick(kinds);
        if (kind!=='battle' && row.some(n=>n.kind===kind)) kind='battle'; }
      if (r===3 && i===0) kind='elite';
      if (r===5 && i===count-1) kind='shop';
      row.push({ id:`${r}-${i}`, row:r, col:i, kind, x:0, y:0, next:[], done:false });
    }
    rows.push(row);
  }
  rows.forEach((row,r)=>{
    row.forEach((n,i)=>{ n.x = 640 + (i-(row.length-1)/2)*250; n.y = 630 - r*52; });
    if (r<8) row.forEach((n,i)=>{
      const nxt = rows[r+1];
      const near = nxt.map((m,j)=>[Math.abs(j/(Math.max(1,nxt.length-1)||1) - i/(Math.max(1,row.length-1)||1)),m])
                      .sort((a,b)=>a[0]-b[0]);
      n.next = [...new Set(near.slice(0, rng.chance(.55)?2:1).map(x=>x[1].id))];
    });
  });
  // guarantee every node is reachable from below
  for (let r=1;r<9;r++) for (const n of rows[r])
    if (!rows[r-1].some(p=>p.next.includes(n.id)))
      rows[r-1][Math.min(rows[r-1].length-1,n.col)].next.push(n.id);
  return rows.flat();
}
export const nodeById = (g,id)=>g.map.find(n=>n.id===id);
export function availableNodes(g) {
  if (!g.node) return g.map.filter(n=>n.row===0);
  return nodeById(g,g.node).next.map(id=>nodeById(g,id));
}

export function enterNode(g, node) {
  g.node = node.id; g.floor = node.row + 1; node.done = true;
  if (node.kind==='battle'||node.kind==='elite'||node.kind==='boss') startCombat(g, node.kind);
  else if (node.kind==='rest') { g.screen='rest'; }
  else if (node.kind==='shop') { g.shop = makeShop(g); g.screen='shop'; }
  else if (node.kind==='treasure') { g.reward = { kind:'treasure', relic:randomRelic(g) }; g.screen='treasure'; }
  else { g.event = makeEvent(g); g.screen='event'; }
}

function randomRelic(g) {
  const left = Object.keys(RELICS).filter(r=>!g.relics.includes(r));
  return left.length ? g.rng.pick(left) : null;
}
export function gainRelic(g,id) {
  if (!id || g.relics.includes(id)) return;
  g.relics.push(id);
  if (id==='heart') { g.maxHp+=12; g.hp=Math.min(g.maxHp,g.hp+12); }
}

export function startCombat(g, kind) {
  const scale = kind==='boss' ? 1 : 1 + g.floor*0.06 + (kind==='elite'?0.22:0);
  const ids = g.rng.pick(ENCOUNTERS[kind]);
  const enemies = ids.map((id,i)=>{
    const d = ENEMIES[id], hp = Math.round(d.hp*scale);
    return { id, name:d.name, shape:d.shape, hue:d.hue, boss:!!d.boss, hp, maxHp:hp,
             block:0, strength:0, vulnerable:0, weak:0, burn:0, move:g.rng.int(0,d.moves.length-1),
             x:0, flash:0, dead:false, idx:i };
  });
  g.combat = { kind, enemies, turn:1, energy:3, block:0, strength:0, plated:0,
               weak:0, vulnerable:0, drawPile:g.rng.shuffle(g.deck.map(c=>({...c}))),
               hand:[], discard:[], exhaust:[], firstAttack:true, busy:0 };
  if (g.relics.includes('lantern')) g.combat.block += 6;
  if (g.relics.includes('hourglass')) g.combat.energy += 1;
  drawCards(g, g.relics.includes('compass') ? 6 : 5);
  g.screen='battle'; g.selected=-1;
  say(g, kind==='boss' ? 'The Atlas Warden bars the last page!' : `${enemies.map(e=>e.name).join(' & ')} appear!`);
}
export function drawCards(g,n) {
  const c=g.combat;
  for (let i=0;i<n;i++) {
    if (!c.drawPile.length) { c.drawPile=g.rng.shuffle(c.discard); c.discard=[]; }
    if (!c.drawPile.length || c.hand.length>=10) return;
    c.hand.push(c.drawPile.pop());
  }
}
export function say(g,text){ g.message=text; g.log.unshift(text); g.log=g.log.slice(0,5); }
export function floater(g,x,y,text,color='#fff'){ g.floaters.push({x,y,text,color,life:1}); }
export function burst(g,x,y,color,n=14){
  for(let i=0;i<n;i++){ const a=g.rng.next()*6.28,s=g.rng.int(30,170);
    g.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-40,life:g.rng.next()*.7+.3,color,r:g.rng.int(2,5)}); }
}

function damageEnemy(g,e,amount) {
  if (e.dead) return;
  let dmg = amount;
  if (e.vulnerable>0) dmg = Math.round(dmg*1.5);
  const blocked = Math.min(e.block,dmg); e.block-=blocked; dmg-=blocked;
  e.hp-=dmg; e.flash=1; g.shake=Math.max(g.shake, dmg>=14?7:3);
  floater(g,e.x,235, blocked&&!dmg?'Blocked':`-${dmg}`,'#ffd166'); burst(g,e.x,300,'#ffb35c',dmg>10?20:10);
  if (e.hp<=0 && !e.dead) { e.dead=true; e.hp=0; g.kills++; floater(g,e.x,200,'DEFEATED','#57c7a3'); burst(g,e.x,300,'#57c7a3',30); }
}
function damagePlayer(g,amount,source) {
  const c=g.combat; let dmg=amount;
  if (source && source.weak>0) dmg=Math.floor(dmg*0.75);
  if (c.vulnerable>0) dmg=Math.round(dmg*1.5);
  const blocked=Math.min(c.block,dmg); c.block-=blocked; dmg-=blocked;
  g.hp-=dmg; g.shake=Math.max(g.shake,dmg>0?6:2);
  floater(g,255,250,dmg?`-${dmg}`:'Blocked',dmg?'#ff6b81':'#9fd8ff'); burst(g,255,330,'#ff8a5c',12);
  if (source && g.relics.includes('thorn') && amount>0) damageEnemy(g,source,3);
}

export function needsTarget(card){ const f=cardDef(card).fx; return !!(f.dmg && !f.aoe); }
export function playCard(g, handIndex, target) {
  const c=g.combat, card=c.hand[handIndex]; if(!card) return false;
  const def=cardDef(card), f=def.fx;
  if (def.cost>c.energy) { say(g,'Not enough Energy!'); return false; }
  c.energy-=def.cost; c.hand.splice(handIndex,1); g.selected=-1; g.cardsPlayed++;
  const targets = f.aoe ? c.enemies.filter(e=>!e.dead) : (target?[target]:[]);
  if (f.dmg) for (const e of targets) for (let h=0;h<(f.hits||1);h++) {
    let dmg=f.dmg+c.strength;
    if (c.firstAttack && g.relics.includes('quill')) dmg+=4;
    if (f.execute && e.vulnerable>0) dmg*=2;
    damageEnemy(g,e,dmg);
  }
  if (def.type==='Attack') c.firstAttack=false;
  for (const e of targets) {
    if (f.vulnerable) e.vulnerable+=f.vulnerable;
    if (f.weak) e.weak+=f.weak;
    if (f.burn) e.burn+=f.burn;
  }
  if (f.block) c.block+=f.block;
  if (f.doubleBlock) c.block*=2;
  if (f.strength) c.strength+=f.strength;
  if (f.plated) c.plated+=f.plated;
  if (f.energy) c.energy+=f.energy;
  if (f.heal) { g.hp=Math.min(g.maxHp,g.hp+f.heal); floater(g,255,220,`+${f.heal}`,'#57c7a3'); }
  if (f.draw) drawCards(g,f.draw);
  (f.exhaust?c.exhaust:c.discard).push(card);
  say(g,`Played ${def.name}.`);
  checkCombatEnd(g);
  return true;
}

export function usePotion(g,index,target) {
  const id=g.potions[index]; if(!id) return false;
  if (id==='fire') { if(!target) return false; damageEnemy(g,target,14); }
  if (id==='tonic') g.hp=Math.min(g.maxHp,g.hp+12);
  if (id==='surge') g.combat.energy+=2;
  if (id==='shield') g.combat.block+=14;
  say(g,`Used ${POTIONS[id].name}.`); g.potions.splice(index,1); g.potionSel=-1;
  checkCombatEnd(g); return true;
}

export function endTurn(g) {
  const c=g.combat; if(!c||c.busy>0) return;
  c.discard.push(...c.hand); c.hand=[]; g.selected=-1;
  for (const e of c.enemies) {
    if (e.dead) continue;
    if (e.burn>0) { e.hp-=e.burn; floater(g,e.x,215,`Burn -${e.burn}`,'#ff9f43'); e.burn--; if(e.hp<=0){e.dead=true;e.hp=0;g.kills++;} }
    if (e.dead) continue;
    const move=ENEMIES[e.id].moves[e.move % ENEMIES[e.id].moves.length];
    if (move.kind==='attack') damagePlayer(g,move.n+e.strength,e);
    if (move.kind==='multi') for(let h=0;h<move.hits;h++) damagePlayer(g,move.n+e.strength,e);
    if (move.kind==='defend') { e.block+=move.n; floater(g,e.x,235,`+${move.n} Block`,'#9fd8ff'); }
    if (move.kind==='buff') { e.strength+=move.n; floater(g,e.x,235,`+${move.n} Strength`,'#ff6b81'); }
    if (move.kind==='debuff') { c[move.status]+=move.n; floater(g,255,220,move.label,'#b388ff'); }
    if (move.burn) { g.hp-=move.burn; floater(g,255,200,`Burn -${move.burn}`,'#ff9f43'); }
    e.move++;
    if (e.vulnerable>0)e.vulnerable--; if(e.weak>0)e.weak--;
    if (g.hp<=0) return gameOver(g);
  }
  if (checkCombatEnd(g)) return;
  c.turn++; c.energy=3; c.block=c.plated;
  if (c.weak>0)c.weak--; if(c.vulnerable>0)c.vulnerable--;
  drawCards(g,5); say(g,`Turn ${c.turn} — your move.`);
}

function checkCombatEnd(g) {
  const c=g.combat;
  if (!c || !c.enemies.every(e=>e.dead)) return false;
  if (g.relics.includes('teapot')) g.hp=Math.min(g.maxHp,g.hp+4);
  let gold = c.kind==='boss'?120:c.kind==='elite'?g.rng.int(55,80):g.rng.int(22,40);
  if (g.relics.includes('bell')) gold=Math.round(gold*1.25);
  g.gold+=gold;
  if (c.kind==='boss') { g.screen='victory'; saveBest(g); return true; }
  const choices=[]; const pool=[...REWARD_POOL];
  for(let i=0;i<3;i++){ const id=pool.splice(g.rng.int(0,pool.length-1),1)[0]; choices.push({id,up:false}); }
  g.reward={ kind:'combat', gold, choices,
             relic: c.kind==='elite'?randomRelic(g):null,
             potion: g.rng.chance(.4)&&g.potions.length<3?g.rng.pick(Object.keys(POTIONS)):null };
  g.screen='reward'; return true;
}
function saveBest(g){ const s=g.floor*100+g.kills*25+g.deck.length; if(s>g.best){g.best=s;localStorage.setItem('cinder-atlas-best',s);} }
export function gameOver(g){ g.hp=0; g.screen='gameover'; saveBest(g); }

export function makeShop(g) {
  const cards=g.rng.shuffle(REWARD_POOL).slice(0,4).map(id=>({id,up:g.rng.chance(.25),
    price: CARDS[id].rarity==='rare'?150:CARDS[id].rarity==='uncommon'?90:55}));
  return { cards, relic:randomRelic(g), relicPrice:160,
           potion:g.rng.pick(Object.keys(POTIONS)), potionPrice:45, removePrice:75, removed:false };
}
const EVENTS=[
 {title:'The Singing Margin',body:'A doodle in the margin hums a tune only burnt pages remember.',
  a:'Sing along (+14 HP)',b:'Tear out the page (gain a random rare card)'},
 {title:'A Merchant of Ashes',body:'“Memories for gold, traveller. Yours look heavy.”',
  a:'Sell a memory (+70 gold, -6 HP)',b:'Refuse politely (heal 8)'},
 {title:'The Folded Shrine',body:'An origami shrine smoulders at the crossroads of two maps.',
  a:'Offer 30 gold (upgrade a random card)',b:'Pray (gain a relic, -8 HP)'},
 {title:'Ink-Stained Fountain',body:'The water writes your name, then crosses it out.',
  a:'Drink deeply (heal 20, gain Weak next combat… simply heal)',b:'Bottle it (gain a potion)'},
];
export function makeEvent(g){ return {...g.rng.pick(EVENTS), done:false}; }
export function resolveEvent(g,choice) {
  const e=g.event; if(e.done) return; e.done=true;
  const rare=REWARD_POOL.filter(id=>CARDS[id].rarity==='rare');
  if(e.title.startsWith('The Singing')) choice==='a'?g.hp=Math.min(g.maxHp,g.hp+14):g.deck.push({id:g.rng.pick(rare),up:false});
  else if(e.title.startsWith('A Merchant')) choice==='a'?(g.gold+=70,g.hp-=6):g.hp=Math.min(g.maxHp,g.hp+8);
  else if(e.title.startsWith('The Folded')) {
    if(choice==='a'&&g.gold>=30){g.gold-=30;const c=g.rng.pick(g.deck.filter(c=>!c.up));if(c)c.up=true;}
    else { gainRelic(g,randomRelic(g)); g.hp-=8; }
  } else choice==='a'?g.hp=Math.min(g.maxHp,g.hp+20):(g.potions.length<3&&g.potions.push(g.rng.pick(Object.keys(POTIONS))));
  if(g.hp<=0) gameOver(g);
}
export function intentOf(e){
  const m=ENEMIES[e.id].moves[e.move%ENEMIES[e.id].moves.length];
  if(m.kind==='attack') return {icon:'⚔',label:`${m.n+e.strength}`,text:`Attacks for ${m.n+e.strength}`,color:'#ff6b81'};
  if(m.kind==='multi') return {icon:'⚔',label:`${m.n+e.strength}×${m.hits}`,text:`Attacks ${m.hits}× for ${m.n+e.strength}`,color:'#ff6b81'};
  if(m.kind==='defend') return {icon:'◈',label:`${m.n}`,text:`Gains ${m.n} Block`,color:'#9fd8ff'};
  if(m.kind==='buff') return {icon:'↑',label:`+${m.n}`,text:`${m.label}: +${m.n} Strength`,color:'#ffc857'};
  return {icon:'☾',label:`${m.n}`,text:`${m.label}: ${m.n} ${m.status}`,color:'#b388ff'};
}
