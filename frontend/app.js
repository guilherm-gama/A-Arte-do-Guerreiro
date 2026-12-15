import { arenas, chosenMap, mapUrl } from './maps.js'
import { loadSprites, heroes, portrait, costume, costumeParts } from './sprites.js'
import { title, poster, pixelMarkup } from './art.js'
import { play, toggleSound } from './arena.js'

const $=s=>document.querySelector(s)
const dialog=$('dialog')
const shapes={
  fight:'M3 3l4 1 12 12-3 3L4 7zM14 20l6-6m-3 3 5 5M14 7l3-3 4-1-1 4-3 3M4 14l6 6m-8 2 8-8',
  users:'M15 21v-2a5 5 0 00-5-5H7a5 5 0 00-5 5v2M12.5 7a4 4 0 11-8 0 4 4 0 018 0M16 3a4 4 0 010 8m1 3q5 1 5 7',
  trophy:'M6 3h12v6a6 6 0 01-12 0zM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 3v5m-5 1h10',
  help:'M22 12a10 10 0 11-20 0 10 10 0 0120 0M9 9a3 3 0 116 0c0 3-3 2-3 5m0 3v.1',
  on:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
  off:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
  play:'M6 4L20 12 6 20Z',pause:'M8 4v16m8-16v16',
  down:'M6 9l6 6 6-6',close:'M5 5l14 14M19 5L5 19',
  flame:'M12 2q1 6-4 9L6 7Q-2 21 12 22Q27 20 12 2ZM12 13q-7 9 0 9t0-9Z',
  waves:'M2 6q3-3 6 0t6 0 8 0M2 12q3-3 6 0t6 0 8 0M2 18q3-3 6 0t6 0 8 0',
  plus:'M12 4v16M4 12h16',edit:'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4',
  trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7'
}
function icon(name){return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${shapes[name]}"/></svg>`}
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
// Cada linha do glifo usa cinco bits, um por pixel.
const statSymbols={
 trophy:[0,508,2047,1285,1285,762,248,112,32,112,508],
 flame:[32,48,56,156,222,478,1023,975,915,462,252],
 waves:[0,0,780,1203,192,0,780,1203,192,0,0],
 fight:[1025,1539,774,396,216,112,216,396,870,546,0]
}
function statPixels(rows,width,x=0){
 let path=''
 rows.forEach((bits,y)=>{
   for(let col=0;col<width;col++)if(bits & (1<<(width-col-1)))path+='M'+(x+col)+' '+y+'h1v1h-1z'
 })
 return path
}
function statGraphic(path,w,h,label=''){
 return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" shape-rendering="crispEdges" ${label?'role="img" aria-label="'+label+'"':'aria-hidden="true"'}><path fill="currentColor" d="${path}"/></svg>`
}
document.querySelectorAll('#stats .stat').forEach(stat=>{
 const symbol=stat.querySelector('i')
 symbol.innerHTML=statGraphic(statPixels(statSymbols[symbol.dataset.icon],11),11,11)
})
function showSound(enabled){
  $('#sound').innerHTML=icon(enabled?'on':'off')
  $('#sound').setAttribute('aria-pressed',enabled)
  $('#sound').title=enabled?'Desligar som':'Ligar som'
}
showSound(localStorage.sound!=='off')
$('#sound').onclick=()=>showSound(toggleSound())
let roster=[],current,page='arena'
const number=n=>n.toLocaleString('pt-BR')
const escapeHtml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
async function api(route,method='GET',body){
  const r=await fetch('/api/'+route,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
  const result=await r.json()
  if(!r.ok)throw Error(result.error)
  return result
}
function showError(err){
  if(dialog.open){$('.error').textContent=err.message;return}
  $('#toast').textContent=err.message
  $('#toast').hidden=false
  setTimeout(()=>$('#toast').hidden=true,4000)
}
window.addEventListener('unhandledrejection',e=>showError(e.reason))
function modal(html,close=true){
  if(dialog.open)dialog.close()
  dialog.oncancel=e=>{if(!close)e.preventDefault()}
  dialog.innerHTML=(close?'<button class="close" aria-label="Fechar">'+icon('close')+'</button>':'')+html+'<div class="error" role="alert"></div>'
  if(close) $('.close').onclick=()=>dialog.close()
  for(const heading of dialog.querySelectorAll('h2,h3'))heading.innerHTML=pixelMarkup(heading.textContent)
  dialog.showModal()
}
function profile(f){
  const hero=f.hero || 'samurai'
  const {outfit,detail}=costume(hero,f)
  return `<canvas class="avatar" data-hero="${hero}" width="100" height="100" data-outfit="${escapeHtml(outfit)}" data-detail="${escapeHtml(detail)}"></canvas><div><strong>${escapeHtml(f.name)}</strong><small>${heroes[hero].name}</small></div>`
}
function heroPicker(selected='samurai'){
  const options=Object.entries(heroes).map(([id,hero])=>`
    <label class="hero-option">
      <input type="radio" name="hero" value="${id}" ${id===selected?'checked':''}>
      <canvas width="156" height="128" data-hero="${id}"></canvas>
      <span>${hero.name}</span>
    </label>`).join('')
  return `<fieldset class="hero-grid"><legend>Herói</legend>${options}</fieldset>`
}
function avatars(){
  document.querySelectorAll('canvas[data-hero]').forEach(el=>{
    portrait(el,el.dataset.hero,!el.classList.contains('avatar'),el.dataset)
  })
}
function redraw(){if(page==='arena')poster($('#poster'),current?.hero,current)}

title($('#title'))
window.addEventListener('resize',redraw)
async function refresh(id=Number(localStorage.active)){
  roster=await api('fighters')
  for(const f of roster) f.hero ??= 'samurai'
  current=roster.find(f=>f.id===id)||roster[0]
  localStorage.active=current?.id||0
  $('#choose').innerHTML=current?'<span class="player">'+profile(current)+'</span>'+icon('down'):'Criar lutador'
  $('#hero-change').hidden=!current
  $('#points').textContent=number(current?.best||0)
  $('#combo').textContent=(current?.combo||0)+'×'
  $('#wave').textContent=current?.wave||0
  $('#games').textContent=current?.games||0
  document.querySelectorAll('#stats strong').forEach(el=>{el.innerHTML=pixelMarkup(el.textContent)})
  avatars()
}
let fightFullscreen=false
async function navigate(name){
  if(name!=='battle' && fightFullscreen){
    fightFullscreen=false
    if(document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{})
  }
  page=name
  if(dialog.open)dialog.close()
  for(const id of ['arena','ranking','fighters','battle']) $('#'+id).hidden=id!==page
  document.querySelectorAll('nav button').forEach(el=>el.classList.toggle('active',el.dataset.page===page))
  document.title='A Arte do Guerreiro • '+({arena:'Arena',ranking:'Ranking',fighters:'Lutadores',battle:'Luta'})[name]
  window.scrollTo(0,0)
  if(name==='arena')redraw()
  if(name==='fighters'){
    $('#fighters').innerHTML=`<div class="row"><h2>${pixelMarkup('Lutadores')}</h2><button class="primary" id="add">${icon('plus')} Novo lutador</button></div>
    <div class="cards">${roster.map(f=>`<article class="${f===current?'selected':''}">
    <div class="player">${profile(f)}</div><p>${number(f.best)} pontos • ${f.games} lutas</p>
    <div class="actions"><button data-select="${f.id}" class="secondary">${f===current?'Ir à arena':'Selecionar'}</button>
    <button data-edit="${f.id}" aria-label="Editar ${escapeHtml(f.name)}">${icon('edit')}</button>
    <button data-remove="${f.id}" aria-label="Excluir ${escapeHtml(f.name)}">${icon('trash')}</button></div></article>`).join('')||'<p>Crie seu primeiro lutador para entrar na arena.</p>'}</div>`
    $('#add').onclick=()=>form()
    for(const f of roster){
      $('[data-select="'+f.id+'"]').onclick=()=>select(f)
      $('[data-edit="'+f.id+'"]').onclick=()=>form(f)
      $('[data-remove="'+f.id+'"]').onclick=()=>remove(f)
    }
  }
  if(name==='ranking'){
    $('#ranking').innerHTML=`<h2>${pixelMarkup('Ranking')}</h2><p>Buscando resultados…</p>`
    const rows=await api('ranking')
    $('#ranking').innerHTML=`<h2>${pixelMarkup('Ranking')}</h2>`+(rows.length?`<p>As 50 melhores lutas por pontos. Em caso de empate, vence o maior combo.</p>
      <div class="table"><table><thead><tr><th>#</th><th>Lutador</th><th>Onda</th><th>Combo</th><th>Pontos</th></tr></thead>
      <tbody>${rows.map((f,i)=>`<tr><td>${i+1}</td><td><div class="player">${profile(f)}</div></td><td>${f.wave}</td><td>${f.combo}×</td><td>${number(f.points)}</td></tr>`).join('')}</tbody></table></div>`
      :'<div class="empty"><p>Termine uma luta para registrar a primeira pontuação.</p><button class="primary" id="first">Ir à arena</button></div>')
    if($('#first'))$('#first').onclick=()=>navigate('arena')
  }
  avatars()
}
async function select(f){await refresh(f.id);navigate('arena')}
function form(f,personalize=false){
  const heading=personalize?'Personalizar herói':f?'Editar lutador':'Novo lutador'
  const nameField=personalize
    ? '<p class="profile-note">'+escapeHtml(f.name)+'</p>'
    : `<label>Nome<input required minlength="2" maxlength="18" name="name" value="${escapeHtml(f?.name||'')}" placeholder="Escolha seu nome" autofocus></label>`
  modal(`<h3>${heading}</h3><form class="character-form">
    ${nameField}
    ${heroPicker(f?.hero)}
    <div class="customize">
      <canvas id="preview" width="156" height="128" aria-label="Prévia do herói"></canvas>
      <div class="costume-controls">
        <label><span id="outfit-name"></span><input type="color" name="outfit"></label>
        <label><span id="detail-name"></span><input type="color" name="detail"></label>
        <button type="button" id="original">Restaurar cores</button>
      </div>
    </div>
    <button class="primary">${personalize?'Usar herói':'Salvar lutador'}</button>
  </form>`)
  avatars()
  const editor=$('.character-form')
  const {hero,outfit,detail}=editor.elements
  const drafts=new Map()
  if(f)drafts.set(f.hero,costume(f.hero,f))

  function preview(){
    const colors={outfit:outfit.value,detail:detail.value}
    drafts.set(hero.value,colors)
    portrait($('#preview'),hero.value,true,colors)
    portrait(editor.querySelector('input:checked + canvas'),hero.value,true,colors)
  }

  function pick(){
    const id=hero.value
    const parts=costumeParts[id]
    $('#outfit-name').textContent=parts[0][0]
    $('#detail-name').textContent=parts[1][0]
    const colors=drafts.get(id) || costume(id)
    outfit.value=colors.outfit
    detail.value=colors.detail
    preview()
  }
  editor.oninput=event=>{
    if(event.target.name==='hero')pick()
    if(event.target.type==='color')preview()
  }
  $('#original').onclick=()=>{
    drafts.delete(hero.value)
    pick()
  }
  pick()
  editor.onsubmit=async event=>{
    event.preventDefault()
    const data=Object.fromEntries(new FormData(editor))
    if(personalize)data.name=f.name
    const result=await api(f?'fighters/'+f.id:'fighters',f?'PUT':'POST',data)
    await refresh(result.id)
    await navigate(page)
  }
}
function remove(f){
  modal(`<h3>Excluir lutador?</h3><p>O perfil de ${escapeHtml(f.name)} e todos os seus resultados serão apagados permanentemente.</p><div class="actions"><button class="secondary" id="cancel">Cancelar</button><button class="primary" id="delete">Excluir</button></div>`)
  $('#cancel').onclick=()=>dialog.close()
  $('#delete').onclick=async()=>{await api('fighters/'+f.id,'DELETE');await refresh();navigate('fighters')}
}
$('#hero-change').onclick=()=>form(current,true)
$('#choose').onclick=()=>{
  if(!current)return form()
  modal('<h3>Escolher lutador</h3>'+roster.map(f=>`<button class="player ${f===current?'active':''}" data-pick="${f.id}">${profile(f)}</button>`).join('')+'<div class="actions"><button id="new">'+icon('plus')+' Novo lutador</button></div>')
  avatars()
  for(const f of roster)$('[data-pick="'+f.id+'"]').onclick=()=>select(f)
  $('#new').onclick=()=>form()
}
$('#help').onclick=()=>modal(`<h3>Como jogar</h3>
<p>Use <b>A / ←</b> para atacar à esquerda e <b>D / →</b> à direita. No celular, toque na metade correspondente da arena.</p>
<p>Espere a barra no chão ficar <b>vermelha</b>. Um golpe no vazio quebra o combo e bloqueia o ataque por um instante. A barra sob cada criatura mostra a vida restante.</p>
<p>Ganhe 100 pontos por acerto ou 150 bem perto do impacto. A cada cinco acertos seguidos, o multiplicador sobe até 5×.</p>
<p>Você começa com 100 pontos de vida. Os inimigos aceleram e o dano aumenta de 20 a 50 pontos, em passos de 3 por onda. Use <b>P</b> ou <b>Esc</b> para pausar, ou toque na pontuação.</p>`)
const mapButton=$('#map-choice')
function mapCaption(){
  mapButton.textContent='Mapa · '+chosenMap().name+' ▾'
}
mapCaption()
mapButton.onclick=()=>{
  const selected=chosenMap().id
  modal(`<h3>Escolha o mapa</h3><div class="map-options">${arenas.map(a=>
    `<button data-map="${a.id}" aria-pressed="${a.id===selected}">
      ${a.still?`<img src="${mapUrl(a.still)}" alt="">`:''}${a.name}
    </button>`).join('')}</div>`)
  dialog.querySelectorAll('[data-map]').forEach(button=>{
    button.onclick=()=>{
      localStorage.arteGuerreiroMapa=button.dataset.map
      mapCaption()
      dialog.close()
    }
  })
}
function start(){
  if(!current)return form()
  navigate('battle')
  if(!document.fullscreenElement && document.fullscreenEnabled){
    document.documentElement.requestFullscreen().then(()=>{
      if(page==='battle')fightFullscreen=true
      else if(document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{})
    }).catch(()=>{})
  }
  play(current,(resume,stop)=>{
    modal('<h3>Luta pausada</h3><div class="actions"><button id="resume" class="primary">Continuar</button><button class="secondary" id="exit">Sair da luta</button></div>',false)
    $('#resume').onclick=()=>{dialog.close();resume()}
    $('#exit').onclick=()=>{stop();navigate('arena')}
  },async result=>{
    modal(`<h3>Fim de luta</h3><h2>${number(result.points)} pts</h2><p>Onda ${result.wave} • Melhor combo ${result.combo}×</p>
    <p id="saved">Salvando resultado…</p>
    <div class="actions"><button class="primary" id="retry">Lutar de novo</button><button class="secondary" id="home">Início</button><button id="scores">Ver ranking →</button></div>`,false)
    $('#retry').onclick=start
    $('#home').onclick=()=>navigate('arena')
    $('#scores').onclick=()=>navigate('ranking')
    const msg=$('#saved')
    try{
      await api('scores','POST',result)
      msg.textContent=result.points>current.best?'Novo recorde pessoal!':'Resultado salvo no ranking.'
      await refresh()
    }catch(err){msg.textContent='Falha ao salvar. '+err.message}
  })
}
$('#play').onclick=start
document.querySelectorAll('[data-page]').forEach(b=>b.onclick=()=>navigate(b.dataset.page))
async function initialize(){
  $('#play').disabled=true
  $('#choose').disabled=true
  await Promise.all([loadSprites(),refresh()])
  avatars()
  await navigate('arena')
  $('#play').disabled=false
  $('#choose').disabled=false
}
initialize()
