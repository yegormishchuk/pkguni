import {parse,format} from './input.js'
import {midpoint,liang,cohen,same} from './segments.js'
import {rectangle,convex,weiler} from './polygon.js'

const $=id=>document.getElementById(id)
const canvas=$('plot'), c=canvas.getContext('2d'), mode=$('mode'), method=$('method')
const color=name=>getComputedStyle(document.body).getPropertyValue('--'+name).trim()
const fmt=n=>String(+n.toFixed(7))
const point=p=>'('+p.map(fmt).join(', ')+')'
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
let scene, width,height,zoom,cx,cy,drag
const pixel=([x,y])=>[width/2+(x-cx)*zoom,height/2-(y-cy)*zoom]
const world=([x,y])=>[cx+(x-width/2)/zoom,cy-(y-height/2)/zoom]
function fit() {
  if (!scene) return
  let [l,b,r,t]=scene.w
  for (const shape of scene.shapes) for (const [x,y] of shape) {
    l=Math.min(l,x); r=Math.max(r,x); b=Math.min(b,y); t=Math.max(t,y)
  }
  cx=(l+r)/2; cy=(b+t)/2
  zoom=Math.min((width-65)/(r-l),(height-64)/(t-b))
  draw()
}

function grid() {
  c.lineWidth=1
  const [l,t]=world([0,0]), [r,b]=world([width,height])
  const step=10**Math.ceil(Math.log10(42/zoom))
  const unit=step*zoom>=210 ? step/5 : step*zoom>=84 ? step/2 : step
  const [ox,oy]=pixel([0,0])
  c.font='12px system-ui'
  c.fillStyle=color('muted')
  for (let axis=0;axis<2;axis++) {
    const min=axis?b:l, max=axis?t:r
    for (let k=Math.ceil(min/unit);k<=Math.floor(max/unit);k++) {
      const v=k*unit, [x,y]=pixel([v,v])
      c.beginPath()
      c.strokeStyle=color(k?'border':'text')
      if (axis) { c.moveTo(0,y); c.lineTo(width,y) }
      else { c.moveTo(x,0); c.lineTo(x,height) }
      c.stroke()
      if (!axis) c.fillText(fmt(v),x+3,Math.max(14,Math.min(height-4,oy+15)))
      else if (k) c.fillText(fmt(v),Math.max(3,Math.min(width-50,ox+5)),y-4)
    }
  }
  c.fillText('X',width-12,Math.max(12,Math.min(height-6,oy-6)))
  c.fillText('Y',Math.max(4,Math.min(width-14,ox-14)),14)
  $('scale').textContent='Шаг сетки '+fmt(unit)
}

function stroke(shapes,closed,col,size,fill=false) {
  c.beginPath()
  for (const shape of shapes) {
    if (!shape?.length) continue
    c.moveTo(...pixel(shape[0]))
    for (const p of shape) c.lineTo(...pixel(p))
    if (closed) c.closePath()
    if (shape.length===1 || (shape.length===2 && same(...shape))) {
      const [x,y]=pixel(shape[0])
      c.moveTo(x+2,y); c.arc(x,y,2,0,2*Math.PI)
    }
  }
  if (fill) { c.fillStyle=col+'22'; c.fill('evenodd') }
  c.strokeStyle=col; c.lineWidth=size; c.stroke()
}

function draw() {
  if (!scene || !width) return
  const {shapes,w}=scene, lines=mode.value==='lines'
  const frame=rectangle(w), accent=color('accent')
  c.clearRect(0,0,width,height)
  grid()
  c.lineJoin=c.lineCap='round'
  stroke(shapes,!lines,'#8795ae',2,!lines)
  c.setLineDash([8,6])
  stroke([frame],true,'#dd8423',2)
  c.setLineDash([])
  let result
  if (lines) {
    const a={mul:0,div:0}, b={mul:0,div:0}
    result=shapes.map(s=>{
      const cs=cohen(s,w,a), lb=liang(s,w,b)
      return method.selectedIndex===0 ? midpoint(s,w) : method.selectedIndex===1 ? cs : lb
    })
    $('title').textContent=method.selectedOptions[0].text
    $('stats').textContent='Видно '+result.filter(Boolean).length+' из '+shapes.length
    $('info').textContent='Умножения / деления на всех отрезках. Сазерленд — Коэн: '+a.mul+' / '+a.div+'. Лианг — Барски: '+b.mul+' / '+b.div+'.'
  } else {
    const simple=mode.value==='convex'
    result=simple ? [convex(shapes[0],w)].filter(s=>s.length) : weiler(shapes,w)
    $('title').textContent=simple?'Сазерленд — Ходжман':'Уайлер — Атертон'
    $('stats').textContent='Контуров: '+result.length
    $('info').textContent=simple?'Вершины после отсечения четырьмя сторонами окна.':'Внешние границы идут против часовой стрелки, отверстия — по часовой.'
  }
  stroke(result,!lines,accent,lines?4:3,!lines)
  for (const shape of [...shapes,frame]) for (const p of shape) {
    const [x,y]=pixel(p)
    c.fillStyle=shape===frame?'#dd8423':'#687b99'
    c.beginPath(); c.arc(x,y,4,0,Math.PI*2); c.fill()
  }
  $('readout').textContent=result.map((s,i)=>(i+1)+'. '+(s?s.map(point).join(' → '):'вне окна')).join('\n')||'Нет видимых контуров'
}

