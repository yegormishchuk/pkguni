export const EPS = 1e-7

export function code([x,y], [l,b,r,t],eps=EPS) {
  return (x < l-eps) | (x > r+eps)<<1 | (y < b-eps)<<2 | (y > t+eps)<<3
}

export const same = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]) <= EPS

// Ordered traversal: the accepted pieces form a single interval.
export function midpoint([a,b], w) {
  let first, last
  function split(p,q,i,j) {
    if (i & j) return
    if (!(i | j)) {
      first ??= p
      last = q
      return
    }
    if (same(p,q)) {
      first ??= p
      last = q
      return
    }
    const m = [(p[0]+q[0])/2,(p[1]+q[1])/2]
    // Do not widen the window at each subdivision of a shallow line.
    const k = code(m,w,0)
    split(p,m,i,k)
    split(m,q,k,j)
  }
  const align = p => p.map((x,i) => Math.abs(x-w[i])<=EPS ? w[i] :
    Math.abs(x-w[i+2])<=EPS ? w[i+2] : x)
  a=align(a)
  b=align(b)
  split(a,b,code(a,w),code(b,w))
  if (!first) return null
  const snap = p => p.map((x,i) => Math.abs(x-w[i]) <= 2*EPS ? w[i] :
    Math.abs(x-w[i+2]) <= 2*EPS ? w[i+2] : x)
  return [snap(first),snap(last)]
}

export function cohen([a,b],w,s={mul:0,div:0}) {
  for (;;) {
    const i=code(a,w), j=code(b,w)
    if (i & j) return null
    if (!(i | j)) return [a,b]
    const k=i || j
    const axis=k & 3 ? 0 : 1
    const bound=w[k & 1 ? 0 : k & 2 ? 2 : k & 4 ? 1 : 3]
    const p=[...a], other=1-axis
    p[axis]=bound
    p[other]+=(b[other]-a[other])*(bound-a[axis])/(b[axis]-a[axis])
    s.mul++
    s.div++
    if (i) a=p
    else b=p
  }
}

export function liang([[x,y],[u,v]],[l,b,r,t],s={mul:0,div:0}) {
  const dx=u-x, dy=v-y
  let start=0, end=1
  const tol=EPS/Math.max(1,Math.abs(dx),Math.abs(dy))
  s.div++
  function edge(p,q) {
    if (Math.abs(p)<=EPS) return q>=-EPS
    const f=q/p
    s.div++
    if (p<0) start=Math.max(start,f)
    else end=Math.min(end,f)
    return start<=end+tol
  }
  if (!edge(-dx,x-l)||!edge(dx,r-x)||!edge(-dy,y-b)||!edge(dy,t-y)) return null
  s.mul+=4
  return [[x+dx*start,y+dy*start],[x+dx*end,y+dy*end]]
}
