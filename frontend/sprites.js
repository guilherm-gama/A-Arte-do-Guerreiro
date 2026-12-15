// Coordenadas dos pés em pixels da folha original, antes de aplicar a escala.
export const heroes = {
  samurai: { name:'Samurai', foot:122, scale:3.2, attacks:2 },
  ronin: { name:'Ronin', foot:128, scale:3, attacks:2 },
  monk: { name:'Monge', foot:82, scale:4, attacks:3 },
  huntress: { name:'Caçadora', foot:97, scale:4, attacks:3 },
  archer: { name:'Arqueira', foot:67, scale:4.5, attacks:1 },
  warrior: { name:'Guerreiro', foot:86, scale:4.3, attacks:3 }
}
// A primeira cor de cada grupo é a referência do seletor. As demais
// identificam sombras e reflexos da mesma peça nos quadros originais.
export const costumeParts = {
  samurai: [
    ['Roupa','97828a','beacb3','4d2d2c','331a19','5c3747','7c5969','745663','9e7688','9a7686','97828b'],
    ['Chapéu','452432','4f2a3a','3c1e2b','8a767e']
  ],
  ronin: [
    ['Túnica','333892','232774','000334','1f0d60','1d1d39'],
    ['Máscara','a11324','881422','cd2c3f']
  ],
  monk: [
    ['Faixa','454225','4d5131','56522d','5e5a32','6e6f5c','84866f'],
    ['Calça','2f2b3a','181620','1a1725','0e0d15']
  ],
  huntress: [
    ['Túnica','595818','554d20','504128','7e7d4b','625b3e','52523a','716f17','553f1a'],
    ['Calça','26241c','18161d','34321a']
  ],
  archer: [
    ['Túnica','3a6a43','5c9867','203e26','577833'],
    ['Botas e luvas','2c7824','1f551a','21641a']
  ],
  warrior: [
    ['Túnica','313f6c','1f2740','131829'],
    ['Armadura','8e8e93','4e4e52','cdcdd0','68686c']
  ]
}

export function costume(id,profile={}){
  const [main,trim]=costumeParts[id]
  return {
    outfit:profile.outfit || '#'+main[1],
    detail:profile.detail || '#'+trim[1]
  }
}

const coloredSheets=new Map()
function brightness(rgb){
  return .299*(rgb>>16)+.587*((rgb>>8)&255)+.114*(rgb&255)
}

function recolor(file,image,id,colors){
  const parts=costumeParts[id]
  const targets=[colors.outfit,colors.detail]
  const key=file+targets.join('')
  if(coloredSheets.has(key)) return coloredSheets.get(key)
  const changes=new Map()
  parts.forEach(([,base,...shades],index)=>{
    const target=targets[index]
    if(!target || target==='#'+base)return
    const rgb=parseInt(target.slice(1),16)
    const reference=brightness(parseInt(base,16))
    for(const shade of [base,...shades]){
      const source=parseInt(shade,16)
      const delta=brightness(source)-reference
      const replacement=[rgb>>16,(rgb>>8)&255,rgb&255].map(channel=>
        delta<0 ? channel*(1+delta/reference) : channel+(255-channel)*delta/(255-reference))
      changes.set(source,replacement)
    }
  })
  if(!changes.size)return image
  const canvas=document.createElement('canvas')
  canvas.width=image.width
  canvas.height=image.height
  const ctx=canvas.getContext('2d')
  ctx.drawImage(image,0,0)
  const frame=ctx.getImageData(0,0,canvas.width,canvas.height)
  const data=frame.data
  for(let i=0;i<data.length;i+=4){
    if(!data[i+3]) continue
    const rgb=(data[i]<<16)|(data[i+1]<<8)|data[i+2]
    const tint=changes.get(rgb)
    if(tint)data.set(tint,i)
  }
  ctx.putImageData(frame,0,0)
  // Limita as folhas mantidas em memória ao arrastar o seletor de cores.
  if(coloredSheets.size>=24) coloredSheets.delete(coloredSheets.keys().next().value)
  coloredSheets.set(key,canvas)
  return canvas
}

export const creatures = {
  bat: { foot:62, scale:2.8, flying:true },
  goblin: { foot:100, scale:3 },
  slime: { foot:87, scale:3.5 },
  rat: { foot:45, scale:3.6 },
  mushroom: { foot:100, scale:3 },
  skeleton: { foot:100, scale:3 },
  flyingeye: { foot:90, scale:3, flying:true }
}
export const enemyTypes = Object.keys(creatures)
const sheets = new Map()
export const spriteFiles = new Set()
for(const [id, hero] of Object.entries(heroes)){
  const attacks = Array.from({length:hero.attacks}, (_,i)=>'attack'+(i+1))
  for(const pose of ['idle','hurt','death',...attacks]) spriteFiles.add('sprites/'+id+'/'+pose+'.png')
}
for(const id of enemyTypes){
  const poses = ['run','attack1','hurt','death']
  for(const pose of poses) spriteFiles.add('sprites/'+id+'/'+pose+'.png')
}

export async function loadSprites(){
  await Promise.all(Array.from(spriteFiles, async file=>{
    if(sheets.has(file)) return
    const image = new Image()
    image.src = globalThis.dojoImages?.[file] || '/'+file
    try {
      await image.decode()
    } catch {
      throw Error('Falha ao carregar '+file+'. Recarregue a página.')
    }
    sheets.set(file,image)
  }))
}

export function drawSprite(ctx,id,pose,x,y,face,progress,scale,colors){
  const spec = heroes[id] || creatures[id]
  const file='sprites/'+id+'/'+pose+'.png'
  const image = sheets.get(file)
  if(!image) return
  const size = image.height
  const count = image.width/size
  const frame = Math.min(count-1,Math.max(0,Math.floor(progress*count)))
  const zoom = scale ?? spec.scale
  ctx.save()
  ctx.imageSmoothingEnabled = false
  ctx.translate(Math.round(x), Math.round(y))
  ctx.scale(face*zoom,zoom)
  const sheet=colors ? recolor(file,image,id,colors) : image
  ctx.drawImage(sheet,frame*size,0,size,size,-size/2,-spec.foot,size,size)
  ctx.restore()
}

export function portrait(canvas,id,full=false,colors){
  const ctx=canvas.getContext('2d')
  ctx.clearRect(0,0,canvas.width,canvas.height)
  const scale=heroes[id].scale*(full ? .62 : .92)
  drawSprite(ctx,id,'idle',canvas.width/2,full?118:164,1,0,scale,colors)
}
