import { enemyTypes } from './sprites.js'
export const reach = 226
// O motor guarda a vida em corações. Cada coração equivale a 20 pontos.
export const pointsPerHeart = 20
export const damageForWave = wave => Math.min(50,20+3*(wave-1))
export const speedForWave = wave => Math.min(480,200+28*(wave-1))
export function createFight() {
  return {hp:5, maxHp:5, waveStarted:0, wave:1, points:0, combo:0, best:0, kills:0, enemies:[], remaining:8,
    next:0, clock:0, cooldown:0, face:1, action:'', actionTime:0, freeze:0, rest:0, effects:[], spawnCount:0}
}
function action(g,kind,time) {
  g.action=kind
  g.actionDuration=time
  g.actionTime=time
}
export function hit(g,side) {
  if(!g.hp || g.cooldown>0 || g.rest>0) return
  g.face=side
  const e=g.enemies.find(e=>e.side===side && e.d<=reach)
  if(!e) {
    g.combo=0
    g.cooldown=.32
    action(g,'miss',.29)
    return 'miss'
  }
  g.combo++
  g.best=Math.max(g.best,g.combo)
  const perfect=e.d<125
  const gain=(perfect?150:100)*Math.min(5,1+Math.floor(g.combo/5))
  g.points+=gain
  g.cooldown=.105
  action(g,g.combo%3===0?'kick':'punch',.28)
  g.freeze=.045
  e.hp--
  e.stun=.17
  g.effects.push({type:e.type,side,d:e.d,t:0,kind:e.hp?'block':'hit',perfect,gain})
  if(e.hp) e.d=Math.min(210,e.d+40)
  else {
    g.enemies.splice(g.enemies.indexOf(e),1)
    g.kills++
  }
  return perfect?'perfect':'hit'
}
export function tick(g,dt,random=Math.random) {
  if(!g.hp) return
  if(g.freeze>0){g.freeze-=dt;return}
  g.clock+=dt
  g.cooldown=Math.max(0,g.cooldown-dt)
  g.actionTime=Math.max(0,g.actionTime-dt)
  if(!g.actionTime) g.action=''
  g.effects=g.effects.filter(e=>(e.t+=dt)<.55)
  if(g.rest>0){
    g.rest-=dt
    if(g.rest<=0){
      g.wave++
      g.waveStarted=g.clock
      g.remaining=6+2*g.wave
      g.next=0
    }
    return
  }
  const speed=speedForWave(g.wave)
  g.next-=dt
  if(g.remaining && g.next<=0) {
    const side=g.spawnCount<2 ? (g.spawnCount===0?-1:1) : (random()<.5?-1:1)
    const hp=g.wave>=2 && g.remaining%5===0?2:1
    const unlocked=Math.min(g.wave,enemyTypes.length)
    const type=enemyTypes[(g.spawnCount+g.wave-1)%unlocked]
    g.enemies.push({type,side,d:680,hp,maxHp:hp,stun:0})
    g.spawnCount++
    g.remaining--
    g.next=Math.max(.46,1.32-.105*g.wave)*(.85+random()*.32)
  }
  for(const e of g.enemies) {
    e.stun=Math.max(0,e.stun-dt)
    e.d-=speed*dt
    if(e.d<=65) {
      const damage=damageForWave(g.wave)
      const remaining=Math.round(g.hp*pointsPerHeart)-damage
      g.hp=Math.max(0,remaining)/pointsPerHeart
      g.combo=0
      g.face=e.side
      action(g,'hurt',.33)
      g.effects.push({type:e.type,side:e.side,d:65,t:0,kind:'hurt',damage})
    }
  }
  g.enemies=g.enemies.filter(e=>e.d>65)
  if(!g.remaining&&!g.enemies.length) g.rest=1.5
}
