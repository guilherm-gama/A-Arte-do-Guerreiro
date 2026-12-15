import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { dirname } from 'node:path'
import { app } from './server.js'

const folder = process.env.DOJO_DATA || join(process.env.TEMP || process.env.TMPDIR || dirname(process.env.npm_package_json), 'a-arte-do-guerreiro-data')
mkdirSync(folder, { recursive: true })
const port = Number(process.env.PORT || 3000)
app(join(folder, 'dojo.sqlite')).listen(port, '127.0.0.1', () => {
  console.log('A Arte do Guerreiro • http://127.0.0.1:' + port)
})
