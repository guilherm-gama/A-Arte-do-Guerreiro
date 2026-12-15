import { drawSprite, heroes } from './sprites.js'
const ink='#191a19', red='#cc2d1c'
let c, seed
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
function path(d,color=ink){c.fillStyle=color;c.fill(new Path2D(d))}
function line(d,color,width){
  c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(d))
}
function dot(x,y,r,color){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()}
function at(x,y,s,draw,sy=s){c.save();c.translate(x,y);c.scale(s,sy);draw();c.restore()}

// Letras de cinco por sete pixels, desenhadas sem depender das fontes do sistema.
export function title(canvas){
  const glyphs={
    A:[14,17,17,31,17,17,17], R:[30,17,17,30,20,18,17],
    T:[31,4,4,4,4,4,4], E:[31,16,16,30,16,16,31],
    D:[30,17,17,17,17,17,30], O:[14,17,17,17,17,17,14],
    G:[14,17,16,23,17,17,14], U:[17,17,17,17,17,17,14],
    I:[31,4,4,4,4,4,31]
  }
  canvas.width=174
  canvas.height=61
  const ctx=canvas.getContext('2d')
  function row(text,y,size){
    let x=3
    for(const letter of text){
      if(letter===' '){x+=3*size;continue}
      glyphs[letter].forEach((mask,line)=>{
        for(let col=0;col<5;col++){
          if(mask & (16>>col))ctx.fillRect(x+col*size,y+line*size,size,size)
        }
      })
      x+=6*size
    }
  }
  function lettering(text,y,size,color){
    ctx.fillStyle='#61412f'
    row(text,y+2,size)
    ctx.fillStyle=color
    row(text,y,size)
  }
  lettering('A ARTE DO',4,3,ink)
  lettering('GUERREIRO',32,3,red)
}
 
