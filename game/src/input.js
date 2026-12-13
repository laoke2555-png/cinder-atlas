// Mouse + keyboard input: translates click zones from render.js into rules.
import { enterNode, needsTarget, nodeById, playCard, endTurn, usePotion,
         gainRelic, resolveEvent, say } from './state.js';
import { sfx } from './audio.js';

export function attachInput(g, canvas, restart) {
  const pos = ev => {
    const r = canvas.getBoundingClientRect();
    return { x:(ev.clientX-r.left)*1280/r.width, y:(ev.clientY-r.top)*720/r.height };
  };
  const zoneAt = p => [...g.zones].reverse().find(z =>
    p.x>=z.x && p.x<=z.x+z.w && p.y>=z.y && p.y<=z.y+z.h);
  canvas.addEventListener('mousemove', ev => { g.hover = zoneAt(pos(ev)) || null; });
  canvas.addEventListener('contextmenu', ev => { ev.preventDefault(); g.selected=-1; g.potionSel=-1; });
  canvas.addEventListener('click', ev => {
    const z = zoneAt(pos(ev)); if (!z) return;
    act(g, z.action, z.data, restart);
  });
  window.addEventListener('keydown', ev => {
    const k = ev.key.toLowerCase();
    if (k==='escape') { g.overlay=null; g.selected=-1; g.potionSel=-1; return; }
    if (g.overlay) { if (k==='d'||k==='h') g.overlay=null; return; }
    if (g.screen==='title' && (k==='enter'||k===' ')) return act(g,'start',null,restart);
    if ((g.screen==='victory'||g.screen==='gameover') && k==='r') return restart();
    if (k==='d') g.overlay='deck';
    if (k==='h') g.overlay='help';
    if (k==='m') g.muted=!g.muted;
    if (g.screen!=='battle') return;
    if (k===' '||k==='enter') { ev.preventDefault(); act(g,'endturn',null,restart); }
    const n = parseInt(k,10);
    if (n>=1 && n<=g.combat.hand.length) act(g,'card',n-1,restart);
    if (k==='tab') { ev.preventDefault();
      const alive=g.combat.enemies.filter(e=>!e.dead);
      if (g.selected>=0 && alive.length) act(g,'enemy',g.combat.enemies.indexOf(alive[0]),restart); }
  });
}

export function act(g, action, data, restart) {
  if (!g.muted && action!=='card') sfx.click();
  switch (action) {
    case 'start': g.screen='map'; say(g,'Chart your road.'); break;
    case 'restart': restart(); break;
    case 'mute': g.muted=!g.muted; break;
    case 'deck': g.overlay='deck'; break;
    case 'help': g.overlay='help'; break;
    case 'relic': g.overlay='relic'; g.overlayData=data; break;
    case 'closeoverlay': g.overlay=null; break;
    case 'node': enterNode(g, nodeById(g,data)); break;
    case 'card': {
      const card=g.combat.hand[data]; if(!card) break;
      if (needsTarget(card)) {
        if (g.selected===data) g.selected=-1;
        else { g.selected=data; g.potionSel=-1; if(!g.muted)sfx.draw(); }
      } else if (playCard(g,data,null) && !g.muted) sfx.play();
      break; }
    case 'enemy': {
      const e=g.combat.enemies[data]; if(!e||e.dead) break;
      if (g.potionSel>=0) { if(usePotion(g,g.potionSel,e)&&!g.muted)sfx.hit(); }
      else if (g.selected>=0) { if(playCard(g,g.selected,e)&&!g.muted)sfx.hit(); }
      break; }
    case 'potion': {
      if (g.screen!=='battle') { say(g,'Potions are for battle.'); break; }
      const id=g.potions[data];
      if (id==='fire') g.potionSel = g.potionSel===data?-1:data;
      else if (usePotion(g,data,null)&&!g.muted) sfx.gold();
      break; }
    case 'endturn': endTurn(g); if(!g.muted)sfx.hurt(); break;
    case 'reward': {
      g.deck.push(g.reward.choices[data]);
      if (g.reward.relic) gainRelic(g,g.reward.relic);
      if (g.reward.potion && g.potions.length<3) g.potions.push(g.reward.potion);
      g.screen='map'; if(!g.muted)sfx.gold(); break; }
    case 'skipreward': {
      if (g.reward.relic) gainRelic(g,g.reward.relic);
      if (g.reward.potion && g.potions.length<3) g.potions.push(g.reward.potion);
      g.screen='map'; break; }
    case 'rest': g.hp=Math.min(g.maxHp,g.hp+Math.round(g.maxHp*.3)); g.screen='map'; break;
    case 'upgrade': g.overlay='upgradepick'; break;
    case 'deckcard': {
      if (g.overlay==='upgradepick') { g.deck[data].up=true; g.overlay=null; g.screen='map'; }
      if (g.overlay==='remove') { g.deck.splice(data,1); g.overlay=null; }
      break; }
    case 'shopcard': {
      const item=g.shop.cards[data];
      if (item && g.gold>=item.price) { g.gold-=item.price;
        g.deck.push({id:item.id,up:item.up}); g.shop.cards[data]=null; if(!g.muted)sfx.gold(); }
      break; }
    case 'shoprelic':
      if (g.gold>=g.shop.relicPrice) { g.gold-=g.shop.relicPrice;
        gainRelic(g,g.shop.relic); g.shop.relic=null; } break;
    case 'shoppotion':
      if (g.gold>=g.shop.potionPrice && g.potions.length<3) { g.gold-=g.shop.potionPrice;
        g.potions.push(g.shop.potion); g.shop.potion=null; } break;
    case 'shopremove':
      if (g.gold>=g.shop.removePrice) { g.gold-=g.shop.removePrice;
        g.shop.removed=true; g.overlay='remove'; } break;
    case 'event': resolveEvent(g,data); break;
    case 'claimtreasure':
      if (g.reward.relic) gainRelic(g,g.reward.relic); else g.gold+=80;
      g.screen='map'; if(!g.muted)sfx.gold(); break;
    case 'leave': g.screen='map'; break;
  }
}
