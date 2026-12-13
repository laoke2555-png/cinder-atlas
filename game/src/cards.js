// Card, relic, potion and enemy definitions for Cinder Atlas.
// Effect fields are read by combat.js: dmg/hits, block, draw, energy,
// vulnerable, weak, burn (damage over time), strength, heal, aoe, exhaust.
export const CARDS = {
  spark:      { name:'Spark Jab',    cost:1, type:'Attack', rarity:'starter', icon:'✦', hue:28,
                text:'Deal 6 damage.', fx:{ dmg:6 }, up:{ dmg:9 } },
  guard:      { name:'Ink Guard',    cost:1, type:'Skill',  rarity:'starter', icon:'◈', hue:210,
                text:'Gain 5 Block.', fx:{ block:5 }, up:{ block:8 } },
  flare:      { name:'Flare Arc',    cost:1, type:'Attack', rarity:'common', icon:'☄', hue:16,
                text:'Deal 4 damage twice.', fx:{ dmg:4, hits:2 }, up:{ dmg:6, hits:2 } },
  kindle:     { name:'Kindle',       cost:0, type:'Skill',  rarity:'common', icon:'♨', hue:42,
                text:'Gain 1 Energy. Exhaust.', fx:{ energy:1, exhaust:true }, up:{ energy:2, exhaust:true } },
  sketch:     { name:'Quick Sketch', cost:1, type:'Skill',  rarity:'common', icon:'✎', hue:190,
                text:'Draw 2 cards.', fx:{ draw:2 }, up:{ draw:3 } },
  cinder:     { name:'Cinder Veil',  cost:1, type:'Skill',  rarity:'common', icon:'☁', hue:265,
                text:'Apply 2 Weak. Gain 4 Block.', fx:{ weak:2, block:4 }, up:{ weak:3, block:6 } },
  brand:      { name:'Brand Mark',   cost:1, type:'Attack', rarity:'common', icon:'♞', hue:350,
                text:'Deal 5. Apply 2 Vulnerable.', fx:{ dmg:5, vulnerable:2 }, up:{ dmg:7, vulnerable:3 } },
  emberbite:  { name:'Ember Bite',   cost:1, type:'Attack', rarity:'common', icon:'♜', hue:8,
                text:'Deal 3. Apply 3 Burn.', fx:{ dmg:3, burn:3 }, up:{ dmg:5, burn:4 } },
  bulwark:    { name:'Atlas Bulwark',cost:2, type:'Skill',  rarity:'common', icon:'⬢', hue:205,
                text:'Gain 12 Block.', fx:{ block:12 }, up:{ block:16 } },
  tailwind:   { name:'Tailwind',     cost:1, type:'Skill',  rarity:'common', icon:'≋', hue:160,
                text:'Draw 1. Gain 1 Energy.', fx:{ draw:1, energy:1 }, up:{ draw:2, energy:1 } },
  wildfire:   { name:'Wildfire',     cost:2, type:'Attack', rarity:'uncommon', icon:'♨', hue:22, aoe:true,
                text:'Deal 8 to ALL enemies. Apply 2 Burn.', fx:{ dmg:8, burn:2, aoe:true }, up:{ dmg:11, burn:3, aoe:true } },
  stoke:      { name:'Stoke the Core',cost:1,type:'Power',  rarity:'uncommon', icon:'☀', hue:36,
                text:'Gain 2 Strength.', fx:{ strength:2 }, up:{ strength:3 } },
  parchment:  { name:'Parchment Skin',cost:1,type:'Power',  rarity:'uncommon', icon:'❧', hue:95,
                text:'At turn start, gain 3 Block.', fx:{ plated:3 }, up:{ plated:5 } },
  riposte:    { name:'Riposte',      cost:1, type:'Attack', rarity:'uncommon', icon:'⚔', hue:200,
                text:'Deal 7. Gain 5 Block.', fx:{ dmg:7, block:5 }, up:{ dmg:10, block:7 } },
  chain:      { name:'Chain Lightning',cost:2,type:'Attack',rarity:'uncommon', icon:'⚡', hue:52, aoe:true,
                text:'Deal 6 to ALL enemies twice.', fx:{ dmg:6, hits:2, aoe:true }, up:{ dmg:8, hits:2, aoe:true } },
  siphon:     { name:'Siphon Ink',   cost:1, type:'Attack', rarity:'uncommon', icon:'☾', hue:280,
                text:'Deal 6. Heal 3 HP.', fx:{ dmg:6, heal:3 }, up:{ dmg:9, heal:5 } },
  fortify:    { name:'Fortify',      cost:1, type:'Skill',  rarity:'uncommon', icon:'♟', hue:215,
                text:'Double your Block.', fx:{ doubleBlock:true }, up:{ doubleBlock:true, draw:1 } },
  prophecy:   { name:'Prophecy',     cost:0, type:'Skill',  rarity:'uncommon', icon:'◉', hue:300,
                text:'Draw 2. Exhaust.', fx:{ draw:2, exhaust:true }, up:{ draw:3, exhaust:true } },
  meteor:     { name:'Meteor Margin',cost:3, type:'Attack', rarity:'rare', icon:'✹', hue:14,
                text:'Deal 24 damage.', fx:{ dmg:24 }, up:{ dmg:32 } },
  phoenix:    { name:'Phoenix Page', cost:2, type:'Skill',  rarity:'rare', icon:'♛', hue:32,
                text:'Heal 10. Draw 2. Exhaust.', fx:{ heal:10, draw:2, exhaust:true }, up:{ heal:14, draw:3, exhaust:true } },
  supernova:  { name:'Supernova',    cost:3, type:'Attack', rarity:'rare', icon:'✺', hue:48, aoe:true,
                text:'Deal 16 to ALL enemies.', fx:{ dmg:16, aoe:true }, up:{ dmg:22, aoe:true } },
  timefold:   { name:'Time Fold',    cost:1, type:'Skill',  rarity:'rare', icon:'∞', hue:175,
                text:'Gain 2 Energy. Draw 1.', fx:{ energy:2, draw:1 }, up:{ energy:3, draw:1 } },
  execution:  { name:'Final Edit',   cost:2, type:'Attack', rarity:'rare', icon:'✂', hue:340,
                text:'Deal 12. Double vs Vulnerable.', fx:{ dmg:12, execute:true }, up:{ dmg:16, execute:true } },
  aegis:      { name:'Aegis of Maps',cost:2, type:'Power',  rarity:'rare', icon:'✜', hue:225,
                text:'Gain 8 Block now and each turn.', fx:{ block:8, plated:4 }, up:{ block:12, plated:6 } },
};
export const REWARD_POOL = Object.keys(CARDS).filter(id => CARDS[id].rarity !== 'starter');
export const RARITY_COLOR = { starter:'#9fb4c7', common:'#cfd8dc', uncommon:'#57c7a3', rare:'#ffc857' };

