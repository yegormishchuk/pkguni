import {generate,build,query,box} from './tree.js'
const $=id=>document.getElementById(id)
const canvas=$('live'), ctx=canvas.getContext('2d')
let tree, request, start, frames
function frame(time) {
  const w=box(time/2000)
  ctx.clearRect(0,0,520,520)
  ctx.strokeStyle='#dd8423'
  ctx.strokeRect(1,1,518,518)
  ctx.beginPath()
  const stats=query(tree,w,([[x,y],[u,v]])=>{
    ctx.moveTo((x-w[0])*16+4,(w[3]-y)*16+4)
    ctx.lineTo((u-w[0])*16+4,(w[3]-v)*16+4)
  })
  ctx.strokeStyle='#5779ef'
  ctx.stroke()
  frames++
  if (time-start>=1000) {
    $('status').textContent=Math.round(frames*1000/(time-start))+' FPS · проверено '+stats.checked+' · видно '+stats.visible
    frames=0
    start=time
  }
  request=requestAnimationFrame(frame)
}
$('run').onclick=()=>{
  if (request) {
    cancelAnimationFrame(request)
    request=null
    $('run').textContent='Запустить'
    return
  }
  tree??=build(generate(),6)
  canvas.hidden=false
  $('run').textContent='Остановить'
  start=performance.now()
  frames=0
  request=requestAnimationFrame(frame)
}
$('bench').ontoggle=()=>{
  if (!$('bench').open && request) $('run').click()
}
const {cpu,node,rows}=await (await fetch('results.json')).json()
$('device').textContent=cpu+', Node.js '+node+'. По вертикали — глубина дерева. Для каждой плотности указан средний объём видимой выборки.'
const max=Math.max(...rows.map(r=>r.ms))
for (const count of [125000,250000,500000]) {
  const group=document.createElement('div')
  const data=rows.filter(r=>r.count===count)
  group.textContent=count/1000000+' отр./ед²'+' · '+data[0].visible+' отрезков'
  for (const r of data) {
    const row=document.createElement('div')
    row.className='bar'
    row.innerHTML='<span>'+r.depth+'</span><i style="width:'+100*r.ms/max+'%"></i><span>'+r.ms+' мс</span>'
    group.append(row)
  }
  $('charts').append(group)
}
