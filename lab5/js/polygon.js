import {EPS,same} from './segments.js'

export function rectangle([l,b,r,t]) {
  return [[l,b],[r,b],[r,t],[l,t]]
}

// Sutherland–Hodgman, one closed half-plane at a time.
export function convex(points,w) {
  for (let i=0;i<4 && points.length;i++) {
    const j=i%2, out=[]
    const inside=p => (i<2 ? p[j]-w[i] : w[i]-p[j])>=-EPS
    function push(p) {
      if (!out.length || !same(out.at(-1),p)) out.push(p)
    }
    let a=points.at(-1)
    for (const b of points) {
      if (inside(a)!==inside(b)) {
        const p=[...a]
        p[j]=w[i]
        p[1-j]+=(b[1-j]-a[1-j])*(w[i]-a[j])/(b[j]-a[j])
        push(p)
      }
      if (inside(b)) push(b)
      a=b
    }
    if (out.length>1 && same(out[0],out.at(-1))) out.pop()
    points=out
  }
  return points
}

const sub=([x,y],[u,v])=>[x-u,y-v]
const cross=([x,y],[u,v])=>x*v-y*u
const dot=([x,y],[u,v])=>x*u+y*v
const length=p=>Math.hypot(...p)
const move=([x,y],[u,v],k)=>[x+k*u,y+k*v]

function edges(ring) {
  return ring.map((a,i)=>{
    const b=ring[(i+1)%ring.length], d=sub(b,a), size=length(d)
    if (size<=EPS) return null
    return {a,b,size,dir:d.map(x=>x/size),cuts:[0,size]}
  }).filter(Boolean)
}

function intersect(e,f) {
  const delta=sub(f.a,e.a), det=cross(e.dir,f.dir)
  const add=(edge,x)=>edge.cuts.push(Math.max(0,Math.min(edge.size,x)))
  if (Math.abs(det)*Math.max(e.size,f.size)<=EPS) {
    if (Math.abs(cross(delta,e.dir))>EPS) return
    for (const p of [f.a,f.b]) add(e,dot(sub(p,e.a),e.dir))
    for (const p of [e.a,e.b]) add(f,dot(sub(p,f.a),f.dir))
    return
  }
  const x=cross(delta,f.dir)/det, y=cross(delta,e.dir)/det
  if (x>=-EPS && x<=e.size+EPS && y>=-EPS && y<=f.size+EPS) {
    add(e,x)
    add(f,y)
  }
}

function odd([x,y],list) {
  let inside=false
  for (const {a,b} of list) {
    if ((a[1]>y)!==(b[1]>y) && x<a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1])) inside=!inside
  }
  return inside
}

// Weiler–Atherton with shared intersection nodes. Split self-crossings
// before switching between subject and clipping boundaries.
export function weiler(rings,w) {
  const subject=rings.flatMap(edges), windowEdges=edges(rectangle(w))
  const all=subject.concat(windowEdges)
  for (let i=0;i<all.length;i++)
    for (let j=0;j<i;j++) intersect(all[i],all[j])

  const nodes=[]
  function node(p) {
    const found=nodes.find(n=>same(n.p,p))
    if (found) return found
    const n={p,next:new Set()}
    nodes.push(n)
    return n
  }
  const inside=p=>odd(p,subject)&&odd(p,windowEdges)
  for (const {a,dir,cuts} of all) {
    cuts.sort((x,y)=>x-y)
    for (let i=1;i<cuts.length;i++) {
      const lo=cuts[i-1], hi=cuts[i]
      if (hi-lo<=EPS) continue
      const m=move(a,dir,(lo+hi)/2), normal=[-dir[1],dir[0]]
      // Keep only transitions of the even-odd fill, interior on the left.
      const left=inside(move(m,normal,EPS/2)), right=inside(move(m,normal,-EPS/2))
      if (left===right) continue
      const u=node(move(a,dir,lo)), v=node(move(a,dir,hi))
      if (left) u.next.add(v)
      else v.next.add(u)
    }
  }
  const result=[]
  for (const start of nodes) while (start.next.size) {
    const ring=[]
    let prev=start, cur=start.next.values().next().value
    start.next.delete(cur)
    ring.push(start.p)
    while (cur!==start && cur.next.size) {
      ring.push(cur.p)
      const back=sub(prev.p,cur.p)
      // First clockwise edge from the incoming twin keeps faces separate.
      const turn=n=>{
        const d=sub(n.p,cur.p)
        return (Math.atan2(cross(d,back),dot(d,back))+2*Math.PI)%(2*Math.PI)
      }
      const next=[...cur.next].sort((a,b)=>turn(a)-turn(b))[0]
      cur.next.delete(next)
      prev=cur
      cur=next
    }
    if (cur===start && ring.length>=3) result.push(ring)
  }
  return result
}
