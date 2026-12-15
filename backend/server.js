import { mapFiles } from '../frontend/maps.js'
import { heroes, spriteFiles, costume } from '../frontend/sprites.js'
import { createServer } from 'node:http'
import { DatabaseSync } from 'node:sqlite'
import { mkdirSync, readFileSync } from 'node:fs'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { join, extname } from 'node:path'
import { homedir } from 'node:os'

const root = fileURLToPath(new URL('../', import.meta.url))
const types = {'.gif':'image/gif','.jpg':'image/jpeg','.png':'image/png','.js':'text/javascript', '.html':'text/html', '.css':'text/css', '.svg':'image/svg+xml'}
const files = new Set(['maps.js',...mapFiles,...spriteFiles,'sprites.js','index.html','style.css','app.js','art.js','combat.js','arena.js','seal.svg'])
function fail(status, message) { throw Object.assign(new Error(message), { status }) }

function appearance(data,existing){
  const hero=data?.hero ?? existing?.hero ?? 'samurai'
  if(typeof hero!=='string' || !Object.hasOwn(heroes,hero)) fail(400,'Herói inválido.')
  const defaults=costume(hero,existing?.hero===hero ? existing : {})
  const outfit=data?.outfit ?? defaults.outfit
  const detail=data?.detail ?? defaults.detail
  if(![outfit,detail].every(value=>typeof value==='string' && /^#[0-9a-f]{6}$/i.test(value))){
    fail(400,'Escolha cores válidas.')
  }
  return {hero,outfit,detail}
}

export function app(path) {
  const db = new DatabaseSync(path)
  db.exec(`PRAGMA foreign_keys=ON;
    CREATE TABLE IF NOT EXISTS fighters (
      id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE COLLATE NOCASE);
    CREATE TABLE IF NOT EXISTS scores (
      id INTEGER PRIMARY KEY, fighter INTEGER NOT NULL REFERENCES fighters(id) ON DELETE CASCADE,
      points INTEGER NOT NULL, combo INTEGER NOT NULL, wave INTEGER NOT NULL,
      played TEXT DEFAULT CURRENT_TIMESTAMP);`)
  for (const table of ['fighters','scores']) {
    const columns=db.prepare('PRAGMA table_info('+table+')').all()
    for(const field of ['hero','outfit','detail']){
      if(columns.some(col=>col.name===field)) continue
      const spec=field==='hero' ? "TEXT NOT NULL DEFAULT 'samurai'" : 'TEXT'
      db.exec('ALTER TABLE '+table+' ADD COLUMN '+field+' '+spec)
    }
  }
  if (!db.prepare('SELECT 1 FROM fighters LIMIT 1').get() &&
      !db.prepare("SELECT 1 FROM sqlite_sequence WHERE name='fighters'").get())
    db.exec("INSERT INTO fighters(name) VALUES ('Akira')")
  const roster = db.prepare(`SELECT f.id,f.name,f.hero,f.outfit,f.detail, COALESCE(max(points),0) AS best, count(s.id) AS games,
    COALESCE(max(combo),0) AS combo, COALESCE(max(wave),0) AS wave
    FROM fighters f LEFT JOIN scores s ON f.id=s.fighter GROUP BY f.id ORDER BY f.id`)
  function api(method, url, data) {
    if (method==='GET' && url==='/api/fighters') return roster.all()
    if (method==='GET' && url==='/api/ranking')
      return db.prepare(`SELECT f.name,s.* FROM scores s JOIN fighters f ON f.id=s.fighter
        ORDER BY points DESC, combo DESC, s.id ASC LIMIT 50`).all()
    const match = url.match(/^\/api\/fighters\/(\d+)$/)
    const id = match ? Number(match[1]) : data?.fighter
    let existing
    if (match || url==='/api/scores') {
      if(Number.isSafeInteger(id)) existing=db.prepare('SELECT * FROM fighters WHERE id=?').get(id)
      if(!existing) fail(404,'Lutador não encontrado.')
    }
    if (match && method==='DELETE') {
      db.prepare('DELETE FROM fighters WHERE id=?').run(id)
      return { id }
    }
    if ((method==='POST' && url==='/api/fighters') || (match && method==='PUT')) {
      const name = typeof data?.name==='string' ? data.name.trim() : ''
      const {hero,outfit,detail}=appearance(data,existing)
      if (!/^[\p{L}\p{N} ._-]{2,18}$/u.test(name)) fail(400,'Use de 2 a 18 caracteres no nome.')
      if (db.prepare('SELECT 1 FROM fighters WHERE name=? AND id<>?').get(name,match?id:0))
        fail(409,'Esse nome já está em uso.')
      if (match) db.prepare('UPDATE fighters SET name=?,hero=?,outfit=?,detail=? WHERE id=?').run(name,hero,outfit,detail,id)
      else return {id:db.prepare('INSERT INTO fighters(name,hero,outfit,detail) VALUES(?,?,?,?)').run(name,hero,outfit,detail).lastInsertRowid}
      return { id }
    }
    if (method==='POST' && url==='/api/scores') {
      const { points, combo, wave } = data
      if (![points,combo,wave].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=1000000000) || wave<1)
        fail(400,'Resultado inválido.')
      const {hero,outfit,detail}=appearance(data,existing)
      const insert=db.prepare('INSERT INTO scores(fighter,points,combo,wave,hero,outfit,detail) VALUES(?,?,?,?,?,?,?)')
      return {id:insert.run(id,points,combo,wave,hero,outfit,detail).lastInsertRowid}
    }
    fail(404,'Rota não encontrada.')
  }
  const server = createServer(async (req,res)=>{
    const url=req.url.split('?')[0]
    const json=(status,obj)=>res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'}).end(JSON.stringify(obj))
    try {
      if (url.startsWith('/api/')) {
        let body=''
        req.setEncoding('utf8')
        for await(const part of req) {
          body+=part
          if(body.length>4096) fail(413,'Corpo muito grande.')
        }
        let data
        try { data=body?JSON.parse(body):{} } catch { fail(400,'JSON inválido.') }
        return json(req.method==='POST'?201:200,api(req.method,url,data))
      }
      const file=url==='/'?'index.html':url.slice(1).replaceAll('%20',' ')
      if(req.method!=='GET'||(!files.has(file)&&file!=='phaser.js')) fail(404,'Arquivo não encontrado.')
      const target=file==='phaser.js'?join(root,'node_modules/phaser/dist/phaser.min.js'):join(root,'frontend',file)
      const contents=readFileSync(target)
      res.writeHead(200,{'Content-Type':types[extname(file)]+'; charset=utf-8'}).end(contents)
    } catch(e) {
      if(e.code==='ENOENT') return json(404,'Arquivo ausente.')
      json(e.status||500,{error:e.status?e.message:'Falha interna.'})
    }
  })
  server.on('close',()=>db.close())
  return server
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const folder=process.env.DOJO_DATA || (root.startsWith('\\\\') ? join(homedir(),'.a-arte-do-guerreiro') : join(root,'data'))
  mkdirSync(folder,{recursive:true})
  const port=Number(process.env.PORT||3000)
  app(join(folder,'dojo.sqlite')).listen(port,'127.0.0.1',()=>console.log('A Arte do Guerreiro • http://127.0.0.1:'+port))
}
