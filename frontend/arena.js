import { pixelMarkup, drawPixelLabel } from './art.js'
import { createFight, tick, hit, reach } from './combat.js'
import { chosenMap, mapUrl } from './maps.js'
import { creatures, heroes, drawSprite } from './sprites.js'

const byId=id=>document.getElementById(id)
let audio, sound=localStorage.sound!=='off'
export function toggleSound(){
  sound=!sound
  localStorage.sound=sound?'on':'off'
  if(sound) tone('perfect')
  return sound
}
function tone(kind) {
  if(!sound || !window.AudioContext) return
  audio??=new AudioContext()
  if(audio.state==='suspended') audio.resume()
  const o=audio.createOscillator(),v=audio.createGain(),now=audio.currentTime
  o.type=kind==='hurt'?'sawtooth':'triangle'
  const base={miss:110,perfect:630,hit:310,hurt:136,start:430}[kind]
  o.frequency.setValueAtTime(base,now)
  o.frequency.exponentialRampToValueAtTime(kind==='start'?840:43,now+.12)
  v.gain.setValueAtTime(kind==='miss'?.08:.25,now)
  v.gain.exponentialRampToValueAtTime(.001,now+.2)
  o.connect(v).connect(audio.destination)
  o.start();o.stop(now+.21)
}

function label(c,str,x,y,size,color='#201c18'){
  drawPixelLabel(c,str,x,y,size,color,y<284)
}
function drawHealth(ctx,x,y,width,hp,maxHp,color){
  const left=Math.round(x-width/2),top=Math.round(y)
  ctx.fillStyle='#211a19'
  ctx.fillRect(left-2,top-2,width+4,10)
  ctx.fillStyle='#70615a'
  ctx.fillRect(left,top,width,6)
  ctx.fillStyle=color
  ctx.fillRect(left,top,Math.round(width*hp/maxHp),6)
}
function creatureY(type,time){
  if(creatures[type].flying) return 372+Math.sin(time*6)*11
  return 459
}

function drawCreature(ctx,enemy,game){
  const {type,side,d,hp,stun}=enemy
  const x=640+d*side
  const attack=Math.max(0,1-(d-65)/110)
  const y=creatureY(type,game.clock)
  let pose='run'
  let progress=(game.clock*1.55)%1
  if(stun>0){
    pose='hurt'
    progress=1-stun/.17
  }else if(attack>0){
    pose='attack1'
    progress=attack*.76
  }
  drawSprite(ctx,type,pose,x,y,-side,progress)
  drawHealth(ctx,x,y+7,42,hp,enemy.maxHp,'#ff7256')
}

function drawHero(ctx,g,profile){
  const id=profile.hero
  let pose='idle'
  let progress=g.clock%1
  let x=640
  if(!g.hp){
    pose='death'
    progress=g.defeat/.7
  }else if(g.action==='hurt'){
    pose='hurt'
    progress=1-g.actionTime/g.actionDuration
  }else if(g.action){
    const miss=g.action==='miss'
    const index=miss?0:(g.combo-1)%heroes[id].attacks
    pose='attack'+(index+1)
    const elapsed=1-g.actionTime/g.actionDuration
    progress=miss?elapsed:.32+elapsed*.68
    const distance=miss?32:Math.max(0,g.effects.at(-1).d-122)
    x+=g.face*distance*Math.min(1,g.actionTime*8)
  }
  ctx.fillStyle='#20130c70'
  ctx.beginPath()
  ctx.ellipse(x,460,57,6,0,0,Math.PI*2)
  ctx.fill()
  drawSprite(ctx,id,pose,x,460,g.face,progress,undefined,profile)
  drawHealth(ctx,x,482,76,g.hp,g.maxHp,'#80e294')
}