function ridge(y,h,color,phase){
  let d='M-200 1000'
  for(let x=-200;x<=1900;x+=5){
    const z=Math.sin(x/94+phase)*.4+Math.cos(x/43+phase)*.17+Math.cos(x/21)*.06
    const top=y-h*(.42+z+rand()*.06)
    d+='L'+x+' '+top
    if(rand()<.43) {
      const size=rand()*h*.18
      path('M'+x+' '+(top-size)+'l-4 '+(size+9)+'h8Z',color)
    }
  }
  path(d+'V1000Z',color)
}
function temple(color){
  path('M-34 0L-22 -150H22L34 0ZM-2 -135L0 -221L3 -135Z',color)
  for(let i=0;i<4;i++) at(0,-28-i*37,1-i*.13,()=>{
    path('M-80 -14Q-63 0 -28 -24L0 -46L28 -24Q63 0 80 -14Q68 4 43 4L36 12H-36L-43 4Q-68 4 -80 -14',color)
    for(let x=-20;x<=20;x+=10) path('M'+x+' 13h4v10h-4Z','#e3cbb0')
  })
}
function pine(x,y,size,angle,level,color){
  const X=x+Math.cos(angle)*size,Y=y+Math.sin(angle)*size
  line('M'+x+' '+y+'Q'+(x+size*.2)+' '+(Y+size*.21)+' '+X+' '+Y,color,Math.max(1,size*.084))
  if(level>0) {
    pine(X,Y,size*.74,angle+rand()*.64-.16,level-1,color)
    pine(X,Y,size*.66,angle-rand()*.94-.22,level-1,color)
    if(level===2)pine(X,Y,size*.54,angle+.9,level-1,color)
  }else for(let i=0;i<65;i++){
    const dx=rand()-.5,dy=rand()-.6
    const a=X+dx*size*3,b=Y+dy*size
    path('M'+a+' '+b+'l'+(dx*15)+' '+(-rand()*13)+'l9 10Z',color)
  }
}
function landscape(game){
  seed=721
  const g=c.createLinearGradient(0,0,0,800)
  g.addColorStop(0,'#f3ecdc');g.addColorStop(.65,'#f9efdb');g.addColorStop(1,'#d3b89a')
  c.fillStyle=g;c.fillRect(-1000,-500,4000,2000)
  at(game?800:1110,game?327:349,game?.82:1,()=>{
    dot(0,0,274,'#da4029')
    for(let i=0;i<1700;i++){
      const a=rand()*6.29,r=273+rand()**8*18
      dot(Math.cos(a)*r,Math.sin(a)*r,rand()*2,'#d63823a0')
    }
  })
  for(let i=0;i<62;i++) {
    const x=rand()*1700,y=130+rand()*370
    path('M'+x+' '+y+'l'+(rand()*380)+' -5 -80 6 -70 2Z','#fff5df59')
  }
  ridge(558,235,'#b8a692',2)
  ridge(617,214,'#a39787',5)
  at(1386,500,1.05,()=>temple('#5e554a'))
  ridge(665,219,'#766f63',1.7)
  const fog=c.createLinearGradient(0,388,0,680)
  fog.addColorStop(0,'#f6e7ce00');fog.addColorStop(.72,'#f6e7ced9');fog.addColorStop(1,'#f6e7ce66')
  c.fillStyle=fog;c.fillRect(-150,388,2000,500)
  ridge(745,173,'#494842',3)
  if(!game){
    const haze=c.createLinearGradient(320,0,935,0)
    haze.addColorStop(0,'#f6f0e3');haze.addColorStop(.48,'#f6f0e3ed');haze.addColorStop(1,'#f6f0e300')
    c.fillStyle=haze;c.fillRect(-1000,-500,2100,2000)
  }
  for(let i=0;i<10;i++)at(676+rand()*220,108+rand()*127,.38+rand()*.85,()=>{
    c.rotate(rand()*.7-.35)
    path('M-16 -7Q-5 -6 0 0Q7 -8 17 -6Q7 -5 0 5Q-7 -4 -16 -7','#34332c')
  })
  pine(1670,20,154,2.7,4,'#262821')
  pine(1608,114,104,2.83,4,'#262821')
  if(game)at(1600,0,-1,()=>pine(1670,20,153,2.7,4,ink),1)
  if(!game) {
    path('M230 845L550 780L704 742L694 734L831 707L772 704L932 662L1010 664L1100 643L1365 665L1462 629L1750 580V1000H200Z',ink)
    for(let i=0;i<800;i++){
      const x=550+rand()*1160,y=657+Math.max(0,990-x)*.28+rand()*120
      const r=rand()**5
      path('M'+x+' '+y+'l'+(r*140)+' -21 -47 '+(rand()*31)+'Z',i%7?ink:'#494740')
    }
    for(let i=0;i<270;i++){
      const x=1380+rand()*300,y=670-rand()*49
      path('M'+x+' '+y+'q-10 -40 '+(rand()*108-65)+' '+(-rand()*99)+'l4 110Z',ink)
    }
  }else{
    path('M-200 606H1800V900H-200Z','#393333')
    for(let i=0;i<120;i++){
      const x=rand()*1600,y=610+rand()*170
      path('M'+x+' '+y+'l'+(rand()*270)+' -2 -14 4Z','#fff3da24')
    }
  }
  for(let i=0;i<65;i++)at(550+rand()*1040,rand()*735,rand()*.86+.2,()=>{
    c.rotate(rand()*4)
    path('M-16 0Q-1 -7 13 1Q-5 8 -16 0',i%3?red:ink)
  })
}
function grain(canvas){
  const img=c.getImageData(0,0,canvas.width,canvas.height)
  for(let i=0;i<img.data.length;i+=4) {
    const v=(rand()-.5)*17
    for(let j=0;j<3;j++)img.data[i+j]+=v
  }
  c.putImageData(img,0,0)
}

