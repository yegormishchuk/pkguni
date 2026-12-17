import { vertices, edges, scale, compose, multiply, transform, project } from './model.js';

const $ = id => document.getElementById(id);
const form = $('controls');
const fields = [
  ['Масштаб',1,1,1], ['Перенос',0,0,0],
  ['Ось вращения · A',0,0,0], ['Точка B',0,1,0]
];
for (const [name,...values] of fields) {
  $('vectors').insertAdjacentHTML('beforeend',
    name+'<div class="vector">'+values.map((v,i) =>
      `<input type="number" required step="any" min="-1000" max="1000" aria-label="${name} ${'XYZ'[i]}" value="${v}">`
    ).join('')+'</div>');
}
$('vectors').insertAdjacentHTML('afterbegin','<div class="vector hint"><span>X</span><span>Y</span><span>Z</span></div>');

let base = scale([1,1,1]), matrix, points, axis;
let yaw, pitch;
function resetView() {
  yaw = -.48;
  pitch = .32;
  draw();
}

function update() {
  try {
    if (!form.checkValidity()) throw new Error('Заполните поля. Предел координат и масштаба ±1000, угла ±360°.');
    const vectors = [...document.querySelectorAll('#vectors .vector:not(.hint)')]
      .map(row => [...row.children].map(input => input.valueAsNumber));
    const angle = $('angle').valueAsNumber;
    $('slider').value = angle;
    const next = multiply(compose(...vectors,angle),base);
    if (next.flat().some(x => !Number.isFinite(x) || Math.abs(x)>1e9))
      throw new Error('Слишком большое преобразование. Уменьшите масштаб.');
    matrix = next;
    points = vertices.map(p => transform(matrix,p));
    axis = vectors.slice(2);
    $('matrix').innerHTML = matrix.map(row => '<tr>'+row.map(x => {
      const value = Math.abs(x)<1e-12 ? 0 : x;
      return `<td title="${value}">${Number(value.toFixed(3))}</td>`;
    }).join('')+'</tr>').join('');
    $('error').textContent = '';
    draw();
  } catch (e) {
    $('error').textContent = e.message;
  }
}
form.oninput = e => {
  if (e.target === $('slider')) $('angle').value = e.target.value;
  update();
};
form.onsubmit = e => {
  e.preventDefault();
  if ($('error').textContent) return;
  base = matrix;
  for (const input of form.querySelectorAll('input')) input.value = input.defaultValue;
  update();
};
form.onreset = e => {
  e.preventDefault();
  for (const input of form.querySelectorAll("input")) input.value = input.defaultValue;
  base = scale([1,1,1]);
  update();
};

function cameraDepth([x,y,z]) {
  return y*Math.sin(pitch)+(z*Math.cos(yaw)-x*Math.sin(yaw))*Math.cos(pitch);
}

function camera([x,y,z]) {
  const depth = z*Math.cos(yaw)-x*Math.sin(yaw);
  return [x*Math.cos(yaw)+z*Math.sin(yaw), y*Math.cos(pitch)-depth*Math.sin(pitch)];
}

function render(canvas,projection,labels) {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const ratio = devicePixelRatio;
  canvas.width = w*ratio;
  canvas.height = h*ratio;
  const ctx = canvas.getContext('2d');
  ctx.scale(ratio,ratio);
  const color = key => getComputedStyle(canvas).getPropertyValue('--'+key);
  const coords = points.map(projection);
  const extent = i => Math.max(5,...coords.map(p => Math.abs(p[i])));
  const unit = Math.min((w-28)/(2*extent(0)),(h-28)/(2*extent(1)));
  const screen = ([x,y]) => [w/2+x*unit,h/2-y*unit];
  function line(a,b,stroke,width=1) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.lineTo(...b);
    ctx.stroke();
  }
  const step = 10**Math.max(0,Math.ceil(Math.log10(9/unit)));
  for (let i=step*unit;i<Math.max(w,h)/2;i+=step*unit) {
    for (const sign of [-1,1]) {
      const x = w/2+i*sign, y = h/2+i*sign;
      line([x,0],[x,h],color('border'));
      line([0,y],[w,y],color('border'));
    }
  }
  ctx.font = '12px system-ui';
  ctx.fillStyle = color('text');
  ctx.fillText('O',w/2+4,h/2+13);
  for (const label of labels) {
    const [x,y] = projection([...'xyz'].map(k => Number(k===label)));
    if (Math.hypot(x,y)<1e-6) continue;
    const r = Math.min((w/2-13)/Math.abs(x),(h/2-13)/Math.abs(y));
    line([w/2-r*x,h/2+r*y],[w/2+r*x,h/2-r*y],color('muted'));
    ctx.fillText(label,w/2+r*x-3,h/2-r*y-3);
  }
  if ($('axis').checked) {
    const [a,b] = axis.map(projection).map(screen);
    ctx.setLineDash([6,4]);
    const dx=b[0]-a[0], dy=b[1]-a[1];
    const factor=(w+h+Math.hypot(...a))/(Math.hypot(dx,dy)||1);
    line([a[0]-factor*dx,a[1]-factor*dy],[a[0]+factor*dx,a[1]+factor*dy],'#dc8322',2);
    ctx.setLineDash([]);
    ctx.fillStyle='#dc8322';
    for (const p of [a,b]) ctx.fillRect(p[0]-3,p[1]-3,6,6);
  }
  const pixels = coords.map(screen);
  const main = labels==='xyz';
  const accent = color('accent');
  ctx.lineCap='round';
  const front = cameraDepth(transform(matrix,[0,0,1])) >= cameraDepth(transform(matrix,[0,0,-1])) ? 1 : -1;
  for (const [i,j] of edges) {
    const side = vertices[i][2] !== vertices[j][2];
    ctx.globalAlpha = main ? (side ? .55 : vertices[i][2] === front ? 1 : .35) : 1;
    line(pixels[i],pixels[j],accent,main && !side ? 2.3 : 1.2);
  }
  ctx.globalAlpha=1;
  ctx.fillStyle=accent;
  if (main) for (const p of pixels) {
    ctx.beginPath();
    ctx.arc(...p,1.6,0,2*Math.PI);
    ctx.fill();
  }
  if (main) {
    $('grid').textContent = 'Шаг сетки · '+step;
  }
}

function draw() {
  render($('scene'),camera,'xyz');
  for (const plane of ['xy','xz','yz']) render($(plane),p => project(p,plane),plane);
}
const scene = $('scene');
scene.onpointerdown = e => scene.setPointerCapture(e.pointerId);
scene.onpointermove = e => {
  if (!scene.hasPointerCapture(e.pointerId)) return;
  yaw += e.movementX*.01;
  pitch = Math.max(-Math.PI/2,Math.min(Math.PI/2,pitch-e.movementY*.01));
  render(scene,camera,'xyz');
};
$('view').onclick = resetView;
$('axis').onchange = draw;
yaw = -.48;
pitch = .32;
update();
new ResizeObserver(draw).observe(scene);
matchMedia('(prefers-color-scheme: dark)').onchange = draw;