function paint(c,g,profile){
  c.save()
  c.clearRect(0,0,1280,560)
  if(g.freeze>0)c.translate(Math.sin(g.freeze*140)*5,2)
  for(const side of [-1,1]){
    const ready=g.enemies.find(e=>e.side===side && e.d<=reach)
    const x=640+side*reach
    c.fillStyle=ready?'#ef4126':'#faf1d7ab'
    c.fillRect(Math.min(640,x),466,reach,7)
    c.fillRect(x-2,443,5,30)
    if(ready)label(c,ready.hp===2?'2 GOLPES':'ATAQUE',640+side*143,245,22,'#861808')
  }
  for(const enemy of g.enemies) drawCreature(c,enemy,g)
  drawHero(c,g,profile)
  if(g.action==='miss')label(c,'ERRO',640,229,23,'#a32619')
  for(const e of g.effects){
    const p=e.t/.55,x=640+e.side*e.d
    c.save()
    c.globalAlpha=1-p
    if(e.kind==='hurt'){
      drawSprite(c,e.type,'attack1',x+e.side*70*p,creatureY(e.type,g.clock),-e.side,.76+.24*p)
      c.fillStyle='#d337214d';c.fillRect(0,0,1280,560)
      label(c,'−'+e.damage,640,220-70*p,32,'#b12415')
    }else{
      if(e.kind==='hit'){
        c.save()
        const y=creatureY(e.type,g.clock)
        c.translate(x+e.side*100*p,y-60-240*p*(1-p))
        drawSprite(c,e.type,'death',0,60,-e.side,p)
        c.restore()
      }
      for(let j=0;j<19;j++){
        const a=j*2.4,d=(40+p*138)*(1+.5*Math.sin(j))
        c.fillStyle=j%2?'#fff7c2':'#df3011'
        c.fillRect(x+d*Math.cos(a),340+d*Math.sin(a),7,6)
      }
      label(c,(e.perfect?'PERFEITO!  ':'')+'+'+e.gain,x,222-84*p,26,'#af2013')
    }
    c.restore()
  }
  if(g.rest>0) label(c,'ONDA '+g.wave+' CONCLUÍDA',640,145,36)
  else if(g.clock-g.waveStarted<2.5)label(c,'ONDA '+g.wave,640,112,36)
  c.restore()
}

export function play(profile,onPause,onFinish) {
  const g=createFight(), stage=byId('stage'), fixed=chosenMap()
  // O navegador anima o GIF atrás da superfície transparente de combate.
  const img=new Image()
  img.className='landscape'
  img.alt=''
  img.onerror=()=>{img.onerror=null;img.src=mapUrl(fixed.still)}
  img.src=mapUrl(fixed.gif)
  stage.append(img)
  g.defeat=0
  let paused=false, ended=false, frame, engine, lastLife=g.hp, previous=''
  const listeners=new AbortController()
  const listen=(target,event,fn)=>target.addEventListener(event,fn,{signal:listeners.signal})
  listen(stage,'pointerdown',e=>{
    const bounds=stage.getBoundingClientRect()
    strike(e.clientX<bounds.left+bounds.width/2?-1:1)
  })
  function strike(side){
    if(paused||ended) return
    const result=hit(g,side)
    if(result)tone(result)
  }
  function pause(){
    if(paused||ended)return
    paused=true
    onPause(()=>{paused=false},stop)
  }
  function stop(){
    ended=true
    listeners.abort()
    cancelAnimationFrame(frame)
    if(engine)engine.destroy(true)
    stage.replaceChildren()
  }
  function advance(ctx,dt){
    if(paused||ended)return
    for(let time=Math.min(.08,dt);time>0;time-=1/120) tick(g,Math.min(time,1/120))
    if(g.hp<lastLife)tone('hurt')
    lastLife=g.hp
    if(previous!==g.points){
      byId('score').innerHTML=pixelMarkup(g.points.toLocaleString('pt-BR')+' pts')
      previous=g.points
    }
    paint(ctx,g,profile)
    if(!g.hp){
      g.defeat+=Math.min(.08,dt)
      for(const effect of g.effects) effect.t+=Math.min(.08,dt)
      g.effects=g.effects.filter(effect=>effect.t<.55)
      if(g.defeat<.84)return
      ended=true
      queueMicrotask(()=>{
        stop()
        onFinish({fighter:profile.id,hero:profile.hero,outfit:profile.outfit,detail:profile.detail,points:g.points,combo:g.best,wave:g.wave})
      })
    }
  }
  const key=e=>{
    if(e.repeat||paused||ended)return
    if(['Escape','KeyP'].includes(e.code)){pause();return}
    if(['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code)){
      e.preventDefault()
      strike(['KeyA','ArrowLeft'].includes(e.code)?-1:1)
    }
  }
  listen(window,'blur',pause)
  listen(document,'visibilitychange',()=>{if(document.hidden)pause()})
  listen(byId('pause'),'click',pause)
  tone('start')
  if(window.Phaser){
    const P=window.Phaser
    engine=new P.Game({
      type:P.CANVAS,transparent:true,parent:stage,width:1280,height:560,banner:false,audio:{noAudio:true},
      scene:{
        create(){
          this.surface=this.textures.createCanvas('dojo',1280,560)
          this.add.image(0,0,'dojo').setOrigin(0)
          this.input.keyboard.on('keydown',key)
        },
        update(time,delta){
          advance(this.surface.getContext(),delta/1000)
          this.surface.refresh()
        }
      }
    })
  }else{
    // Portable file mode, when the Phaser distribution is unavailable.
    const canvas=document.createElement('canvas')
    canvas.width=1280;canvas.height=560;stage.append(canvas)
    const ctx=canvas.getContext('2d')
    listen(window,'keydown',key)
    let last=performance.now()
    function loop(time){
      advance(ctx,(time-last)/1000)
      last=time
      if(!ended)frame=requestAnimationFrame(loop)
    }
    frame=requestAnimationFrame(loop)
  }
}