export const RELICS = {
  lantern:  { name:'Pocket Lantern', icon:'✦', text:'Start each combat with 6 Block.' },
  quill:    { name:'Iron Quill',     icon:'✎', text:'Your first Attack each combat deals +4.' },
  compass:  { name:'Cracked Compass',icon:'✧', text:'Draw 1 extra card on turn 1.' },
  teapot:   { name:'Ember Teapot',   icon:'♨', text:'Heal 4 HP after each combat.' },
  hourglass:{ name:'Ash Hourglass',  icon:'⧗', text:'Gain 1 Energy on turn 1.' },
  thorn:    { name:'Thorn Bookmark', icon:'♞', text:'Attackers take 3 damage.' },
  bell:     { name:'Cartographer Bell', icon:'♪', text:'+25% gold from combats.' },
  heart:    { name:'Paper Heart',    icon:'♥', text:'+12 Max HP. Heal 12.' },
};
export const POTIONS = {
  fire:   { name:'Fire Flask',  icon:'♨', text:'Deal 14 damage to an enemy.', targeted:true },
  tonic:  { name:'Ink Tonic',   icon:'✚', text:'Heal 12 HP.' },
  surge:  { name:'Surge Draught',icon:'⚡', text:'Gain 2 Energy.' },
  shield: { name:'Glass Aegis', icon:'◈', text:'Gain 14 Block.' },
};

