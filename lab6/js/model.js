export const vertices = [
  [-4,-4,1], [-4,4,1], [-2,4,1], [0,0,1], [2,4,1], [4,4,1],
  [4,-4,1], [2,-4,1], [2,1,1], [0,-3,1], [-2,1,1], [-2,-4,1]
];
const n = vertices.length;
vertices.push(...vertices.map(([x,y,z]) => [x,y,-z]));
export const edges = [];
for (let i = 0; i < n; i++) {
  const j = (i+1)%n;
  edges.push([i,j], [i+n,j+n], [i,i+n]);
}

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
