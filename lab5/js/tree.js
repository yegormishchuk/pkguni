import {EPS,liang} from './segments.js'

export function generate(count=500000) {
  let seed=15
  const random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32
  const data=new Float64Array(4*count)
  for (let i=0;i<data.length;i+=4) {
    const x=2+996*random(), y=2+996*random()
    data[i]=x
    data[i+1]=y
    data[i+2]=x+4*random()-2
    data[i+3]=y+4*random()-2
  }
  return data
}

function cell(x,y,size) {
  return {x,y,size,items:[],children:[]}
}

// A segment crossing a split stays at its parent and occurs only once.
export function build(data,depth) {
  const root=cell(0,0,1000)
  for (let i=0;i<data.length;i+=4) {
    let n=root
    for (let j=0;j<depth;j++) {
      const h=n.size/2, x=n.x+h, y=n.y+h
      const right=data[i]>=x, top=data[i+1]>=y
      if (right!==(data[i+2]>=x)||top!==(data[i+3]>=y)) break
      const k=right+2*top
      n=n.children[k]??=cell(n.x+right*h,n.y+top*h,h)
    }
    n.items.push(i)
  }
  return {root,data}
}

export function query({root,data},w,draw) {
  const [l,b,r,t]=w, stats={mul:0,div:0,checked:0,visible:0}
  const mask=(x,y)=>(x<l-EPS)|(x>r+EPS)<<1|(y<b-EPS)<<2|(y>t+EPS)<<3
  function visit(n) {
    if (mask(n.x,n.y)&mask(n.x+n.size,n.y+n.size)) return
    stats.checked+=n.items.length
    for (const i of n.items) {
      const x=data[i], y=data[i+1], u=data[i+2], v=data[i+3]
      if (mask(x,y)&mask(u,v)) continue
      const part=liang([[x,y],[u,v]],w,stats)
      if (part) {
        stats.visible++
        draw?.(part)
      }
    }
    for (const child of n.children) if (child) visit(child)
  }
  visit(root)
  return stats
}

export function box(time,width=32) {
  const x=500+300*Math.sin(time), y=500+300*Math.cos(time*1.3)
  return [x-width/2,y-width/2,x+width/2,y+width/2]
}