function apply() {
  try {
    scene=parse($('data').value,mode.value)
    $('err').textContent=''
    fit()
  } catch(e) { $('err').textContent=e.message }
}
async function example() {
  const m=mode.value
  $('methodLabel').hidden=m!=='lines'
  $('format').textContent=(m==='lines'?'Число отрезков, затем строки x₁ y₁ x₂ y₂.':
    'Число вершин, затем пары x y по порядку обхода.'+(m==='complex'?' Повторите для каждого контура.':''))+' В конце xmin ymin xmax ymax.'
  const response=await fetch('examples/'+m+'.txt')
  const data=await response.text()
  if (mode.value===m) { $('data').value=data.trim(); apply() }
}
$('file').onchange=async e=>{
  const f=e.target.files[0]
  if (f) { $('data').value=await f.text(); apply(); e.target.value='' }
}
$('reset').onclick=mode.onchange=example
$('apply').onclick=apply
$('fit').onclick=fit
method.onchange=draw

const pos=e=>[e.offsetX,e.offsetY]
canvas.onwheel=e=>{
  e.preventDefault()
  const p=world(pos(e))
  zoom=Math.max(0.00001,Math.min(1e8,zoom*Math.exp(-e.deltaY*.001)))
  const q=world(pos(e))
  cx+=p[0]-q[0]; cy+=p[1]-q[1]
  draw()
}
canvas.onpointerdown=e=>{
  if (!scene) return
  canvas.setPointerCapture(e.pointerId)
  const p=world(pos(e)), hit=q=>distance(p,q)*zoom<10
  const corner=rectangle(scene.w).findIndex(hit)
  const vertex=scene.shapes.flat().find(hit)
  const shape=scene.shapes.find(s=>s.some((a,i)=>{
    if (!i && mode.value==='lines') return false
    const b=s.at(i-1), x=b[0]-a[0], y=b[1]-a[1]
    const k=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y)))
    return hit([a[0]+k*x,a[1]+k*y])
  }))
  drag={p,corner,points:vertex?[vertex]:shape}
}
canvas.onpointermove=e=>{
  const p=world(pos(e))
  $('cursor').textContent=point(p.map(x=>+x.toFixed(3)))
  if (!drag) return
  const {corner,points}=drag
  const delta=p.map((x,i)=>x-drag.p[i])
  const shift=(v,i)=>+(v+delta[i%2]).toFixed(7)
  if (corner>=0) {
    const w=[...scene.w]
    w[corner===1||corner===2?2:0]=+fmt(p[0])
    w[corner>=2?3:1]=+fmt(p[1])
    if (w[2]-w[0]>1e-7 && w[3]-w[1]>1e-7) scene.w=w
  } else if (points) {
    for (const q of points) q.splice(0,2,...q.map(shift))
  } else scene.w=scene.w.map(shift)
  drag.p=p
  $('data').value=format(scene,mode.value)
  draw()
}
canvas.onlostpointercapture=()=>drag=null
new ResizeObserver(()=>{
  width=canvas.clientWidth; height=canvas.clientHeight
  canvas.width=width*devicePixelRatio; canvas.height=height*devicePixelRatio
  c.scale(devicePixelRatio,devicePixelRatio)
  fit()
}).observe(canvas)
matchMedia('(prefers-color-scheme:dark)').onchange=draw
example()