// Paleta de papel, madeira e vermelhão do cenário do menu.
function pixelPalette(canvas){
  const colors=[
    [246,240,227],[242,230,207],[230,214,186],[211,186,156],
    [190,162,132],[165,139,116],[139,114,99],[110,91,81],
    [83,73,68],[58,55,53],[35,35,34],[25,26,25],
    [228,87,52],[215,63,41],[182,49,32],[145,41,33]
  ]
  const threshold=[-4,2,4,-2]
  const frame=c.getImageData(0,0,canvas.width,canvas.height)
  const data=frame.data
  for(let y=0;y<canvas.height;y++){
    for(let x=0;x<canvas.width;x++){
      const i=(y*canvas.width+x)*4
      const offset=threshold[(y%2)*2+x%2]
      let best=colors[0],distance=Infinity
      for(const color of colors){
        const r=data[i]+offset-color[0]
        const g=data[i+1]+offset-color[1]
        const b=data[i+2]+offset-color[2]
        const score=2*r*r+3*g*g+b*b
        if(score<distance){best=color;distance=score}
      }
      data.set(best,i)
    }
  }
  c.putImageData(frame,0,0)
}
export function poster(canvas, hero='samurai',colors){
  const w=canvas.clientWidth,h=canvas.clientHeight,mobile=w<=760
  if(!w || !h)return
  const pixelSize=mobile?2:Math.max(3,Math.round(w/420))
  canvas.width=Math.ceil(w/pixelSize)
  canvas.height=Math.ceil(h/pixelSize)
  c=canvas.getContext('2d')
  c.scale(canvas.width/w,canvas.height/h)
  c.fillStyle='#f6f0e3';c.fillRect(0,0,w,h)
  const s=mobile?Math.min(w/890,(h-300)/780):Math.max(w/1600,h/930)
  const x=mobile?w*.5-1100*s:w*.715-1120*s
  const y=mobile?h-74-686*s:h*.53-395*s
  at(x,y,s,()=>{
    landscape(false)
    path('M678 726L759 671L845 671L987 653L1090 690L733 752Z',ink)
  })
  if(mobile){
    const g=c.createLinearGradient(0,y,0,y+220*s)
    g.addColorStop(0,'#f6f0e3');g.addColorStop(1,'#f6f0e300')
    c.fillStyle=g;c.fillRect(0,0,w,y+220*s)
  }
  pixelPalette(canvas)
  at(x,y,s,()=>drawSprite(c,hero,'idle',1112,668,-1,0,heroes[hero].scale*3,colors))
}
export function background(){
  const canvas=document.createElement('canvas')
  canvas.width=1280;canvas.height=560
  c=canvas.getContext('2d')
  at(0,-37,.8,()=>landscape(true))
  grain(canvas)
  return canvas
}

const pixelGlyphs={
 A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[14,17,16,16,16,17,14],
 D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],H:[17,17,17,31,17,17,17],
 I:[31,4,4,4,4,4,31],J:[7,2,2,2,2,18,12],L:[16,16,16,16,16,16,31],
 M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],
 P:[30,17,17,30,16,16,16],R:[30,17,17,30,20,18,17],S:[15,16,16,14,1,1,30],
 T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],
 F:[31,16,16,30,16,16,16],G:[14,17,16,23,17,17,14],K:[17,18,20,24,20,18,17],
 Q:[14,17,17,17,21,18,13],V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,27,17],
 X:[17,17,10,4,10,17,17],Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
 '?':[14,17,1,2,4,0,4],'!':[4,4,4,4,4,0,4],'+':[0,4,4,31,4,4,0],
 '-':[0,0,0,31,0,0,0],'♥':[0,10,31,31,14,4,0],'◆':[4,14,31,31,31,14,4],
 0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],
 3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],
 6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],
 9:[14,17,17,15,1,1,14], '×':[0,0,17,10,4,10,17],'.':[0,0,0,0,0,0,4]
}

function pixelText(value){
  const letters=Array.from(value.toUpperCase())
  let path=''
  letters.forEach((letter,i)=>{
    const [base,accent]=letter.normalize('NFD')
    const rows=pixelGlyphs[base]||[]
    const mark={'\u0301':6,'\u0300':12,'\u0302':10,'\u0303':10,'\u0327':4}[accent]
    const bitmap=[accent==='\u0327'?0:mark||0,...rows,accent==='\u0327'?mark:0]
    bitmap.forEach((mask,y)=>{
      for(let x=0;x<5;x++)if(mask & (16>>x))path+='M'+(i*6+x)+' '+y+'h1v1h-1z'
    })
  })
  return {path,width:Math.max(1,letters.length*6-1)}
}
export function pixelMarkup(value){
  const {path,width}=pixelText(value)
  const label=value.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  return `<svg class="pixel-text" viewBox="0 0 ${width} 9" style="--pixel-width:${width}" role="img" aria-label="${label}" shape-rendering="crispEdges"><path fill="currentColor" d="${path}"/></svg>`
}
const pixelPaths=new Map()
export function drawPixelLabel(ctx,value,x,y,size,color,outline){
  let glyph=pixelPaths.get(value)
  if(!glyph){
    const {path,width}=pixelText(value)
    glyph={shape:new Path2D(path),width}
    if(pixelPaths.size>=256)pixelPaths.clear()
    pixelPaths.set(value,glyph)
  }
  const scale=Math.max(1,Math.min(Math.round(size/8),Math.floor(1200/glyph.width)))
  ctx.save()
  ctx.translate(Math.round(x-glyph.width*scale/2),Math.round(y-8*scale))
  ctx.scale(scale,scale)
  if(outline){
    ctx.strokeStyle='#fff4df'
    ctx.lineWidth=1.5
    ctx.stroke(glyph.shape)
  }
  ctx.fillStyle=color
  ctx.fill(glyph.shape)
  ctx.restore()
}
