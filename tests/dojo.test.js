import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { once } from 'node:events'
import { app } from '../backend/server.js'
import { createFight, tick, hit } from '../frontend/combat.js'

test('CRUD, ranking, validação e persistência após reabrir o banco',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'dojo-test-'))
  const file=join(dir,'data.sqlite')
  let server
  async function open(){
    server=app(file).listen(0,'127.0.0.1')
    await once(server,'listening')
  }
  async function close(){server.close();await once(server,'close')}
  t.after(async()=>{if(server?.listening)await close();rmSync(dir,{recursive:true})})
  await open()
  async function request(route,method='GET',body,status=method==='POST'?201:200){
    const res=await fetch('http://127.0.0.1:'+server.address().port+'/api/'+route,{method,body:JSON.stringify(body)})
    const result=await res.json()
    assert.equal(res.status,status,JSON.stringify(result))
    return result
  }
  const profile={name:'Rui',style:'Karatê',color:'#de2323'}
  const {id}=await request('fighters','POST',profile)
  await request('fighters','POST',profile,409)
  await request('fighters','POST',{...profile,name:' '},400)
  await request('fighters/'+id,'PUT',{...profile,name:'João'})
  for(const points of [100,400,200,-1])await request('scores','POST',{fighter:id,points,wave:2,combo:5},points<0?400:201)
  await close()
  await open()
  const list=await request('ranking')
  assert.deepEqual(list.map(s=>s.points),[400,200,100])
  assert.equal(list[0].name,'João')
  const saved=(await request('fighters')).find(f=>f.id===id)
  assert.equal(saved.best,400)
  assert.equal(saved.games,3)
  await request('fighters/'+id,'DELETE')
  assert.deepEqual(await request('ranking'),[])
  await request('scores','POST',{fighter:id,wave:1,points:0,combo:0},404)
  await request('fighters/1','DELETE')
  await close()
  await open()
  assert.deepEqual(await request('fighters'),[])
})
test('erro interrompe combo e impede ataque imediato',()=>{
  const g=createFight()
  g.combo=5
  g.enemies=[{side:-1,d:200,hp:1}]
  assert.equal(hit(g,1),'miss')
  assert.equal(g.combo,0)
  assert.equal(hit(g,-1),undefined)
  for(let i=0;i<35;i++)tick(g,.01)
  assert.equal(hit(g,-1),'hit')
})
test('rival amarelo exige dois golpes e bônus depende do alcance',()=>{
  const g=createFight()
  g.remaining=0
  g.enemies=[{side:1,d:120,hp:2}]
  assert.equal(hit(g,1),'perfect')
  assert.equal(g.kills,0)
  for(let i=0;i<17;i++)tick(g,.01)
  assert.equal(hit(g,1),'hit')
  assert.equal(g.kills,1)
  assert.equal(g.points,250)
  for(let i=0;i<180;i++)tick(g,.01)
  assert.equal(g.wave,2)
})
test('cinco impactos encerram a partida e congelam o resultado',()=>{
  const g=createFight()
  for(let i=0;i<1200;i++)tick(g,.01)
  assert.equal(g.hp,0)
  const before=structuredClone(g)
  hit(g,1)
  tick(g,.1)
  assert.deepEqual(g,before)
})
test('é possível completar várias ondas sem perder vida',()=>{
  const g=createFight()
  for(let i=0;i<6000&&g.wave<4;i++){
    tick(g,.01,()=>.4)
    if(g.enemies[0]?.d<220)hit(g,g.enemies[0].side)
  }
  assert.equal(g.hp,5)
  assert.equal(g.wave,4)
  assert.equal(g.kills,30)
})
