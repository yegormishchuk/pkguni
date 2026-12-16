import { model, descriptions } from './viewmodel/raster.js';
import { GridPainter } from './view/GridPainter.js';
import { methods } from './model/benchmark.js';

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

function charts(data) {
  get('charts').replaceChildren();
  for (const byLength of [false,true]) {
    const section = document.createElement('section');
    const heading = document.createElement('h2');
    heading.textContent = byLength ? 'По длине · полный набор' : 'По количеству · длина 128';
    section.append(heading);
    const max = Math.max(...data.map(row => row.ms));
    for (const [key,name] of Object.entries(methods)) {
      const circle = key === 'BresenhamCircle';
      const title = document.createElement('div');
      title.className = 'group';
      title.textContent = name;
      section.append(title);
      for (const row of data.filter(r => r.name === key && (byLength ? r.count === (circle ? 50000 : 100000) : r.length === 128))) {
        const bar = document.createElement('div');
        bar.className = 'bar';
        const caption = byLength ? (circle ? 'R ≤ ' : 'L = ')+row.length : row.count.toLocaleString('ru')+' шт.';
        const fill = document.createElement('i');
        fill.style.width = row.ms / max * 100+'%';
        bar.append(caption,fill,row.ms.toFixed(1));
        section.append(bar);
      }
    }
    get('charts').append(section);
  }
}
const run = get('run'), status = get('status');
let started = false;
fetch('results.json').then(r => r.json()).then(data => {
  if (!started) { charts(data); status.textContent = 'Замеры из отчёта · Node.js'; }
}).catch(() => status.textContent = 'Запустите тест для построения графиков');
run.onclick = () => {
  started = true;
  run.disabled = true;
  status.textContent = 'Подготовка…';
  const worker = new Worker(new URL('./worker.js',import.meta.url), { type:'module' });
  worker.onmessage = ({ data }) => {
    if (typeof data === 'number') status.textContent = Math.round(data*100)+' %';
    else {
      charts(data);
      status.textContent = 'Готово · замеры в этом браузере';
      run.disabled = false;
      worker.terminate();
    }
  };
  worker.onerror = () => { status.textContent = 'Не удалось запустить тест'; run.disabled = false; worker.terminate(); };
};
