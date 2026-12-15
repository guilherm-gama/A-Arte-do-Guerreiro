export const arenas = [
  {id:'MAP1', name:'Vila', still:'MAP1/c073062134f959c02cb769ad2bdf592b.jpg', gif:'MAP1/lastblade-juzoh-stage-animate_gif.gif'},
  {id:'MAP2', name:'Dojo', still:'MAP2/4cc78855bb55ae046751e21136103483.jpg', gif:'MAP2/download (1).gif'},
  {id:'MAP3', name:'Vale', still:'MAP3/546f740782499be1e58c5fa9932e020e.jpg', gif:'MAP3/download.gif'}
]
export const mapFiles = arenas.flatMap(a=>[a.still,a.gif])
export function mapUrl(file){
  return globalThis.dojoImages?.[file] || '/'+encodeURI(file)
}
export function chosenMap(){
  return arenas.find(a=>a.id===localStorage.arteGuerreiroMapa) ?? arenas[0]
}
