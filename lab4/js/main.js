import { model, descriptions } from './viewmodel/raster.js';
import { GridPainter } from './view/GridPainter.js';

const get = id => document.getElementById(id);
const method = get('method'), form = get('coords'), zoom = get('zoom');
const painter = new GridPainter(get('plot'));
let state, second;

function paint() {
  const count = painter.paint(state.grid, +zoom.value);
  get('stats').textContent = 'Пикселей: '+count;
  get('figure').textContent = state.title;
  get('scale').textContent = painter.cell+' пкс/ед.';
  get('hint').textContent = state.line ? 'Щелчок задаёт точку '+(second ? 'B' : 'A') : 'Щелчок задаёт центр';
  get('warning').hidden = state.extent <= Math.min(painter.nx,painter.ny);
  get('warning').textContent = 'Фигура может выйти за границы. Нажмите «Вписать».';
}
function setup(values) {
  state = model(method.value, values);
  second = false;
  form.replaceChildren();
  state.labels.forEach((text,i) => {
    const label = document.createElement('label');
    label.textContent = text;
    const input = document.createElement('input');
    Object.assign(input, { type:'number', min:!state.line && i>=2 ? 0 : -50, max:50, required:true, value:state.args[i] });
    label.append(input);
    form.append(label);
  });
  get('explain').textContent = descriptions[method.value];
  paint();
}
method.onchange = () => setup(state.line && method.value.endsWith('Line') ? state.args : undefined);
form.oninput = () => {
  if (form.checkValidity()) {
    state = model(method.value, Array.from(form.elements, el => el.valueAsNumber));
    paint();
  }
};
form.onsubmit = e => e.preventDefault();
zoom.oninput = paint;
get('fit').onclick = () => { zoom.value = state.extent+1; paint(); };
get('reset').onclick = () => { zoom.value = 10; setup(); };
painter.plot.onclick = e => {
  const p = painter.point(e);
  if (!p || p.some(n => Math.abs(n)>50)) return;
  p.forEach((n,i) => form.elements[i+(second ? 2 : 0)].value = n);
  second = state.line && !second;
  form.oninput();
};
painter.plot.onpointermove = e => {
  const p = painter.point(e), { rows, radius } = state.grid;
  const alpha = p && rows[radius-p[1]]?.[radius+p[0]];
  get('cursor').textContent = p ? '('+p.join(', ')+')  α = '+(alpha || 0).toFixed(3) : '';
};
painter.plot.onpointerleave = () => get('cursor').textContent = '';
setup();
new ResizeObserver(paint).observe(painter.plot);
