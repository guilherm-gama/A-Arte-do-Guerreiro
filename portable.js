import { mapFiles } from './frontend/maps.js'
import { spriteFiles } from './frontend/sprites.js'
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
const read=f=>readFileSync('frontend/'+f,'utf8')
const lib='node_modules/phaser/dist/phaser.min.js'
const runtime=existsSync(lib)?readFileSync(lib,'utf8'):''
function localApi(route,method='GET',body){
  const state=JSON.parse(localStorage.dojo||'null')||{fighters:[{id:1,name:'Akira',hero:'samurai'}],scores:[],next:2}
  if(route==='fighters'&&method==='GET')return state.fighters.map(f=>{
    const scores=state.scores.filter(s=>s.fighter===f.id)
    const max=key=>scores.reduce((m,s)=>Math.max(m,s[key]),0)
    return {...f,best:max('points'),combo:max('combo'),wave:max('wave'),games:scores.length}
  })
  if(route==='ranking')return state.scores.sort((a,b)=>b.points-a.points||b.combo-a.combo).slice(0,50)
    .map(s=>({...state.fighters.find(f=>f.id===s.fighter),...s,hero:s.hero||'samurai',outfit:s.outfit,detail:s.detail}))
  let id=Number(route.split('/')[1])
  if(route==='scores')state.scores.push(body)
  else if(method==='DELETE'){
    state.scores=state.scores.filter(s=>s.fighter!==id)
    state.fighters=state.fighters.filter(f=>f.id!==id)
  }else{
    body.name=body.name.trim()
    if(!/^[\p{L}\p{N} ._-]{2,18}$/u.test(body.name))throw Error('Confira o nome do lutador.')
    if(state.fighters.some(f=>f.id!==id&&f.name.toLowerCase()===body.name.toLowerCase()))throw Error('Esse nome já está em uso.')
    if(method==='POST'){id=state.next++;state.fighters.push({...body,id})}
    else Object.assign(state.fighters.find(f=>f.id===id),body)
  }
  localStorage.dojo=JSON.stringify(state)
  return {id}
}
const assets = Object.fromEntries([...spriteFiles,...mapFiles].map(file=>[
  file, 'data:image/'+(file.endsWith('.jpg')?'jpeg':file.split('.').pop())+';base64,'+readFileSync('frontend/'+file).toString('base64')
]))
const code=['maps.js','sprites.js','art.js','combat.js','arena.js','app.js'].map(read).join('\n')
  .replace(/^import .*$/gm,'').replace(/^export /gm,'')
  .replace(/async function api[\s\S]*?\n}/,()=> 'async '+localApi.toString().replace('localApi','api'))
const page=read('index.html').replaceAll('/seal.svg','data:image/svg+xml;base64,'+Buffer.from(read('seal.svg')).toString('base64'))
  .replace(/<link rel="stylesheet".*?>/,()=>'<style>'+read('style.css')+'</style>')
  .replace(/<script .*?<\/script>/g,'')
  .replace('</body>',()=>'<script>'+runtime.replace(/<\/script/gi,'<\\/script')+'\n</script><script type="module">globalThis.dojoImages='+JSON.stringify(assets)+';\n'+code+'</script></body>')
const output=process.argv[2]||'A-Arte-do-Guerreiro.html'
mkdirSync(dirname(output),{recursive:true})
writeFileSync(output,page)
