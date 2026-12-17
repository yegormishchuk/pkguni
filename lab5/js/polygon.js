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
