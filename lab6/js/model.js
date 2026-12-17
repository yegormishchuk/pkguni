export const vertices = [];
export const edges = [];
const teeth = 12;
const pitch = 2*Math.PI/teeth;

// Каждый контур замыкается отдельно, чтобы отверстие оставалось сквозным.
function addContour(profile) {
  const start = vertices.length;
  const n = profile.length;
  for (const z of [1,-1]) {
    for (const [radius,angle] of profile) {
      vertices.push([radius*Math.cos(angle),radius*Math.sin(angle),z]);
    }
  }
  for (let k=0;k<n;k++) {
    const i = start+k, j = start+(k+1)%n;
    edges.push([i,j], [i+n,j+n], [i,i+n]);
  }
}

const rim = [];
for (let i=0;i<teeth;i++) {
  const angle = i*pitch;
  rim.push([3.4,angle-.32*pitch], [4.3,angle-.18*pitch],
           [4.3,angle+.18*pitch], [3.4,angle+.32*pitch]);
}
addContour(rim);
addContour(Array.from({length:24},(_,i) => [1.45,i*2*Math.PI/24]));

export function scale([x,y,z]) {
  return [[x,0,0,0],[0,y,0,0],[0,0,z,0],[0,0,0,1]];
}

export function translate(v) {
  const m = scale([1,1,1]);
  v.forEach((x,i) => m[i][3] = x);
  return m;
}

export function multiply(a,b) {
  return a.map(row => b[0].map((_,j) =>
    row.reduce((sum,x,k) => sum + x*b[k][j], 0)));
}

export function transform(m,p) {
  return m.slice(0,3).map(([a,b,c,t]) => a*p[0]+b*p[1]+c*p[2]+t);
}

// Формула Родрига для направленной оси A → B.
export function rotate(a,b,degrees) {
  const d = b.map((v,i) => v-a[i]);
  const length = Math.hypot(...d);
  if (!length) throw new Error('Точки A и B должны различаться.');
  const [x,y,z] = d.map(v => v/length);
  const angle = degrees*Math.PI/180;
  const c = Math.cos(angle), s = Math.sin(angle), t = 1-c;
  const r = [
    [c+t*x*x,t*x*y-s*z,t*x*z+s*y,0],
    [t*y*x+s*z,c+t*y*y,t*y*z-s*x,0],
    [t*z*x-s*y,t*z*y+s*x,c+t*z*z,0],
    [0,0,0,1]
  ];
  return multiply(translate(a),multiply(r,translate(a.map(v => -v))));
}

export function compose(k,offset,a,b,angle) {
  return multiply(translate(offset),multiply(rotate(a,b,angle),scale(k)));
}

export function project([x,y,z],plane) {
  switch (plane) {
    case 'xy': return [x,y];
    case 'xz': return [x,z];
    case 'yz': return [y,z];
    default: throw new Error('Неизвестная плоскость');
  }
}
