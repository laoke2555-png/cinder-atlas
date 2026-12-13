// Deterministic screenshot states (?shot=battle|map|reward|boss&seed=ember).
// These set up real game states through the same rules the player uses.
import { startCombat, gainRelic } from './state.js';
import { ENEMIES } from './cards.js';

export function applyShot(g, shot) {
  g.time = 2.4;
  if (shot==='title') { g.screen='title'; return; }
  // a mid-run hero for every other shot
  g.floor=4; g.hp=54; g.gold=137;
  g.deck.push({id:'wildfire',up:false},{id:'stoke',up:true},{id:'brand',up:false},
              {id:'sketch',up:false},{id:'riposte',up:false},{id:'chain',up:false});
  gainRelic(g,'quill'); gainRelic(g,'compass');
  g.potions=['fire','surge'];
  g.map.filter(n=>n.row<3).forEach(n=>n.done=true);
  const here=g.map.find(n=>n.row===3); here.done=true; g.node=here.id;
  if (shot==='map') { g.screen='map'; return; }
  if (shot==='reward') {
    g.reward={ kind:'combat', gold:34, relic:null, potion:'tonic',
      choices:[{id:'meteor',up:false},{id:'phoenix',up:false},{id:'timefold',up:true}] };
    g.screen='reward'; return;
  }
  if (shot==='boss') {
    g.floor=9; g.hp=61;
    startCombat(g,'boss');
    g.combat.hand=[{id:'meteor',up:false},{id:'guard',up:true},{id:'brand',up:false},
                   {id:'kindle',up:false},{id:'wildfire',up:false}];
    g.combat.enemies[0].hp=112; g.combat.enemies[0].vulnerable=2; g.combat.enemies[0].burn=3;
    g.combat.block=9; g.combat.strength=2; g.message='The Warden is Vulnerable — strike now!';
    return;
  }
  // battle (cover): two enemies with readable intents, a tempting hand
  startCombat(g,'elite');
  g.combat.enemies.forEach(e=>{ e.move=ENEMIES[e.id].moves.findIndex(m=>m.kind==='attack'||m.kind==='multi'); });
  if (g.combat.enemies[1]) { g.combat.enemies[1].hp-=9; g.combat.enemies[1].burn=2; }
  g.combat.hand=[{id:'flare',up:false},{id:'brand',up:true},{id:'cinder',up:false},
                 {id:'stoke',up:false},{id:'bulwark',up:false}];
  g.combat.energy=3; g.combat.block=6; g.combat.turn=3;
  g.message='Turn 3 — your move.';
}