// Enemy intents cycle; kind: attack/defend/buff/debuff/multi.
export const ENEMIES = {
  moth:    { name:'Cinder Moth',   hp:34, hue:32,  shape:'moth',
             moves:[{kind:'attack',n:7},{kind:'debuff',status:'weak',n:1,label:'Dust Veil'},{kind:'attack',n:9}] },
  imp:     { name:'Margin Imp',    hp:28, hue:350, shape:'imp',
             moves:[{kind:'multi',n:4,hits:2},{kind:'attack',n:8},{kind:'buff',n:2,label:'Scribble Fury'}] },
  golem:   { name:'Folio Golem',   hp:52, hue:205, shape:'golem',
             moves:[{kind:'defend',n:10},{kind:'attack',n:12},{kind:'attack',n:8}] },
  serpent: { name:'Ink Serpent',   hp:42, hue:160, shape:'serpent',
             moves:[{kind:'attack',n:6,burn:2},{kind:'attack',n:10},{kind:'debuff',status:'vulnerable',n:2,label:'Venom Ink'}] },
  knight:  { name:'Ashen Knight',  hp:64, hue:265, shape:'knight',
             moves:[{kind:'attack',n:11},{kind:'defend',n:12},{kind:'multi',n:5,hits:3}] },
  oracle:  { name:'Blind Oracle',  hp:46, hue:300, shape:'oracle',
             moves:[{kind:'debuff',status:'weak',n:2,label:'Blindfold'},{kind:'attack',n:13},{kind:'buff',n:3,label:'Foresight'}] },
  warden:  { name:'The Atlas Warden', hp:150, hue:18, shape:'warden', boss:true,
             moves:[{kind:'attack',n:14},{kind:'multi',n:6,hits:3},{kind:'defend',n:18},
                    {kind:'attack',n:18},{kind:'buff',n:3,label:'Burn the Maps'}] },
};
export const ENCOUNTERS = {
  battle: [['moth'],['imp','moth'],['serpent'],['imp','imp'],['golem'],['moth','serpent']],
  elite:  [['knight','imp'],['oracle','moth'],['golem','serpent']],
  boss:   [['warden']],
};
export function cardDef(card) {
  const base = CARDS[card.id];
  return card.up ? { ...base, name: base.name + '+', fx: base.up } : base;
}
export function cardText(card) {
  const d = cardDef(card), f = d.fx, parts = [];
  if (f.dmg) parts.push(`Deal ${f.dmg}${f.hits ? '×' + f.hits : ''}${f.aoe ? ' to ALL' : ''}.`);
  if (f.block) parts.push(`Gain ${f.block} Block.`);
  if (f.doubleBlock) parts.push('Double your Block.');
  if (f.draw) parts.push(`Draw ${f.draw}.`);
  if (f.energy) parts.push(`+${f.energy} Energy.`);
  if (f.vulnerable) parts.push(`Apply ${f.vulnerable} Vulnerable.`);
  if (f.weak) parts.push(`Apply ${f.weak} Weak.`);
  if (f.burn) parts.push(`Apply ${f.burn} Burn.`);
  if (f.strength) parts.push(`+${f.strength} Strength.`);
  if (f.plated) parts.push(`+${f.plated} Block each turn.`);
  if (f.heal) parts.push(`Heal ${f.heal} HP.`);
  if (f.execute) parts.push('Double vs Vulnerable.');
  if (f.exhaust) parts.push('Exhaust.');
  return parts.join(' ');
}
